/**
 * BioQuest — vendor 初始化模块
 * 在所有 vendor 库加载完成后统一初始化（mermaid/PDF.js worker 等）
 */
(function () {
  'use strict';

  var BV = {
    mermaid: false,
    pdfjs: false,
    katex: false,
    three: false
  };

  function initMermaid() {
    if (typeof window.mermaid === 'undefined') return;
    try {
      window.mermaid.initialize({
        startOnLoad: false,
        theme: 'default',
        securityLevel: 'strict',
        fontFamily: 'inherit'
      });
      BV.mermaid = true;
    } catch (e) { console.warn('[VendorInit] Mermaid 初始化失败:', e); }
  }

  function initPDFJS() {
    if (typeof window.pdfjsLib === 'undefined') return;
    try {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/vendor/pdf.worker.min.js?v=20260723d';
      BV.pdfjs = true;
    } catch (e) { console.warn('[VendorInit] PDF.js 配置失败:', e); }
  }

  function initKatex() {
    if (typeof window.katex === 'undefined') return;
    try { BV.katex = true; } catch (e) {}
  }

  function initThree() {
    if (typeof window.THREE === 'undefined') return;
    try { BV.three = true; } catch (e) {}
  }

  // DOMContentLoaded 后初始化
  function init() {
    initMermaid();
    initPDFJS();
    initKatex();
    initThree();
    window.BioQuestVendor = BV;
    // 派发事件供其他模块监听
    try {
      document.dispatchEvent(new CustomEvent('bioquest:vendor-ready', { detail: BV }));
    } catch (e) {}
    console.info('[VendorInit] vendor 初始化完成:', BV);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.BioQuestVendor = BV;
})();
