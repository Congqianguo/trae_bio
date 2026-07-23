/**
 * ============================================================
 * BioQuest — 社区模块增强集成（giscus + quikchat）
 *
 * giscus (MIT)：基于 GitHub Discussions 的评论/问答系统，零后端
 *   - 通过 script-in-container 模式嵌入，自动创建 iframe
 *   - 支持评论、点赞、回复、Markdown、代码高亮
 *
 * quikchat (BSD-2)：轻量实时聊天 UI（5KB gzip）
 *   - 纯 vanilla JS，UMD 加载，全局变量 window.quikchat（构造函数）
 *   - 实际 API（已核对源码）：
 *       构造： new quikchat(selector, options)
 *              options = { theme, titleArea:{title,show,align}, messagesArea,
 *                          inputArea, userID, trackHistory, showTimestamps, ... }
 *              theme 默认 "quikchat-theme-light"（CSS class 名，非 "light"）
 *       添加消息： instance.messageAddFull({content, userString, align, role})
 *       清空历史： instance.historyClear()
 *       导出历史： instance.historyExport()
 *       导入历史： instance.historyImport(historyJson)
 *       发送回调： instance.setCallbackOnSend(fn)  // 非构造选项
 *       Markdown： instance.setMessageFormatter(fn) // 非构造选项
 *       主题切换： instance.changeTheme(themeName)
 *       注：无 destroy() 方法，销毁需手动清 DOM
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

  var V = '20260723d';
  var _giscusLoaded = false;
  var _giscusScript = null;     // 已注入的 giscus <script> 节点引用，便于销毁重建
  var _quikchatLoaded = false;
  var _quikchatInstance = null;
  var _quikchatContainer = null; // 记录挂载容器，便于销毁时清空

  // ===== giscus 集成（script-in-container 模式） =====

  /**
   * 在指定容器渲染 giscus 评论区
   * giscus 官方推荐用法：把 <script src="https://giscus.app/client.js" data-...>
   * 直接注入容器，脚本会自动在其位置创建 iframe（NOT <giscus-widget> web component）。
   *
   * 注：硬编码的假 repo ID（R_kgDOPxxxx 等）已改为可配置，未配置时显示友好提示，
   *     不再静默注入坏配置导致 iframe 永远 404。
   *
   * @param {string} containerId - 容器 ID
   * @param {Object} config - {
   *     repo: 'owner/repo',          // 必填，需开启 Discussions
   *     repoId: 'R_kg...',           // 必填，giscus 后台拿到的 repo ID
   *     category: 'Q&A',
   *     categoryId: 'DIC_kw...',     // 必填，giscus 后台拿到的 category ID
   *     mapping: 'pathname'|'url'|'title'|'og:title',
   *     theme: 'light'|'dark'|'preferred_color_scheme',
   *   }
   * @returns {Promise<boolean>} true=挂载成功
   */
  function renderComments(containerId, config) {
    var container = document.getElementById(containerId);
    if (!container) return Promise.reject(new Error('容器不存在: ' + containerId));

    // 配置完整性检查：repo/repoId/categoryId 必须同时存在，否则不注入坏配置
    if (!config || !config.repo || !config.repoId || !config.categoryId) {
      container.innerHTML = '<p style="color:var(--text-muted,#8a8a8a);text-align:center;padding:40px;">' +
        '💬 问答区需配置 GitHub Discussions（repo / repoId / categoryId）后启用<br>' +
        '<small>请前往 <a href="https://giscus.app" target="_blank" rel="noopener">giscus.app</a> 获取配置</small></p>';
      return Promise.resolve(false);
    }

    // 销毁旧的 giscus script（重复挂载时）
    if (_giscusScript && _giscusScript.parentNode) {
      _giscusScript.parentNode.removeChild(_giscusScript);
      _giscusScript = null;
    }
    _giscusLoaded = false;

    container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-muted,#8a8a8a);">' +
      '<div>💬 正在加载评论区...</div></div>';

    return new Promise(function (resolve) {
      // 占位先替换为空，等待 script 注入并自动创建 iframe
      var script = document.createElement('script');
      script.src = 'https://giscus.app/client.js';
      script.setAttribute('data-repo', config.repo);
      script.setAttribute('data-repo-id', config.repoId);
      script.setAttribute('data-category', config.category || 'Q&A');
      script.setAttribute('data-category-id', config.categoryId);
      script.setAttribute('data-mapping', config.mapping || 'pathname');
      script.setAttribute('data-strict', '0');
      script.setAttribute('data-reactions-enabled', '1');
      script.setAttribute('data-emit-metadata', '0');
      script.setAttribute('data-input-position', 'bottom');
      script.setAttribute('data-theme', config.theme || 'light');
      script.setAttribute('data-lang', 'zh-CN');
      script.setAttribute('data-loading', 'lazy');
      script.crossOrigin = 'anonymous';
      script.async = true;

      script.onload = function () {
        _giscusLoaded = true;
        // 清掉占位（iframe 已由 client.js 自动注入到 script 之前）
        var placeholder = container.querySelector('div[style*="text-align:center"]');
        if (placeholder && placeholder.parentNode) {
          placeholder.parentNode.removeChild(placeholder);
        }
        resolve(true);
      };
      script.onerror = function () {
        console.error('[CommunityEnhanced] giscus 加载失败');
        container.innerHTML = '<p style="color:var(--color-error,#e53935);text-align:center;padding:40px;">' +
          '评论区加载失败<br><small style="color:var(--text-muted,#8a8a8a);">可能需要 GitHub 登录或网络问题</small></p>';
        resolve(false);
      };

      // 注意：必须先把容器清空，再把 script append 到容器里
      // client.js 会在 script 标签位置创建 iframe
      container.innerHTML = '';
      container.appendChild(script);
      _giscusScript = script;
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
      s.src = 'js/vendor/quikchat.umd.min.js?v=' + V;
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
   * 极简 Markdown 渲染（避免引入额外 marked 依赖；quikchat 需要一个 formatter 函数）
   * 仅做必要的子集：粗体、斜体、行内代码、链接、换行。
   * 用户消息内容来源可控，但仍经过 _escapeHtml 防注入。
   */
  function _escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function _miniMarkdown(text) {
    var html = _escapeHtml(text);
    // 行内代码 `code`
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    // 粗体 **text**
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // 斜体 *text*（避免与粗体冲突，要求 * 后无空白）
    html = html.replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>');
    // 链接 [text](url)（url 仅允许 http(s)/mailto）
    html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    // 换行
    html = html.replace(/\n/g, '<br>');
    return html;
  }

  /**
   * 在指定容器挂载 quikchat 聊天 UI
   * @param {string} containerId - 容器 ID
   * @param {Object} opts - {
   *     title: '聊天室标题',
   *     userName: '当前用户名（映射到 userID）',
   *     storageKey: 'localStorage 键名（持久化历史）',
   *     onSend: function(text) { ... } // 发送消息回调
   *   }
   * @returns {Promise<Object>} 控制器 { sendMessage, clearHistory, destroy, getInstance }
   */
  function mountChat(containerId, opts) {
    var container = document.getElementById(containerId);
    if (!container) return Promise.reject(new Error('容器不存在: ' + containerId));

    opts = opts || {};
    // 先销毁已有实例
    unmountChat();

    return loadQuikchat().then(function () {
      var chat;
      try {
        // 构造参数（已核对 vendor 源码：theme 是 CSS class 名）
        chat = new window.quikchat('#' + containerId, {
          theme: 'quikchat-theme-light',
          titleArea: {
            title: opts.title || '讨论区',
            show: true,
            align: 'left'
          },
          messagesArea: {
            alternating: true
          },
          inputArea: {
            show: true,
            placeholder: '输入消息后回车发送…'
          },
          userID: opts.userName || '匿名用户',
          trackHistory: true,
          showTimestamps: true
        });
      } catch (e) {
        throw new Error('quikchat 构造失败: ' + e.message);
      }

      _quikchatInstance = chat;
      _quikchatContainer = container;

      // 注册发送回调（vendor 用 setCallbackOnSend，非构造选项）
      if (typeof opts.onSend === 'function') {
        try { chat.setCallbackOnSend(opts.onSend); } catch (e) {
          console.warn('[CommunityEnhanced] setCallbackOnSend 失败:', e);
        }
      }

      // 注册 Markdown 渲染器（vendor 用 setMessageFormatter）
      try { chat.setMessageFormatter(_miniMarkdown); } catch (e) {
        console.warn('[CommunityEnhanced] setMessageFormatter 失败:', e);
      }

      // 恢复历史（quikchat 自带 historyExport/historyImport，配合 storageKey 持久化）
      if (opts.storageKey) {
        try {
          var saved = localStorage.getItem(opts.storageKey);
          if (saved) {
            var hist = JSON.parse(saved);
            if (hist && typeof hist === 'object') {
              chat.historyImport(hist);
            }
          }
        } catch (e) {
          console.warn('[CommunityEnhanced] 历史恢复失败:', e);
        }
        // 注册发送后保存历史（onSend 之后还要存）
        var prevOnSend = opts.onSend;
        var storageKey = opts.storageKey;
        try {
          chat.setCallbackOnSend(function (text) {
            if (typeof prevOnSend === 'function') {
              try { prevOnSend(text); } catch (e) {}
            }
            try {
              localStorage.setItem(storageKey, JSON.stringify(chat.historyExport()));
            } catch (e) {}
          });
        } catch (e) {}
      }

      // 返回控制器
      return {
        chat: chat,
        getInstance: function () { return chat; },
        /**
         * 发送一条消息到聊天区
         * @param {string} text - 消息内容
         * @param {string} [fromUser] - 发送者名字（默认 'system'，对齐方向 'left'）
         */
        sendMessage: function (text, fromUser) {
          if (!chat) return;
          try {
            var user = fromUser || 'system';
            // align: 'right' 表示气泡靠右（自己发的），'left' 表示靠左（系统/他人）
            // role: 'user' | 'assistant' | 'system'（影响样式）
            var align = fromUser ? 'left' : 'left';
            var role = fromUser ? 'user' : 'assistant';
            chat.messageAddFull({
              content: String(text == null ? '' : text),
              userString: user,
              align: align,
              role: role
            });
            // 持久化（如果有 storageKey）
            if (opts.storageKey) {
              try {
                localStorage.setItem(opts.storageKey, JSON.stringify(chat.historyExport()));
              } catch (e) {}
            }
          } catch (e) {
            console.warn('[CommunityEnhanced] 发送消息失败:', e);
          }
        },
        clearHistory: function () {
          if (!chat) return;
          try {
            chat.historyClear();
            if (opts.storageKey) {
              localStorage.removeItem(opts.storageKey);
            }
          } catch (e) {
            console.warn('[CommunityEnhanced] clearHistory 失败:', e);
          }
        },
        destroy: function () {
          unmountChat();
        }
      };
    }).catch(function (err) {
      console.error('[CommunityEnhanced] quikchat 挂载失败:', err);
      if (container) {
        container.innerHTML = '<p style="color:var(--color-error,#e53935);text-align:center;padding:40px;">' +
          '聊天室加载失败<br><small style="color:var(--text-muted,#8a8a8a);">' +
          _escapeHtml(err.message || String(err)) + '</small></p>';
      }
      throw err;
    });
  }

  /**
   * 卸载 quikchat 实例（quikchat 无 destroy 方法，手动清 DOM + 释放引用）
   */
  function unmountChat() {
    // quikchat 没有 destroy()，但内部可能注册了 resize 监听器
    if (_quikchatInstance) {
      try {
        // 尝试常见清理方法（即使 vendor 没有也无害）
        if (typeof _quikchatInstance.setCallbackOnSend === 'function') {
          _quikchatInstance.setCallbackOnSend(function () {});
        }
      } catch (e) {}
      _quikchatInstance = null;
    }
    if (_quikchatContainer) {
      // 清空容器 DOM 即可解除所有内部事件监听（quikchat 把事件绑在容器内 DOM 上）
      _quikchatContainer.innerHTML = '';
      _quikchatContainer = null;
    }
  }

  // ===== 页面渲染 =====

  /**
   * 渲染增强版社区页（quikchat 聊天 + giscus 问答）
   * 现有 community.js 的 renderCommunityPage 仍可用，本方法提供增强版
   *
   * giscus 配置：默认未配置真实 repo，会在问答区显示友好提示而非静默失败。
   * 用户可在 window.CommunityEnhanced.configureGiscus(config) 后再调用本方法。
   */
  var _giscusConfig = null;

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

    // 挂载 giscus（仅当已通过 configureGiscus 配置时才注入脚本）
    renderComments('community-comments', _giscusConfig || {}).catch(function (err) {
      console.info('[CommunityEnhanced] giscus 未配置，仅显示聊天室');
    });
  }

  // 暴露到全局
  window.CommunityEnhanced = {
    renderComments: renderComments,
    mountChat: mountChat,
    unmountChat: unmountChat,
    /**
     * 配置 giscus 仓库（部署时调用一次）
     * @param {Object} config { repo, repoId, category, categoryId, mapping, theme }
     */
    configureGiscus: function (config) {
      _giscusConfig = config || null;
    },
    isGiscusLoaded: function () { return _giscusLoaded; },
    isQuikchatLoaded: function () { return _quikchatLoaded; },
    renderCommunityEnhancedPage: renderCommunityEnhancedPage
  };

  // 页面入口（可选，community.js 也可调用 window.CommunityEnhanced 增强现有页面）
  window.initCommunityEnhanced = function (route, target) {
    renderCommunityEnhancedPage(target);
  };
})();
