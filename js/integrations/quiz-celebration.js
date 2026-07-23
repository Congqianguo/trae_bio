/**
 * BioQuest — 测验庆祝动画集成模块（canvas-confetti）
 * 根据答题分数生成不同强度的庆祝效果
 * 依赖：js/vendor/canvas-confetti.js -> window.confetti
 */
(function () {
  'use strict';

  // 跟踪进行中的 RAF / setTimeout，便于 destroy 时统一清理
  // （多次触发动画时取消上一轮旧 RAF，避免循环泄漏）
  var _rafIds = [];
  var _timeoutIds = [];

  function trackRaf(id) { _rafIds.push(id); return id; }
  function trackTimeout(id) { _timeoutIds.push(id); return id; }

  // 取消所有进行中的 RAF 并清除未触发的 setTimeout
  function clearAll() {
    var i;
    for (i = 0; i < _rafIds.length; i++) {
      try { cancelAnimationFrame(_rafIds[i]); } catch (e) {}
    }
    _rafIds = [];
    for (i = 0; i < _timeoutIds.length; i++) {
      try { clearTimeout(_timeoutIds[i]); } catch (e) {}
    }
    _timeoutIds = [];
  }

  function ensureConfetti() {
    if (typeof window.confetti !== 'function') {
      console.warn('[QuizCelebration] canvas-confetti 未加载');
      return false;
    }
    return true;
  }

  // 调色板：生物主题色（绿叶 + 琥珀 + 自然色调）
  var PALETTE_BIO = ['#4a7c59', '#e8a830', '#6b9b6e', '#c4956a', '#a8c8a0'];
  var PALETTE_GOLD = ['#ffd700', '#ffb700', '#ff9500', '#ffe066', '#ffeb99'];
  var PALETTE_PERFECT = ['#4a7c59', '#e8a830', '#d4af37', '#ffd700', '#ff6b9d'];

  function rand(min, max) { return Math.random() * (max - min) + min; }

  /**
   * 基础喷射
   */
  function burst(opts) {
    if (!ensureConfetti()) return;
    try {
      window.confetti(Object.assign({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.7 },
        colors: PALETTE_BIO,
        zIndex: 9999
      }, opts || {}));
    } catch (e) {}
  }

  /**
   * 庆祝得分（根据正确率分级）
   * @param {number} score 正确数
   * @param {number} total 总数
   * @param {object} opts { from }
   */
  function celebrate(score, total, opts) {
    opts = opts || {};
    if (!total || total <= 0) return;
    var ratio = Math.max(0, Math.min(1, score / total));
    var particleBase = Math.floor(ratio * 80) + 20;

    if (ratio >= 0.95) {
      return perfectScore(opts);
    } else if (ratio >= 0.8) {
      // 大型庆祝
      burst({ particleCount: particleBase, spread: 100, colors: PALETTE_GOLD, origin: { y: 0.6 } });
      setTimeout(function () {
        burst({ particleCount: 30, angle: 60, spread: 55, origin: { x: 0, y: 0.7 } });
        burst({ particleCount: 30, angle: 120, spread: 55, origin: { x: 1, y: 0.7 } });
      }, 200);
    } else if (ratio >= 0.6) {
      // 中等庆祝
      burst({ particleCount: particleBase, spread: 80, colors: PALETTE_BIO });
    } else if (ratio >= 0.4) {
      // 鼓励
      burst({ particleCount: 30, spread: 50, colors: PALETTE_BIO });
    } else {
      // 安慰：少而温和
      burst({ particleCount: 10, spread: 30, colors: ['#a8a8a8'], scalar: 0.8 });
    }
  }

  /**
   * 满分特效（多波次）
   */
  function perfectScore(opts) {
    if (!ensureConfetti()) return;
    opts = opts || {};

    // 重新触发时先取消上一轮的 RAF / setTimeout，避免循环泄漏
    clearAll();

    var end = Date.now() + 1500;  // 持续 1.5 秒

    // 中央上升粒子（保存 RAF id 以便销毁时取消）
    (function frame() {
      burst({
        particleCount: 5,
        angle: 90,
        spread: 60,
        startVelocity: 55,
        origin: { y: 0.7 },
        colors: PALETTE_PERFECT
      });
      if (Date.now() < end) {
        trackRaf(requestAnimationFrame(frame));
      }
    })();

    // 左右两侧礼花
    trackTimeout(setTimeout(function () {
      burst({ particleCount: 60, spread: 80, origin: { x: 0, y: 0.6 }, colors: PALETTE_GOLD });
      burst({ particleCount: 60, spread: 80, origin: { x: 1, y: 0.6 }, colors: PALETTE_GOLD });
    }, 300));

    // 顶部下落（彩纸）
    trackTimeout(setTimeout(function () {
      try {
        var end2 = Date.now() + 800;
        (function frame2() {
          window.confetti({
            particleCount: 4,
            angle: -90,
            spread: 360,
            startVelocity: 30,
            ticks: 200,
            gravity: 0.8,
            decay: 0.92,
            origin: { x: rand(0.1, 0.9), y: 0 },
            colors: PALETTE_PERFECT,
            shapes: ['circle', 'square'],
            zIndex: 9999
          });
          if (Date.now() < end2) trackRaf(requestAnimationFrame(frame2));
        })();
      } catch (e) {}
    }, 600));
  }

  /**
   * 简单"叮"的庆祝：连答对 3 题
   */
  function streak() {
    burst({ particleCount: 25, spread: 60, startVelocity: 35, colors: PALETTE_BIO, origin: { y: 0.8 } });
  }

  /**
   * 学习目标达成
   */
  function goalAchieved() {
    burst({ particleCount: 100, spread: 100, startVelocity: 45, colors: PALETTE_GOLD, origin: { y: 0.6 } });
    setTimeout(function () { burst({ particleCount: 50, angle: 60, spread: 70, origin: { x: 0, y: 0.7 } }); }, 200);
    setTimeout(function () { burst({ particleCount: 50, angle: 120, spread: 70, origin: { x: 1, y: 0.7 } }); }, 400);
  }

  // 销毁：取消所有进行中的 RAF / setTimeout（供切页 / 卸载时调用）
  function destroy() {
    clearAll();
  }

  // 注：canvas-confetti 复用 window.confetti 全局单例，未每次 new；
  // 本模块未使用 GSAP，无 timeline 需 kill。
  window.QuizCelebration = {
    celebrate: celebrate,
    perfectScore: perfectScore,
    streak: streak,
    goalAchieved: goalAchieved,
    burst: burst,
    isAvailable: ensureConfetti,
    destroy: destroy
  };
})();
