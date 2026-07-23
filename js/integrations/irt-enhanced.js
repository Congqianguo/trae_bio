/**
 * BioQuest — IRT (项目反应理论) 增强模块
 * 包装 @geekie/irt 库（3PL 模型），提供：
 *   - ability 估计（EAP / 最大似然）
 *   - 题目信息曲线 I(θ)
 *   - 测验信息函数
 * 依赖：js/vendor/irt.umd.js -> window.IRT
 */
(function () {
  'use strict';

  var V = '20260723d';
  var _loadingPromise = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.defer = false;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('加载失败：' + src)); };
      document.head.appendChild(s);
    });
  }

  /**
   * 懒加载 irt.umd.js（仅 6KB，但保持 Tier 2 一致的懒加载策略）
   * @returns {Promise<boolean>}
   */
  function ensureLoaded() {
    if (typeof window.IRT !== 'undefined') return Promise.resolve(true);
    if (_loadingPromise) return _loadingPromise;
    _loadingPromise = loadScript('js/vendor/irt.umd.js?v=' + V).then(function () {
      if (typeof window.IRT === 'undefined') {
        throw new Error('IRT 加载后仍未挂载到 window');
      }
      return true;
    }).catch(function (e) {
      console.warn('[IRTEnhanced] @geekie/irt 加载失败:', e.message);
      _loadingPromise = null; // 允许下次重试
      return false;
    });
    return _loadingPromise;
  }

  function isAvailable() {
    return typeof window.IRT !== 'undefined';
  }

  /**
   * EAP 能力估计
   * @param {Array} items [{ difficulty, discrimination, guessing }]
   * @param {Array} responses [0/1, ...]
   * @returns {Promise<{ ability:number, se:number }>} 能力值与标准误
   */
  function estimateAbility(items, responses) {
    if (!Array.isArray(items) || !Array.isArray(responses) || items.length !== responses.length) {
      console.warn('[IRTEnhanced] items/responses 长度不一致或无效');
      return Promise.resolve({ ability: 0, se: 1 });
    }
    if (items.length === 0) return Promise.resolve({ ability: 0, se: 1 });

    return ensureLoaded().then(function (ok) {
      if (!ok) return eapFallback(items, responses);

      try {
        var lib = window.IRT;
        // @geekie/irt 提供 estimateAbilityEAP(thetaMin, thetaMax, items, responses)
        var r = lib.estimateAbilityEAP(-3, 3, items.map(toLibItem), responses.slice());
        if (r && typeof r.ability === 'number') {
          return { ability: r.ability, se: (typeof r.se === 'number') ? r.se : 1 };
        }
        // 兜底：手算 EAP
        return eapFallback(items, responses);
      } catch (e) {
        console.warn('[IRTEnhanced] EAP 估计异常:', e);
        return eapFallback(items, responses);
      }
    });
  }

  // 同步版（仅在 IRT 已加载时可用）
  function estimateAbilitySync(items, responses) {
    if (!Array.isArray(items) || !Array.isArray(responses) || items.length !== responses.length) {
      return { ability: 0, se: 1 };
    }
    if (items.length === 0) return { ability: 0, se: 1 };
    if (!isAvailable()) return eapFallback(items, responses);
    try {
      var lib = window.IRT;
      var r = lib.estimateAbilityEAP(-3, 3, items.map(toLibItem), responses.slice());
      if (r && typeof r.ability === 'number') {
        return { ability: r.ability, se: (typeof r.se === 'number') ? r.se : 1 };
      }
      return eapFallback(items, responses);
    } catch (e) {
      return eapFallback(items, responses);
    }
  }

  function toLibItem(it) {
    return {
      a: it.discrimination != null ? it.discrimination : 1.0,
      b: it.difficulty != null ? it.difficulty : 0,
      c: it.guessing != null ? it.guessing : 0,
      D: it.D != null ? it.D : 1.7
    };
  }

  // EAP 兜底实现（quadrature on [-3, 3], 49 nodes）
  function eapFallback(items, responses) {
    var nodes = 49;
    var thetaMin = -3, thetaMax = 3;
    var step = (thetaMax - thetaMin) / (nodes - 1);
    var num = 0, den = 0;
    for (var i = 0; i < nodes; i++) {
      var theta = thetaMin + i * step;
      // 标准正态先验 N(0,1)
      var prior = Math.exp(-theta * theta / 2) / Math.sqrt(2 * Math.PI);
      var L = likelihoodAt(items, responses, theta);
      var w = prior * L;
      num += theta * w;
      den += w;
    }
    if (den === 0) return { ability: 0, se: 1 };
    var ability = num / den;
    // 标准误
    var num2 = 0, den2 = 0;
    for (var j = 0; j < nodes; j++) {
      var t2 = thetaMin + j * step;
      var prior2 = Math.exp(-t2 * t2 / 2) / Math.sqrt(2 * Math.PI);
      var L2 = likelihoodAt(items, responses, t2);
      var w2 = prior2 * L2;
      num2 += Math.pow(t2 - ability, 2) * w2;
      den2 += w2;
    }
    var se = den2 > 0 ? Math.sqrt(num2 / den2) : 1;
    return { ability: ability, se: se };
  }

  function likelihoodAt(items, responses, theta) {
    var L = 1;
    for (var i = 0; i < items.length; i++) {
      var p = itemResponse(items[i], theta);
      var r = responses[i];
      L *= r ? p : (1 - p);
    }
    return L;
  }

  // 3PL 模型 P(θ) = c + (1 - c) / (1 + exp(-D * a * (θ - b)))
  function itemResponse(item, theta) {
    var a = item.discrimination != null ? item.discrimination : 1.0;
    var b = item.difficulty != null ? item.difficulty : 0;
    var c = item.guessing != null ? item.guessing : 0;
    var D = item.D != null ? item.D : 1.7;
    return c + (1 - c) / (1 + Math.exp(-D * a * (theta - b)));
  }

  /**
   * 单题信息函数 I(θ) = D^2 * a^2 * (1-P) / P * ( (P - c) / (1 - c) )^2
   */
  function itemInfo(item, theta) {
    var a = item.discrimination != null ? item.discrimination : 1.0;
    var b = item.difficulty != null ? item.difficulty : 0;
    var c = item.guessing != null ? item.guessing : 0;
    var D = item.D != null ? item.D : 1.7;
    var P = itemResponse(item, theta);
    var Q = 1 - P;
    var ratio = (P - c) / (1 - c);
    return D * D * a * a * Q / P * ratio * ratio;
  }

  /**
   * 测验信息函数 = Σ I_i(θ)
   */
  function testInfo(items, theta) {
    var sum = 0;
    for (var i = 0; i < items.length; i++) {
      sum += itemInfo(items[i], theta);
    }
    return sum;
  }

  /**
   * 生成题目信息曲线数据点
   * @returns {Array<{theta:number, info:number, p:number}>}
   */
  function itemInfoCurve(item, thetaMin, thetaMax, step) {
    thetaMin = thetaMin == null ? -3 : thetaMin;
    thetaMax = thetaMax == null ? 3 : thetaMax;
    step = step == null ? 0.1 : step;
    var points = [];
    for (var t = thetaMin; t <= thetaMax + 1e-9; t += step) {
      points.push({ theta: Math.round(t * 1000) / 1000, info: itemInfo(item, t), p: itemResponse(item, t) });
    }
    return points;
  }

  /**
   * 计算能力估计的 95% 置信区间
   */
  function confidenceInterval(estimate, se) {
    return { lower: estimate - 1.96 * se, upper: estimate + 1.96 * se };
  }

  window.IRTEnhanced = {
    estimateAbility: estimateAbility,
    estimateAbilitySync: estimateAbilitySync,
    itemResponse: itemResponse,
    itemInfo: itemInfo,
    testInfo: testInfo,
    itemInfoCurve: itemInfoCurve,
    confidenceInterval: confidenceInterval,
    ensureLoaded: ensureLoaded,
    isAvailable: isAvailable
  };
})();
