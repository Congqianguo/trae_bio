(function () {
  'use strict';

  var sampleId = new URLSearchParams(window.location.search).get('sample');
  var samples = {
    'plasmolysis-normal': {
      src: '../assets/lab/plasmolysis-normal.webp',
      title: '紫色洋葱外表皮 · 正常 / 复原',
      eyebrow: '联动实验 · 质壁分离与复原',
      heading: '调节显微镜，观察原生质层重新贴近细胞壁',
      summary: '当前装片来自“质壁分离与复原”实验。先在低倍镜下找到细胞，再用细准焦观察原生质层与细胞壁的位置关系。',
      alt: '光学显微镜下正常或复原状态的紫色洋葱外表皮细胞'
    },
    'plasmolysis-separated': {
      src: '../assets/lab/plasmolysis-separated.webp',
      title: '紫色洋葱外表皮 · 质壁分离',
      eyebrow: '联动实验 · 质壁分离与复原',
      heading: '调节显微镜，寻找原生质层离开细胞壁的证据',
      summary: '当前装片已经过蔗糖溶液处理。通过低倍定位和细准焦，比较细胞壁轮廓与收缩后的原生质层之间是否出现间隙。',
      alt: '光学显微镜下发生质壁分离的紫色洋葱外表皮细胞'
    }
  };
  var sample = samples[sampleId];
  if (!sample) return;

  document.documentElement.setAttribute('data-linked-sample', sampleId);

  function ensureBackLink() {
    if (!document.body || document.getElementById('bq-linked-back')) return;
    var link = document.createElement('a');
    link.id = 'bq-linked-back';
    link.href = '../bio-lab.html?experiment=plasmolysis';
    link.textContent = '← 返回质壁分离实验';
    link.setAttribute('aria-label', '返回虚拟生物实验室的质壁分离实验');
    document.body.appendChild(link);
  }

  function applySample() {
    var image = document.querySelector('.field-image');
    if (image && image.getAttribute('src') !== sample.src) {
      image.setAttribute('src', sample.src);
      image.setAttribute('alt', sample.alt);
    }
    var observationTitle = document.querySelector('.observation-heading h2');
    if (observationTitle && observationTitle.textContent !== sample.title) observationTitle.textContent = sample.title;
    var eyebrow = document.querySelector('.title-block .eyebrow');
    if (eyebrow && eyebrow.textContent !== sample.eyebrow) eyebrow.textContent = sample.eyebrow;
    var heading = document.querySelector('.title-block h1');
    if (heading && heading.textContent !== sample.heading) heading.textContent = sample.heading;
    var summary = document.querySelector('.title-block p');
    if (summary && summary.textContent !== sample.summary) summary.textContent = sample.summary;
    var lens = document.querySelector('.field-lens');
    if (lens) lens.setAttribute('aria-label', sample.alt);
    ensureBackLink();
  }

  var style = document.createElement('style');
  style.textContent = '#bq-linked-back{position:fixed;z-index:50;left:18px;bottom:18px;display:inline-flex;align-items:center;min-height:40px;padding:8px 13px;border:1px solid rgba(74,124,89,.32);border-radius:10px;background:rgba(255,255,255,.94);color:#315d46;box-shadow:0 8px 24px rgba(44,62,48,.16);font:700 13px/1.2 "Microsoft YaHei",sans-serif;text-decoration:none;backdrop-filter:blur(10px)}#bq-linked-back:focus-visible{outline:3px solid rgba(74,124,89,.3);outline-offset:2px}@media(max-width:640px){#bq-linked-back{left:10px;bottom:10px;min-height:38px;font-size:12px}}';
  document.head.appendChild(style);

  var observer = new MutationObserver(applySample);
  observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  document.addEventListener('DOMContentLoaded', applySample);
  window.addEventListener('load', applySample);
  applySample();
})();
