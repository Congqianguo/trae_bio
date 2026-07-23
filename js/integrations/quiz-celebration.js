/**
 * BioQuest — 测验庆祝动画集成模块（canvas-confetti）
 * 根据答题分数生成不同强度的庆祝效果
 * 依赖：js/vendor/canvas-confetti.js -> window.confetti
 */
(function () {
  'use strict';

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
    var end = Date.now() + 1500;  // 持续 1.5 秒

    // 中央上升粒子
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
        requestAnimationFrame(frame);
      }
    })();

    // 左右两侧礼花
    setTimeout(function () {
      burst({ particleCount: 60, spread: 80, origin: { x: 0, y: 0.6 }, colors: PALETTE_GOLD });
      burst({ particleCount: 60, spread: 80, origin: { x: 1, y: 0.6 }, colors: PALETTE_GOLD });
    }, 300);

    // 顶部下落（彩纸）
    setTimeout(function () {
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
          if (Date.now() < end2) requestAnimationFrame(frame2);
        })();
      } catch (e) {}
    }, 600);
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

  window.QuizCelebration = {
    celebrate: celebrate,
    perfectScore: perfectScore,
    streak: streak,
    goalAchieved: goalAchieved,
    burst: burst,
    isAvailable: ensureConfetti
  };
})();
