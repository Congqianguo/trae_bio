/**
 * ============================================================
 * BioQuest — Hero 粒子动画 "Cytoplasmic Drift"（纯 CSS 实现）
 * ============================================================
 * 算法哲学：生命的流动
 *  - 粒子沿随机轨迹漂移（模拟细胞质流动）
 *  - 粒子有生命周期，老化后于边缘重生（细胞生命周期）
 *  - Trae 设计色：鼠尾草绿 / 琥珀橙 / 橄榄 / 米色
 *  - 加性混合：粒子重叠处自然发光
 *
 * 注：原 p5.js Perlin 噪声流场版本已移除（p5.js CDN 依赖过重），
 *     改为纯 CSS 动画兜底方案，零外部依赖，首屏更轻。
 * ============================================================
 */

function initHeroSketch(retryCount) {
  var container = document.getElementById('heroCanvas');
  if (!container) return;
  // 容器已有粒子：无需重建（SPA 路由重渲染会清空容器，此时应继续往下重建）
  if (container.childElementCount > 0) return;
  // CSS 尚未就绪导致容器不可见：有限次重试
  if (container.offsetWidth === 0) {
    var n = retryCount || 0;
    if (n < 10) setTimeout(function () { initHeroSketch(n + 1); }, 200);
    return;
  }

  container.innerHTML = '';
  container.style.position = 'relative';
  container.style.overflow = 'hidden';

  var count = 42;
  for (var i = 0; i < count; i++) {
    var dot = document.createElement('div');
    var size = Math.random() * 5 + 2;
    /* Field Notes 浅色图版配色：墨绿 / 赭石 / 橄榄 / 一点印章红 */
    var palette = [
      'rgba(46,89,64,0.38)',      // ink green
      'rgba(74,124,89,0.32)',     // sage deep
      'rgba(196,149,106,0.5)',    // ochre
      'rgba(139,168,136,0.4)',    // olive
      'rgba(176,65,58,0.3)'       // seal red（少量）
    ];
    var color = palette[Math.floor(Math.random() * palette.length)];
    var isLarge = Math.random() > 0.88;
    if (isLarge) size *= 1.9;
    dot.style.cssText = [
      'position:absolute',
      'width:' + size + 'px',
      'height:' + size + 'px',
      'border-radius:50%',
      'left:' + (Math.random() * 100) + '%',
      'top:' + (Math.random() * 100) + '%',
      'background:' + color,
      'animation:heroFloat ' + (Math.random() * 7 + 7) + 's ease-in-out infinite',
      'animation-delay:' + (Math.random() * -12) + 's',
      'pointer-events:none'
    ].join(';');
    container.appendChild(dot);
  }

  if (!document.getElementById('hero-fallback-style')) {
    var style = document.createElement('style');
    style.id = 'hero-fallback-style';
    style.textContent =
      '@keyframes heroFloat {' +
      '  0%,100% { transform: translate(0,0) scale(1); opacity:0.45; }' +
      '  33% { transform: translate(14px,-10px) scale(1.18); opacity:0.85; }' +
      '  66% { transform: translate(-10px,12px) scale(0.88); opacity:0.6; }' +
      '}';
    document.head.appendChild(style);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroSketch);
} else {
  setTimeout(initHeroSketch, 100);
}
