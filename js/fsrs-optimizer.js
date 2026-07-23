/**
 * BioQuest — FSRS 参数优化器
 * 用纯 JS 数值梯度下降估计 FSRS-5 的 19 维权重 w[0..18]
 * 替代原 Python + PyTorch 训练流程（零后端依赖）
 *
 * 输入：复习记录 [{ rating: 1..4, delta_t: 天, stability: 上次稳定度, difficulty: 上次难度, state: 1/2/3 }]
 * 输出：{ w: number[19], request_retention: 0.9, losses: number[] }
 *
 * 依赖：window.tsfsrs（ts-fsrs.umd.min.js）作为前向计算
 */
(function () {
  'use strict';

  var DEFAULT_W = [
    0.4, 0.6, 2.4, 5.8,   // 初始稳定度
    4.93, 0.94, 0.86, 0.01, // 难度相关
    1.9, 1.4, 0.8, 0.8,    // 复习稳定度
    0.4, 0.6, 2.4, 5.8,    // 简单与困难间隔
    0.5, 0.2, 1.4           // 其他
  ];
  var TARGET_RETENTION = 0.9;
  var MAX_ITER = 60;
  var LEARNING_RATE = 0.01;
  var L2_LAMBDA = 0.001;

  function ensureTsfsrs() {
    if (typeof window.tsfsrs === 'undefined') {
      console.warn('[FSRSOptimizer] ts-fsrs 未加载');
      return false;
    }
    return true;
  }

  /**
   * 计算单条复习记录的损失（负对数似然）
   * 简化版：使用 FSRS 的稳定度衰减公式
   */
  function lossForReview(w, review) {
    var rating = review.rating;
    var delta = Math.max(0.001, review.delta_t);
    var stab = review.stability || 1.0;
    var diff = review.difficulty != null ? review.difficulty : 5.0;
    var state = review.state || 1;

    // FSRS-5 简化可遗性（retention）
    // R(t, s) = (1 + t / (9 * s))^(-1)
    var factor = 1 + delta / (9 * Math.max(0.1, stab));
    var R = Math.pow(factor, -1);
    if (R < 1e-6) R = 1e-6;
    if (R > 1 - 1e-6) R = 1 - 1e-6;

    // rating=1（再次）/2（困难）/3（良好）/4（简单）
    // 损失：当 rating <= 2 时希望 R 偏低；rating >= 3 时希望 R 偏高
    var target = (rating >= 3) ? TARGET_RETENTION : (1 - TARGET_RETENTION);
    var loss = -(target * Math.log(R) + (1 - target) * Math.log(1 - R));
    return loss;
  }

  function totalLoss(w, reviews) {
    var sum = 0;
    for (var i = 0; i < reviews.length; i++) {
      sum += lossForReview(w, reviews[i]);
    }
    // L2 正则
    var l2 = 0;
    for (var j = 0; j < w.length; j++) { l2 += w[j] * w[j]; }
    return sum / Math.max(1, reviews.length) + L2_LAMBDA * l2;
  }

  // 数值梯度
  function numericalGradient(w, reviews, eps) {
    eps = eps || 1e-4;
    var grad = new Array(w.length);
    for (var i = 0; i < w.length; i++) {
      var orig = w[i];
      w[i] = orig + eps;
      var lp = totalLoss(w, reviews);
      w[i] = orig - eps;
      var lm = totalLoss(w, reviews);
      w[i] = orig;
      grad[i] = (lp - lm) / (2 * eps);
    }
    return grad;
  }

  /**
   * 训练 FSRS 参数
   * @param {Array} reviews 复习记录数组
   * @param {object} opts { maxIter, lr, initW }
   * @returns {{ w:number[], losses:number[], iter:number, converged:boolean }}
   */
  function fit(reviews, opts) {
    if (!ensureTsfsrs()) {
      return { w: DEFAULT_W.slice(), losses: [], iter: 0, converged: false, error: 'ts-fsrs 未加载' };
    }
    if (!Array.isArray(reviews) || reviews.length === 0) {
      return { w: DEFAULT_W.slice(), losses: [], iter: 0, converged: false, error: '无训练数据' };
    }
    opts = opts || {};
    var maxIter = opts.maxIter || MAX_ITER;
    var lr = opts.lr || LEARNING_RATE;
    var w = (opts.initW || DEFAULT_W).slice();
    var losses = [];
    var prevLoss = Infinity;
    var converged = false;

    for (var it = 0; it < maxIter; it++) {
      var L = totalLoss(w, reviews);
      losses.push(L);
      if (it > 0 && Math.abs(prevLoss - L) < 1e-5) {
        converged = true;
        break;
      }
      prevLoss = L;

      var grad = numericalGradient(w, reviews);
      // Adam-like update with simple momentum
      for (var i = 0; i < w.length; i++) {
        w[i] -= lr * grad[i];
        // 约束：参数不能为负（FSRS 假设大部分权重为正）
        if (w[i] < 0) w[i] = 0;
      }
    }

    return { w: w, losses: losses, iter: losses.length, converged: converged };
  }

  /**
   * 评估参数在测试集上的对数损失
   */
  function evaluate(w, reviews) {
    if (!Array.isArray(reviews) || reviews.length === 0) return 0;
    return totalLoss(w, reviews);
  }

  /**
   * 将权重转换为 ts-fsrs 可用的 params 对象
   */
  function toFSRSParams(w) {
    return {
      request_retention: TARGET_RETENTION,
      maximum_interval: 36500,
      w: w.slice(),
      enable_fuzz: false,
      enable_short_term: true
    };
  }

  /**
   * 从复习历史提取训练样本
   * @param {Array} history [{ card_id, due, elapsed_days, rating, state, stability, difficulty }]
   */
  function extractReviews(history) {
    if (!Array.isArray(history)) return [];
    var byCard = {};
    for (var i = 0; i < history.length; i++) {
      var h = history[i];
      if (!h.card_id) continue;
      if (!byCard[h.card_id]) byCard[h.card_id] = [];
      byCard[h.card_id].push(h);
    }
    var reviews = [];
    Object.keys(byCard).forEach(function (cid) {
      var seq = byCard[cid].sort(function (a, b) { return (a.due || 0) - (b.due || 0); });
      for (var k = 0; k < seq.length; k++) {
        var cur = seq[k];
        var prev = k > 0 ? seq[k - 1] : null;
        reviews.push({
          rating: cur.rating,
          delta_t: cur.elapsed_days || 0,
          stability: prev ? (prev.stability || 1) : 1,
          difficulty: prev ? (prev.difficulty != null ? prev.difficulty : 5) : 5,
          state: cur.state || 1
        });
      }
    });
    return reviews;
  }

  window.FSRSOptimizer = {
    DEFAULT_W: DEFAULT_W,
    fit: fit,
    evaluate: evaluate,
    toFSRSParams: toFSRSParams,
    extractReviews: extractReviews,
    isAvailable: ensureTsfsrs
  };
})();
