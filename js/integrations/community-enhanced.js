/**
 * ============================================================
 * BioQuest — 社区模块增强集成（giscus + quikchat）
 *
 * giscus (MIT)：基于 GitHub Discussions 的评论/问答系统，零后端
 *   - 通过 web component 嵌入，自动注册 <giscus-widget>
 *   - 支持评论、点赞、回复、Markdown、代码高亮
 *
 * quikchat (BSD-2)：轻量实时聊天 UI（5KB gzip）
 *   - 纯 vanilla JS，UMD 加载，全局变量 quikchat
 *   - 支持消息历史、Markdown、多实例、主题
 *   - 数据层由调用方提供（localStorage / Supabase Realtime）
 *
 * 设计：
 *   - giscus 用于异步问答区（题库页/资源页底部）
 *   - quikchat 用于实时讨论区（社区页）
 *   - 两者懒加载，不阻塞首屏
 *   - 与现有 community.js 协同（不覆盖其功能，提供增强 API）
 * ============================================================
 */
(function () {
  'use strict';

  var _giscusLoaded = false;
  var _quikchatLoaded = false;
  var _quikchatInstance = null;

  // ===== giscus 集成 =====

  /**
   * 加载 giscus 脚本（web component，自动注册 <giscus-widget>）
   * 配置项：
   *   repo: 'owner/repo'（必须开启 Discussions）
   *   repoId: '讨论分类 ID'
   *   category: 'Q&A'
   *   categoryId: '分类 ID'
   */
  function loadGiscus(config) {
    if (_giscusLoaded) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://giscus.app/client.js';
      s.setAttribute('data-repo', config.repo || '');
      s.setAttribute('data-repo-id', config.repoId || '');
      s.setAttribute('data-category', config.category || 'Q&A');
      s.setAttribute('data-category-id', config.categoryId || '');
      s.setAttribute('data-mapping', config.mapping || 'pathname');
      s.setAttribute('data-strict', '0');
      s.setAttribute('data-reactions-enabled', '1');
      s.setAttribute('data-emit-metadata', '0');
      s.setAttribute('data-input-position', 'bottom');
      s.setAttribute('data-theme', config.theme || 'light');
      s.setAttribute('data-lang', 'zh-CN');
      s.setAttribute('data-loading', 'lazy');
      s.crossOrigin = 'anonymous';
      s.async = true;
      s.onload = function () {
        _giscusLoaded = true;
        resolve();
      };
      s.onerror = function () {
        reject(new Error('giscus 加载失败'));
      };
      document.head.appendChild(s);
    });
  }

  /**
   * 在指定容器渲染 giscus 评论区
   * @param {string} containerId - 容器 ID
   * @param {Object} config - { repo, repoId, category, categoryId, theme }
   */
  function renderComments(containerId, config) {
    var container = document.getElementById(containerId);
    if (!container) return Promise.reject(new Error('容器不存在: ' + containerId));

    container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-muted);">' +
      '<div>💬 正在加载评论区...</div></div>';

    return loadGiscus(config).then(function () {
      // 清空占位，giscus 脚本会自动渲染到 giscus-widget 标签
      container.innerHTML = '';
      var widget = document.createElement('giscus-widget');
      // 重新设置属性（确保容器重置后重新触发）
      widget.setAttribute('repo', config.repo || '');
      widget.setAttribute('repo-id', config.repoId || '');
      widget.setAttribute('category', config.category || 'Q&A');
      widget.setAttribute('category-id', config.categoryId || '');
      widget.setAttribute('mapping', config.mapping || 'pathname');
      widget.setAttribute('reactions-enabled', '1');
      widget.setAttribute('input-position', 'bottom');
      widget.setAttribute('theme', config.theme || 'light');
      widget.setAttribute('lang', 'zh-CN');
      container.appendChild(widget);
      return true;
    }).catch(function (err) {
      console.error('[CommunityEnhanced] giscus 加载失败:', err);
      container.innerHTML = '<p style="color:var(--color-error);text-align:center;padding:40px;">' +
        '评论区加载失败<br><small style="color:var(--text-muted);">可能需要 GitHub 登录或网络问题</small></p>';
      return false;
    });
  }

  // ===== quikchat 集成 =====

  /**
   * 懒加载 quikchat.js
   */
  function loadQuikchat() {
    if (_quikchatLoaded && typeof window.quikchat === 'function') {
      return Promise.resolve();
    }
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'js/vendor/quikchat.umd.min.js?v=20260723d';
      s.defer = true;
      s.onload = function () {
        if (typeof window.quikchat === 'function') {
          _quikchatLoaded = true;
          resolve();
        } else {
          reject(new Error('quikchat.js 加载完成但未暴露 window.quikchat'));
        }
      };
      s.onerror = function () { reject(new Error('quikchat.js 加载失败')); };
      document.head.appendChild(s);
    });
  }

  /**
   * 在指定容器挂载 quikchat 聊天 UI
   * @param {string} containerId - 容器 ID
   * @param {Object} opts - {
   *     title: '聊天室标题',
   *     userName: '当前用户名',
   *     storageKey: 'localStorage 键名（用于持久化）',
   *     onSend: function(text) { ... } // 发送消息回调
   *   }
   * @returns {Promise<Object>} 控制器 { sendMessage, clearHistory, destroy }
   */
  function mountChat(containerId, opts) {
    var container = document.getElementById(containerId);
    if (!container) return Promise.reject(new Error('容器不存在: ' + containerId));

    opts = opts || {};
    // 先销毁已有实例
    unmountChat();

    return loadQuikchat().then(function () {
      var chat = new window.quikchat('#' + containerId, {
        title: opts.title || '讨论区',
        userName: opts.userName || '匿名用户',
        theme: 'light',
        historyEnabled: true,
        historyKey: opts.storageKey || 'bioquest_chat_history',
        markdownEnabled: true,
        onSend: function (msgText) {
          if (typeof opts.onSend === 'function') {
            opts.onSend(msgText);
          }
          return true; // 返回 true 让 quikchat 显示消息
        }
      });

      _quikchatInstance = chat;

      // 返回控制器
      return {
        chat: chat,
        sendMessage: function (text, fromUser) {
          try {
            chat.addMessage(text, fromUser || 'system');
          } catch (e) {
            console.warn('[CommunityEnhanced] 发送消息失败:', e);
          }
        },
        clearHistory: function () {
          try {
            chat.clearMessages();
            if (opts.storageKey) {
              localStorage.removeItem(opts.storageKey);
            }
          } catch (e) {}
        },
        destroy: function () {
          unmountChat();
        }
      };
    }).catch(function (err) {
      console.error('[CommunityEnhanced] quikchat 挂载失败:', err);
      container.innerHTML = '<p style="color:var(--color-error);text-align:center;padding:40px;">' +
        '聊天室加载失败</p>';
      throw err;
    });
  }

  /**
   * 卸载 quikchat 实例
   */
  function unmountChat() {
    if (_quikchatInstance) {
      try {
        if (typeof _quikchatInstance.destroy === 'function') {
          _quikchatInstance.destroy();
        }
      } catch (e) {}
      _quikchatInstance = null;
    }
  }

  // ===== 页面渲染 =====

  /**
   * 渲染增强版社区页（quikchat 聊天 + giscus 问答）
   * 现有 community.js 的 renderCommunityPage 仍可用，本方法提供增强版
   */
  function renderCommunityEnhancedPage(target) {
    if (!target) return;
    target.innerHTML =
      '<div style="max-width:1000px;margin:0 auto;padding:24px 20px 80px;">' +
      '<h1 style="font-family:var(--font-serif,serif);font-size:1.8rem;color:var(--color-deep,#1a3a2a);margin-bottom:8px;">💬 学习社区</h1>' +
      '<p style="color:var(--text-muted,#8a8a8a);font-size:0.9rem;margin-bottom:24px;">基于 quikchat（BSD-2）+ giscus（MIT）的实时讨论与异步问答</p>' +

      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:24px;">' +
        // 左侧：实时聊天
        '<div style="background:var(--surface-primary,#fff);border:1px solid var(--border-light,#ece8e1);border-radius:var(--radius-lg,20px);padding:20px;">' +
          '<h3 style="font-family:var(--font-serif,serif);font-size:1.1rem;color:var(--color-deep,#1a3a2a);margin-bottom:12px;">📡 实时讨论室</h3>' +
          '<div id="community-chat" style="height:400px;background:#faf7f2;border-radius:8px;overflow:hidden;"></div>' +
        '</div>' +
        // 右侧：说明
        '<div style="background:var(--surface-primary,#fff);border:1px solid var(--border-light,#ece8e1);border-radius:var(--radius-lg,20px);padding:20px;">' +
          '<h3 style="font-family:var(--font-serif,serif);font-size:1.1rem;color:var(--color-deep,#1a3a2a);margin-bottom:12px;">ℹ️ 使用说明</h3>' +
          '<ul style="margin:0;padding-left:20px;color:var(--text-secondary,#4a4a4a);font-size:0.85rem;line-height:1.8;">' +
            '<li>左侧实时讨论室基于 quikchat，消息保存在本地浏览器</li>' +
            '<li>下方评论区基于 giscus，需 GitHub 登录，支持 Markdown</li>' +
            '<li>评论区支持点赞、回复、嵌套讨论</li>' +
            '<li>讨论内容自动与当前页面路径关联</li>' +
          '</ul>' +
        '</div>' +
      '</div>' +

      // 下方：giscus 异步问答
      '<div style="background:var(--surface-primary,#fff);border:1px solid var(--border-light,#ece8e1);border-radius:var(--radius-lg,20px);padding:20px;">' +
        '<h3 style="font-family:var(--font-serif,serif);font-size:1.1rem;color:var(--color-deep,#1a3a2a);margin-bottom:12px;">❓ 问答区（GitHub Discussions）</h3>' +
        '<div id="community-comments" style="min-height:200px;"></div>' +
      '</div>' +
      '</div>';

    // 挂载 quikchat
    mountChat('community-chat', {
      title: 'BioQuest 讨论室',
      userName: '学习者',
      storageKey: 'bioquest_community_chat'
    }).catch(function () {});

    // 挂载 giscus（需要配置 GitHub repo，这里用占位配置）
    // 实际部署时替换为真实 repo 配置
    renderComments('community-comments', {
      repo: 'sumalink/bioquest',
      repoId: 'R_kgDOPxxxx',  // 部署时替换为真实 ID
      category: 'Q&A',
      categoryId: 'DIC_kwDOPxxxx',
      theme: 'light'
    }).catch(function (err) {
      // giscus 配置未就绪时静默失败，不阻断聊天室
      console.info('[CommunityEnhanced] giscus 未配置，仅显示聊天室');
      var c = document.getElementById('community-comments');
      if (c) {
        c.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:20px;">' +
          '问答区需配置 GitHub Discussions 后启用</p>';
      }
    });
  }

  // 暴露到全局
  window.CommunityEnhanced = {
    renderComments: renderComments,
    mountChat: mountChat,
    unmountChat: unmountChat,
    isGiscusLoaded: function () { return _giscusLoaded; },
    isQuikchatLoaded: function () { return _quikchatLoaded; },
    renderCommunityEnhancedPage: renderCommunityEnhancedPage
  };

  // 页面入口（可选，community.js 也可调用 window.CommunityEnhanced 增强现有页面）
  window.initCommunityEnhanced = function (route, target) {
    renderCommunityEnhancedPage(target);
  };
})();
