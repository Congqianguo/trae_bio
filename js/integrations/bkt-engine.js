/**
 * BioQuest — 贝叶斯知识追踪（BKT）引擎
 * 4 参数模型：L0（初始掌握概率）、T（习得）、S（失误）、G（猜测）
 * 使用 EM 算法从观测序列估计参数；并提供前向预测
 * 纯 JavaScript 实现，< 200 行
 */
(function () {
  'use strict';

  var DEFAULTS = { L0: 0.1, T: 0.1, S: 0.2, G: 0.2 };
  var BOUNDS = {
    L0: [0.001, 0.999],
    T:  [0.001, 0.999],
    S:  [0.001, 0.999],
    G:  [0.001, 0.999]
  };

  function clamp(v, range) {
    if (v < range[0]) return range[0];
    if (v > range[1]) return range[1];
    return v;
  }

  /**
   * 前向算法：给定参数和观测序列，返回每步的掌握概率
   * @param {object} params { L0, T, S, G }
   * @param {Array<number>} obs 0/1 序列
   * @returns {Array<number>} 每步后验 P(L_n | obs_1..n)
   */
  function forward(params, obs) {
    var L0 = params.L0, T = params.T, S = params.S, G = params.G;
    var posteriors = [];
    var pL = L0;
    for (var i = 0; i < obs.length; i++) {
      var o = obs[i] ? 1 : 0;
      // 预测步：P(L_n | obs_{1..n-1}) = L_{n-1} + (1 - L_{n-1}) * T
      var pL_prior = pL + (1 - pL) * T;
      // 观测模型：P(obs=correct | L_prior) = P(L) * (1 - S) + P(not L) * G
      var pCorrect = pL_prior * (1 - S) + (1 - pL_prior) * G;
      // 后验更新（贝叶斯）
      var likelihood = o ? pCorrect : (1 - pCorrect);
      if (likelihood === 0) likelihood = 1e-10;
      var post = (o ? (pL_prior * (1 - S)) : (pL_prior * S)) / likelihood;
      posteriors.push(clamp(post, BOUNDS.L0));
      pL = post;
    }
    return posteriors;
  }

  /**
   * 单序列对数似然
   */
  function logLikelihood(params, obs) {
    var L0 = params.L0, T = params.T, S = params.S, G = params.G;
    var pL = L0;
    var ll = 0;
    for (var i = 0; i < obs.length; i++) {
      var o = obs[i] ? 1 : 0;
      var pL_prior = pL + (1 - pL) * T;
      var pCorrect = pL_prior * (1 - S) + (1 - pL_prior) * G;
      var p = o ? pCorrect : (1 - pCorrect);
      if (p <= 0) p = 1e-10;
      ll += Math.log(p);
      // 更新后验
      pL = (o ? (pL_prior * (1 - S)) : (pL_prior * S)) / (o ? pCorrect : (1 - pCorrect));
    }
    return ll;
  }

  /**
   * EM 算法拟合参数
   * @param {Array<Array<number>>} observations 多个学习者的观测序列
   * @param {object} initParams 初始参数
   * @param {number} maxIter 最大迭代
   * @param {number} tol 收敛阈值（对数似然变化）
   * @returns {{ L0:number, T:number, S:number, G:number, logLik:number, iter:number, converged:boolean }}
   */
  function fit(observations, initParams, maxIter, tol) {
    if (!Array.isArray(observations) || observations.length === 0) {
      return Object.assign({}, DEFAULTS, { logLik: 0, iter: 0, converged: false });
    }
    initParams = initParams || {};
    maxIter = maxIter || 100;
    tol = tol == null ? 1e-4 : tol;

    var params = {
      L0: initParams.L0 != null ? clamp(initParams.L0, BOUNDS.L0) : DEFAULTS.L0,
      T:  initParams.T  != null ? clamp(initParams.T,  BOUNDS.T)  : DEFAULTS.T,
      S:  initParams.S  != null ? clamp(initParams.S,  BOUNDS.S)  : DEFAULTS.S,
      G:  initParams.G  != null ? clamp(initParams.G,  BOUNDS.G)  : DEFAULTS.G
    };

    var prevLL = -Infinity;
    var iter = 0;
    var converged = false;

    // 数值梯度计算（用于参数估计）
    // 使用 EM：对每个序列分别计算 E 步（前向-后向），M 步更新参数
    while (iter < maxIter) {
      // E + M 步聚合
      var stats = emStep(params, observations);
      // 更新参数
      if (stats.count > 0) {
        params.L0 = clamp(stats.sumL0 / stats.count, BOUNDS.L0);
        params.T = clamp(stats.sumT_num / stats.sumT_den, BOUNDS.T);
        params.S = clamp(stats.sumS_num / stats.sumS_den, BOUNDS.S);
        params.G = clamp(stats.sumG_num / stats.sumG_den, BOUNDS.G);
      }

      var ll = 0;
      for (var s = 0; s < observations.length; s++) {
        ll += logLikelihood(params, observations[s]);
      }
      iter++;
      if (Math.abs(ll - prevLL) < tol) {
        converged = true;
        prevLL = ll;
        break;
      }
      prevLL = ll;
    }

    return {
      L0: params.L0, T: params.T, S: params.S, G: params.G,
      logLik: prevLL, iter: iter, converged: converged
    };
  }

  // EM 单步：对每个序列做前向-后向，统计充分统计量
  function emStep(params, observations) {
    var stats = {
      count: observations.length,
      sumL0: 0,           // Σ P(L_1 | obs)
      sumT_num: 0, sumT_den: 0,  // 习得分子分母
      sumS_num: 0, sumS_den: 0,  // 失误分子分母
      sumG_num: 0, sumG_den: 0   // 猜测分子分母
    };
    for (var i = 0; i < observations.length; i++) {
      var obs = observations[i];
      var r = forwardBackward(params, obs);
      stats.sumL0 += r.postL1;
      stats.sumT_num += r.sumTransition;
      stats.sumT_den += r.sumNotLearnedPrior;
      stats.sumS_num += r.sumSlip;
      stats.sumS_den += r.sumLearnedObsCorrect;
      stats.sumG_num += r.sumGuess;
      stats.sumG_den += r.sumNotLearnedObsCorrect;
    }
    return stats;
  }

  // 前向-后向：返回充分统计量
  function forwardBackward(params, obs) {
    var L0 = params.L0, T = params.T, S = params.S, G = params.G;
    var n = obs.length;
    if (n === 0) {
      return { postL1: L0, sumTransition: 0, sumNotLearnedPrior: 0, sumSlip: 0, sumLearnedObsCorrect: 0, sumGuess: 0, sumNotLearnedObsCorrect: 0 };
    }

    // 前向
    var alphaL = new Array(n);  // P(L_t, obs_1:t)
    var alphaN = new Array(n);  // P(not L_t, obs_1:t)
    var pL = L0;
    for (var t = 0; t < n; t++) {
      var o = obs[t] ? 1 : 0;
      // 预测
      var pL_pred = pL + (1 - pL) * T;
      var pN_pred = (1 - pL) * (1 - T);
      // 观测
      var pL_obs = o ? pL_pred * (1 - S) : pL_pred * S;
      var pN_obs = o ? pN_pred * G : pN_pred * (1 - G);
      var norm = pL_obs + pN_obs;
      if (norm === 0) norm = 1e-10;
      alphaL[t] = pL_obs / norm;
      alphaN[t] = pN_obs / norm;
      pL = alphaL[t];
    }

    // 后向：使用平滑分布近似（前向已归一化）
    var r = {
      postL1: alphaL[0],
      sumTransition: 0, sumNotLearnedPrior: 0,
      sumSlip: 0, sumLearnedObsCorrect: 0,
      sumGuess: 0, sumNotLearnedObsCorrect: 0
    };

    for (var k = 0; k < n; k++) {
      var oK = obs[k] ? 1 : 0;
      // P(not L_{k-1}) * T * P(L_k | obs) — 用前向后验作为近似
      var pNotL_prev = k > 0 ? alphaN[k - 1] : (1 - L0);
      r.sumTransition += pNotL_prev * T * alphaL[k];
      r.sumNotLearnedPrior += pNotL_prev;
      // 失误：P(L_k) * P(obs=wrong | L)
      if (!oK) {
        r.sumSlip += alphaL[k];
      }
      // P(L_k) * P(obs=correct | L)
      if (oK) {
        r.sumLearnedObsCorrect += alphaL[k];
      }
      // 猜测：P(not L_k) * P(obs=correct | not L)
      if (oK) {
        r.sumGuess += alphaN[k];
        r.sumNotLearnedObsCorrect += alphaN[k];
      }
    }
    return r;
  }

  /**
   * 预测下一题答对概率
   */
  function predictNext(params, obs) {
    var posteriors = forward(params, obs);
    var pL = posteriors.length ? posteriors[posteriors.length - 1] : params.L0;
    var pL_pred = pL + (1 - pL) * params.T;
    return pL_pred * (1 - params.S) + (1 - pL_pred) * params.G;
  }

  /**
   * 当前掌握概率（最后一题之后）
   */
  function mastery(params, obs) {
    var posteriors = forward(params, obs);
    return posteriors.length ? posteriors[posteriors.length - 1] : params.L0;
  }

  window.BKTEngine = {
    DEFAULTS: DEFAULTS,
    forward: forward,
    fit: fit,
    logLikelihood: logLikelihood,
    predictNext: predictNext,
    mastery: mastery
  };
})();
