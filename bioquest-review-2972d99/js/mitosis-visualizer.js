/*
 * BioQuest · 有丝分裂独立交互动画
 * 视觉路线：明亮教学信息图 + 教材级结构标注 + 连续时间轴
 */
(function () {
  'use strict';

  var CHROMOSOME_COUNT = 4;
  var PHASES = [
    {
      id: 'interphase',
      number: 'G₂',
      title: '分裂间期',
      action: '分裂期前的准备阶段',
      countContext: '母细胞内',
      chromosomeCount: '4 条',
      dnaContent: '4C',
      text: '细胞已完成 DNA 分子的复制和有关蛋白质的合成，染色体仍以<mark class="mx-hl mx-hl--lime">细长、盘曲的染色质丝</mark>存在。本模型从 G₂ 期末开始，以便与分裂期自然衔接。',
      observations: [
        '核膜、核仁完整，<mark class="mx-hl mx-hl--yellow">看不到形态清晰的染色体</mark>',
        '每条染色体含两条姐妹染色单体，但仍按<mark class="mx-hl mx-hl--pink">1 条染色体</mark>计数',
        '<mark class="mx-hl mx-hl--cyan">染色体数不变，核 DNA 含量已加倍</mark>'
      ],
      animalNote: '动物细胞的一组中心粒已完成倍增，形成两组中心粒，随后分别移向细胞两极。',
      plantNote: '高等植物细胞通常没有典型中心体，也不形成星射线；纺锤体由细胞两极附近的微管组织区域形成。',
      exam: '<mark class="mx-hl mx-hl--yellow">分裂间期属于细胞周期，但不属于有丝分裂的前、中、后、末四个时期</mark>。DNA 加倍也不等于染色体数加倍。'
    },
    {
      id: 'prophase',
      number: '01',
      title: '前期',
      action: '染色质丝螺旋缠绕形成染色体',
      countContext: '母细胞内',
      chromosomeCount: '4 条',
      dnaContent: '4C',
      text: '染色质丝逐渐<mark class="mx-hl mx-hl--lime">螺旋缠绕、缩短变粗</mark>，形成染色体；两极发出纺锤丝，形成纺锤体；核仁逐渐解体，核膜逐渐消失。',
      observations: [
        '每条染色体由<mark class="mx-hl mx-hl--pink">两条姐妹染色单体</mark>组成，共用一个着丝粒',
        '纺锤丝从两极伸向染色体，<mark class="mx-hl mx-hl--cyan">纺锤体逐渐形成</mark>',
        '染色体已凝缩，但<mark class="mx-hl mx-hl--yellow">尚未排列在赤道板</mark>'
      ],
      animalNote: '两组中心粒分别移向细胞两极，周围发出星射线，形成纺锤体。',
      plantNote: '不绘制典型中心粒和星射线；纺锤丝直接从细胞两极附近形成。',
      exam: 'DNA 复制发生在<mark class="mx-hl mx-hl--yellow">分裂间期</mark>，前期发生的是染色质丝凝缩，不是再次复制。'
    },
    {
      id: 'metaphase',
      number: '02',
      title: '中期',
      action: '着丝粒排列在赤道板中央',
      countContext: '母细胞内',
      chromosomeCount: '4 条',
      dnaContent: '4C',
      text: '纺锤丝牵引染色体运动，使每条染色体的<mark class="mx-hl mx-hl--lime">着丝粒排列在赤道板中央</mark>。此时染色体的形态比较稳定，数目比较清晰。',
      observations: [
        '<mark class="mx-hl mx-hl--pink">染色体形态稳定、数目清晰</mark>，是观察和计数的最佳时期',
        '两极的纺锤丝对染色体形成<mark class="mx-hl mx-hl--cyan">平衡牵引</mark>',
        '<mark class="mx-hl mx-hl--yellow">赤道板是人为设定的假想平面</mark>，不是细胞内的真实结构'
      ],
      animalNote: '两极可见两组中心粒及星射线，纺锤丝与染色体相连。',
      plantNote: '两极无典型中心粒和星射线，但同样形成纺锤体并牵引染色体。',
      exam: '判断中期的核心依据是<mark class="mx-hl mx-hl--lime">着丝粒整齐排列在赤道板中央</mark>。'
    },
    {
      id: 'anaphase',
      number: '03',
      title: '后期',
      action: '着丝粒分裂，子染色体移向两极',
      countContext: '一个细胞内',
      chromosomeCount: '8 条',
      dnaContent: '4C',
      text: '<mark class="mx-hl mx-hl--lime">每个着丝粒分裂成两个</mark>，姐妹染色单体分开，成为两条子染色体；在纺锤丝牵引下，子染色体分别移向细胞两极。',
      observations: [
        '姐妹染色单体分开后，<mark class="mx-hl mx-hl--pink">各自成为一条完整的染色体</mark>',
        '同一细胞中的<mark class="mx-hl mx-hl--yellow">染色体数暂时加倍</mark>，核 DNA 总量不变',
        '两极各获得<mark class="mx-hl mx-hl--cyan">形态和数目相同的一套染色体</mark>'
      ],
      animalNote: '两极的两组中心粒和星射线仍清晰可见。',
      plantNote: '没有典型中心粒和星射线，但纺锤丝同样牵引子染色体向两极移动。',
      exam: '染色体数加倍的直接原因是<mark class="mx-hl mx-hl--yellow">着丝粒分裂</mark>，这一过程没有发生 DNA 复制。'
    },
    {
      id: 'telophase',
      number: '04',
      title: '末期',
      action: '两套染色体分别形成新的细胞核',
      countContext: '每个子细胞核内',
      chromosomeCount: '4 条',
      dnaContent: '2C',
      text: '染色体到达两极后逐渐<mark class="mx-hl mx-hl--lime">解开螺旋，成为细长盘曲的染色质丝</mark>；纺锤丝逐渐消失，核膜、核仁重新出现，形成两个新的细胞核。',
      observations: [
        '两个子细胞核中的染色体<mark class="mx-hl mx-hl--cyan">形态和数目相同</mark>',
        '亲代细胞的染色体经复制后<mark class="mx-hl mx-hl--pink">平均分配到两个子细胞</mark>',
        '染色体解螺旋，重新成为<mark class="mx-hl mx-hl--yellow">细长盘曲的染色质丝</mark>'
      ],
      animalNote: '细胞膜从中部向内凹陷，形成分裂沟，最后缢裂成两个子细胞。',
      plantNote: '赤道板中央出现细胞板，并由中央向四周扩展，形成新的细胞壁。',
      exam: '胞质分裂方式不同：动物细胞形成<mark class="mx-hl mx-hl--pink">分裂沟</mark>；高等植物细胞形成<mark class="mx-hl mx-hl--lime">细胞板</mark>。'
    }
  ];

  var ADVANCED_NOTES = [
    '<mark class="mx-hl mx-hl--cyan">G₂/M 检查点</mark>确认 DNA 复制完成且损伤得到处理；Cyclin B–CDK1 活性上升，推动细胞进入 M 期。中心体完成复制并开始分离，为双极纺锤体建立空间基础。',
    '<mark class="mx-hl mx-hl--pink">凝缩蛋白（condensin）</mark>与拓扑异构酶参与染色体凝缩；核纤层蛋白磷酸化促使核膜解体。若细分时期，核膜破裂及动粒捕获常归入前中期。',
    '姐妹动粒分别与来自相反两极的微管形成<mark class="mx-hl mx-hl--lime">双向附着</mark>。未建立正确张力的动粒会通过纺锤体组装检查点（Mad/Bub）抑制 APC/C，避免过早进入后期。',
    'APC/C–Cdc20 促使 securin 降解，释放 separase 切开 cohesin，姐妹染色单体同步分离。<mark class="mx-hl mx-hl--yellow">后期 A</mark>以动粒微管缩短为主，后期 B 还包括两极间微管滑动和纺锤体拉长。',
    'Cyclin B 降解使 CDK1 活性下降，核纤层去磷酸化并重建核膜。动物细胞依赖<mark class="mx-hl mx-hl--pink">肌动蛋白—肌球蛋白收缩环</mark>形成分裂沟；高等植物细胞由成膜体引导囊泡融合，形成细胞板。'
  ];

  var COLORS = {
    ink: '#2c3e30',
    blue: '#5a8cb8',
    sky: '#f2f5f3',
    cell: '#d9efe4',
    cellShade: '#bdd8c8',
    nucleus: '#eee9f4',
    purple: '#7868e6',
    chromosome: '#e46e9b',
    chromosomeDark: '#bd4773',
    yellow: '#e6b95a',
    spindle: '#7090c2',
    white: '#ffffff',
    mint: '#69b696',
    coral: '#c9876d',
    fluorescent: '#cfff57'
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function ease(value) {
    value = clamp(value, 0, 1);
    return value * value * (3 - 2 * value);
  }

  function mix(a, b, amount) {
    return a + (b - a) * amount;
  }

  function phaseLabelOpacity(progress, keepAtEnd) {
    var enter = ease(clamp(progress / 0.14, 0, 1));
    var exit = keepAtEnd ? 1 : ease(clamp((1 - progress) / 0.14, 0, 1));
    return enter * exit;
  }

  function addStyles() {
    if (document.getElementById('mitosis-teaching-styles')) return;

    var style = document.createElement('style');
    style.id = 'mitosis-teaching-styles';
    style.textContent = [
      '.mx-route{--mx-ink:#17233c;--mx-blue:#3f8ef5;--mx-sky:#dff3ff;--mx-pink:#ff69a6;--mx-yellow:#ffd84d;max-width:1180px;margin:0 auto;overflow:hidden;background:#fff;color:var(--mx-ink);border:3px solid var(--mx-ink);border-radius:22px;box-shadow:11px 11px 0 #b9d9fb;font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif}',
      '.mx-header{position:relative;display:flex;align-items:center;justify-content:space-between;gap:28px;padding:26px 30px 24px;background:#fff;border-bottom:3px solid var(--mx-ink)}',
      '.mx-header:before{position:absolute;inset:0 auto 0 0;width:11px;background:var(--mx-pink);content:""}',
      '.mx-kicker{display:flex;align-items:center;gap:9px;margin:0 0 7px;color:var(--mx-blue);font:800 12px/1 "Arial Black","Microsoft YaHei",sans-serif;letter-spacing:.12em}',
      '.mx-kicker:before{width:30px;height:7px;background:var(--mx-yellow);border:2px solid var(--mx-ink);border-radius:999px;content:""}',
      '.mx-title{margin:0;font:900 clamp(26px,3.4vw,42px)/1.1 "Arial Black","Microsoft YaHei",sans-serif;letter-spacing:-.03em}',
      '.mx-title strong{position:relative;color:var(--mx-blue);font-weight:900;white-space:nowrap}',
      '.mx-title strong:after{position:absolute;right:0;bottom:-5px;left:0;height:7px;background:var(--mx-yellow);border-radius:999px;content:"";z-index:0;opacity:.9}',
      '.mx-title strong span{position:relative;z-index:1}',
      '.mx-subtitle{margin:10px 0 0;color:#52617d;font-size:14px;line-height:1.6}',
      '.mx-topic{flex:0 0 auto;padding:11px 16px;background:var(--mx-yellow);border:2px solid var(--mx-ink);border-radius:999px;box-shadow:4px 4px 0 var(--mx-ink);font-size:13px;font-weight:800;white-space:nowrap;transform:rotate(1deg)}',
      '.mx-phase-strip{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;background:var(--mx-blue);border-bottom:3px solid var(--mx-ink)}',
      '.mx-phase{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-height:58px;padding:9px 7px;border:0;border-right:2px solid rgba(23,35,60,.55);background:transparent;color:#fff;cursor:pointer;font:800 14px/1.2 "Microsoft YaHei",sans-serif}',
      '.mx-phase:last-child{border-right:0}',
      '.mx-phase:hover{background:rgba(255,255,255,.14)}',
      '.mx-phase:focus-visible,.mx-button:focus-visible,.mx-speed:focus-visible,.mx-range:focus-visible{outline:3px solid var(--mx-pink);outline-offset:3px}',
      '.mx-phase.is-active{background:var(--mx-yellow);color:var(--mx-ink);box-shadow:inset 0 -7px 0 rgba(255,105,166,.36)}',
      '.mx-phase-number{display:grid;place-items:center;width:26px;height:26px;border:2px solid currentColor;border-radius:50%;font:900 11px/1 "Arial Black",sans-serif}',
      '.mx-main{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(300px,.78fr);min-height:520px}',
      '.mx-stage{position:relative;min-width:0;overflow:hidden;background-color:var(--mx-sky);background-image:radial-gradient(rgba(63,142,245,.22) 1.5px,transparent 1.5px);background-size:24px 24px;border-right:3px solid var(--mx-ink)}',
      '.mx-stage:before,.mx-stage:after{position:absolute;border:3px solid var(--mx-ink);content:"";pointer-events:none}',
      '.mx-stage:before{top:22px;right:26px;width:18px;height:18px;background:var(--mx-pink);border-radius:50%}',
      '.mx-stage:after{top:47px;right:18px;width:28px;height:7px;background:var(--mx-yellow);border-radius:999px;transform:rotate(-32deg)}',
      '.mx-canvas{display:block;width:100%;height:520px}',
      '.mx-live{position:absolute;top:18px;left:18px;display:flex;align-items:center;gap:7px;padding:7px 11px;background:#fff;border:2px solid var(--mx-ink);border-radius:999px;font-size:12px;font-weight:800;box-shadow:3px 3px 0 rgba(23,35,60,.18);pointer-events:none}',
      '.mx-live-dot{width:9px;height:9px;background:var(--mx-pink);border:2px solid var(--mx-ink);border-radius:50%}',
      '.mx-live.is-playing .mx-live-dot{animation:mx-pulse 1.2s ease-in-out infinite}',
      '@keyframes mx-pulse{50%{transform:scale(1.45)}}',
      '.mx-panel{display:flex;flex-direction:column;padding:25px 23px 22px;background:#fff}',
      '.mx-note-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding-bottom:17px;border-bottom:2px solid #d8e4f2}',
      '.mx-note-label{margin:0 0 5px;color:var(--mx-blue);font-size:12px;font-weight:900;letter-spacing:.12em}',
      '.mx-note-title{margin:0;font:900 26px/1.2 "Arial Black","Microsoft YaHei",sans-serif}',
      '.mx-note-index{flex:0 0 auto;color:var(--mx-pink);font:900 28px/1 "Arial Black",sans-serif}',
      '.mx-note-index small{color:#7a879f;font-size:12px;font-weight:800}',
      '.mx-action{display:inline-flex;align-self:flex-start;margin:18px 0 12px;padding:7px 10px;background:var(--mx-yellow);border:2px solid var(--mx-ink);border-radius:8px;font-size:13px;font-weight:900;box-shadow:3px 3px 0 var(--mx-ink)}',
      '.mx-explain{margin:0;color:#3d4d6b;font-size:14px;line-height:1.75}',
      '.mx-observe{display:grid;gap:9px;margin:17px 0 22px;padding:0;list-style:none}',
      '.mx-observe li{position:relative;padding-left:24px;color:#24334f;font-size:13px;line-height:1.55}',
      '.mx-observe li:before{position:absolute;top:.36em;left:0;width:11px;height:11px;background:var(--mx-pink);border:2px solid var(--mx-ink);border-radius:3px;content:"";transform:rotate(7deg)}',
      '.mx-controls{margin-top:auto;padding-top:19px;border-top:2px solid #d8e4f2}',
      '.mx-actions{display:grid;grid-template-columns:auto 1fr auto;gap:8px}',
      '.mx-button{min-height:42px;padding:9px 12px;border:2px solid var(--mx-ink);border-radius:10px;background:#fff;color:var(--mx-ink);cursor:pointer;font-size:13px;font-weight:900;box-shadow:3px 3px 0 rgba(23,35,60,.2)}',
      '.mx-button:hover{transform:translateY(-1px);box-shadow:4px 4px 0 rgba(23,35,60,.25)}',
      '.mx-button--main{background:var(--mx-blue);color:#fff;box-shadow:3px 3px 0 var(--mx-ink)}',
      '.mx-time-head{display:flex;justify-content:space-between;margin:15px 1px 7px;color:#64728b;font-size:11px;font-weight:800}',
      '.mx-range{display:block;width:100%;accent-color:var(--mx-pink);cursor:pointer}',
      '.mx-speed-row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px}',
      '.mx-speed-row label{color:#64728b;font-size:12px;font-weight:800}',
      '.mx-speed{min-width:126px;padding:8px 9px;border:2px solid var(--mx-ink);border-radius:9px;background:#edf6ff;color:var(--mx-ink);font-weight:800}',
      '.mx-footer{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:12px 18px;background:#edf6ff;border-top:3px solid var(--mx-ink);font-size:12px;font-weight:700}',
      '.mx-legend{display:flex;flex-wrap:wrap;gap:13px}',
      '.mx-legend span{display:inline-flex;align-items:center;gap:5px}',
      '.mx-swatch{width:12px;height:12px;border:2px solid var(--mx-ink);border-radius:50%}',
      '@media(max-width:820px){.mx-main{grid-template-columns:1fr}.mx-stage{border-right:0;border-bottom:3px solid var(--mx-ink)}.mx-canvas{height:470px}.mx-panel{min-height:460px}.mx-topic{display:none}}',
      '@media(max-width:600px){.mx-route{border-radius:15px;box-shadow:7px 7px 0 #b9d9fb}.mx-header{padding:22px 20px 20px}.mx-phase-strip{grid-template-columns:repeat(3,1fr)}.mx-phase{min-height:50px;border-bottom:2px solid rgba(23,35,60,.55)}.mx-phase:nth-child(3){border-right:0}.mx-phase:nth-child(n+4){border-bottom:0}.mx-canvas{height:400px}.mx-panel{padding:22px 18px}.mx-footer{align-items:flex-start;flex-direction:column}}',
      '@media(max-width:420px){.mx-phase{font-size:12px}.mx-phase-number{width:23px;height:23px}.mx-canvas{height:350px}.mx-actions{grid-template-columns:1fr 1fr}.mx-button--main{grid-column:1/-1;grid-row:1}.mx-title{font-size:25px}}',
      '@media(prefers-reduced-motion:reduce){.mx-live.is-playing .mx-live-dot{animation:none}.mx-button:hover{transform:none}}',
      '.mx-route{--mx-primary:var(--color-primary,#4a7c59);--mx-primary-soft:var(--color-primary-50,#edf5f0);--mx-warm:var(--color-warm,#c4956a);--mx-bg:var(--color-bg,#faf8f5);--mx-bg-cool:var(--color-bg-cool,#f2f5f3);--mx-surface:var(--color-surface,#fff);--mx-text:var(--color-text,#2c3e30);--mx-text-secondary:var(--color-text-secondary,#5a6b5e);--mx-text-muted:var(--color-text-muted,#8a9a8e);--mx-border:var(--color-border,#e2ddd6);max-width:1180px;background:var(--mx-surface);color:var(--mx-text);border:1px solid var(--mx-border);border-radius:16px;box-shadow:0 8px 24px rgba(44,62,48,.06);font-family:"LXGW WenKai",var(--font-sans,"PingFang SC","Microsoft YaHei",sans-serif)}',
      '.mx-header{padding:25px 28px 22px;background:var(--mx-surface);border-bottom:1px solid var(--mx-border)}',
      '.mx-header:before{display:none}',
      '.mx-kicker{gap:8px;margin-bottom:8px;color:var(--mx-warm);font:600 11px/1 var(--font-mono,ui-monospace,monospace);letter-spacing:.13em}',
      '.mx-kicker:before{width:24px;height:2px;background:var(--mx-warm);border:0;border-radius:0}',
      '.mx-title{color:var(--mx-text);font:700 clamp(25px,3vw,34px)/1.2 "LXGW WenKai",var(--font-serif,serif);letter-spacing:-.015em}',
      '.mx-title strong{color:var(--mx-primary);font-weight:700}',
      '.mx-title strong:after{display:none}',
      '.mx-subtitle{margin-top:8px;color:var(--mx-text-secondary);font-size:14px;line-height:1.65}',
      '.mx-topic{padding:7px 13px;background:transparent;color:var(--mx-warm);border:1px solid rgba(196,149,106,.58);border-radius:999px;box-shadow:none;font-size:12px;font-weight:600;transform:none}',
      '.mx-phase-strip{gap:4px;padding:8px 18px;background:var(--mx-bg-cool);border-bottom:1px solid var(--mx-border)}',
      '.mx-phase{min-height:45px;padding:8px 7px;border:0;border-radius:8px;background:transparent;color:var(--mx-text-muted);font:600 13px/1.2 "LXGW WenKai",var(--font-sans,sans-serif);transition:background-color .2s ease,color .2s ease,box-shadow .2s ease}',
      '.mx-phase:last-child{border:0}',
      '.mx-phase:hover{background:rgba(74,124,89,.07);color:var(--mx-primary)}',
      '.mx-phase.is-active{background:var(--mx-surface);color:var(--mx-primary);box-shadow:0 1px 4px rgba(44,62,48,.08),inset 0 -2px 0 var(--mx-warm)}',
      '.mx-phase-number{width:24px;height:24px;border:1px solid currentColor;font:600 10px/1 var(--font-mono,ui-monospace,monospace)}',
      '.mx-phase.is-active .mx-phase-number{background:var(--mx-primary);border-color:var(--mx-primary);color:#fff}',
      '.mx-main{min-height:510px}',
      '.mx-stage{background-color:var(--mx-bg-cool);background-image:radial-gradient(rgba(74,124,89,.13) 1px,transparent 1px);background-size:25px 25px;border-right:1px solid var(--mx-border)}',
      '.mx-stage:before,.mx-stage:after{display:none}',
      '.mx-canvas{height:510px}',
      '.mx-live{top:16px;left:16px;padding:6px 10px;background:rgba(255,255,255,.9);color:var(--mx-text-secondary);border:1px solid var(--mx-border);border-radius:999px;box-shadow:0 2px 8px rgba(44,62,48,.07);font-size:11px;font-weight:600}',
      '.mx-live-dot{width:7px;height:7px;background:var(--mx-primary);border:0}',
      '.mx-panel{padding:25px 24px 22px;background:var(--mx-surface)}',
      '.mx-note-head{padding-bottom:15px;border-bottom:1px solid var(--mx-border)}',
      '.mx-note-label{margin-bottom:5px;color:var(--mx-warm);font-size:11px;font-weight:600;letter-spacing:.1em}',
      '.mx-note-title{color:var(--mx-text);font:700 25px/1.25 "LXGW WenKai",var(--font-serif,serif)}',
      '.mx-note-index{color:var(--mx-warm);font:600 24px/1 var(--font-mono,ui-monospace,monospace)}',
      '.mx-note-index small{color:var(--mx-text-muted);font-size:11px;font-weight:500}',
      '.mx-action{margin:17px 0 12px;padding:6px 10px;background:rgba(196,149,106,.12);color:#966c47;border:0;border-left:3px solid var(--mx-warm);border-radius:3px 8px 8px 3px;box-shadow:none;font-size:13px;font-weight:600}',
      '.mx-explain{color:var(--mx-text-secondary);font-size:14px;line-height:1.8}',
      '.mx-observe{gap:8px;margin:15px 0 20px}',
      '.mx-observe li{padding-left:20px;color:var(--mx-text);font-size:13px;line-height:1.6}',
      '.mx-observe li:before{top:.56em;width:7px;height:7px;background:var(--mx-primary);border:0;border-radius:50%;transform:none}',
      '.mx-controls{padding-top:18px;border-top:1px solid var(--mx-border)}',
      '.mx-actions{gap:8px}',
      '.mx-button{min-height:40px;padding:8px 11px;border:1px solid var(--mx-border);border-radius:8px;background:var(--mx-surface);color:var(--mx-text);font-size:13px;font-weight:600;box-shadow:none;transition:background-color .2s ease,border-color .2s ease,transform .2s ease}',
      '.mx-button:hover{background:var(--mx-primary-soft);border-color:rgba(74,124,89,.4);color:var(--mx-primary);transform:translateY(-1px);box-shadow:none}',
      '.mx-button--main{background:var(--mx-primary);border-color:var(--mx-primary);color:#fff;box-shadow:0 4px 12px rgba(74,124,89,.16)}',
      '.mx-button--main:hover{background:var(--color-primary-dark,#3a6347);border-color:var(--color-primary-dark,#3a6347);color:#fff}',
      '.mx-time-head{margin:14px 1px 7px;color:var(--mx-text-muted);font-size:11px;font-weight:500}',
      '.mx-range{accent-color:var(--mx-warm)}',
      '.mx-speed-row{margin-top:13px}',
      '.mx-speed-row label{color:var(--mx-text-muted);font-size:12px;font-weight:500}',
      '.mx-speed{min-width:126px;padding:7px 9px;border:1px solid var(--mx-border);border-radius:8px;background:var(--mx-bg-cool);color:var(--mx-text);font-weight:500}',
      '.mx-footer{padding:11px 18px;background:var(--mx-bg-cool);border-top:1px solid var(--mx-border);color:var(--mx-text-muted);font-size:11px;font-weight:500}',
      '.mx-swatch{width:10px;height:10px;border:0}',
      '.mx-phase:focus-visible,.mx-button:focus-visible,.mx-speed:focus-visible,.mx-range:focus-visible{outline:2px solid var(--mx-primary);outline-offset:2px}',
      '@media(max-width:820px){.mx-stage{border-right:0;border-bottom:1px solid var(--mx-border)}.mx-canvas{height:460px}}',
      '@media(max-width:600px){.mx-route{border-radius:12px;box-shadow:0 6px 18px rgba(44,62,48,.06)}.mx-header{padding:22px 20px 19px}.mx-phase-strip{gap:3px;padding:7px}.mx-phase{border:0}.mx-phase:nth-child(3){border-right:0}.mx-phase:nth-child(n+4){border-bottom:0}.mx-canvas{height:390px}.mx-panel{padding:22px 18px}}',
      '@media(max-width:420px){.mx-phase{font-size:12px}.mx-phase-number{width:22px;height:22px}.mx-canvas{height:345px}}',
      '.mx-main{min-height:680px}',
      '.mx-canvas{height:680px}',
      '.mx-panel{min-height:680px}',
      '.mx-cell-picker{flex:0 0 auto;display:grid;gap:7px;justify-items:end}',
      '.mx-cell-picker-label{color:var(--mx-text-muted);font-size:11px;letter-spacing:.08em}',
      '.mx-cell-switch{display:flex;padding:3px;background:var(--mx-bg-cool);border:1px solid var(--mx-border);border-radius:10px}',
      '.mx-cell-option{min-width:74px;padding:7px 10px;border:0;border-radius:7px;background:transparent;color:var(--mx-text-secondary);cursor:pointer;font:600 12px/1.2 "LXGW WenKai",var(--font-sans,sans-serif);transition:background-color .2s ease,color .2s ease,box-shadow .2s ease}',
      '.mx-cell-option:hover{color:var(--mx-primary)}',
      '.mx-cell-option.is-active{background:var(--mx-surface);color:var(--mx-primary);box-shadow:0 1px 5px rgba(44,62,48,.1)}',
      '.mx-cell-option:focus-visible{outline:2px solid var(--mx-primary);outline-offset:2px}',
      '.mx-side-controls{flex:0 0 auto;display:flex;align-items:end;gap:10px}.mx-level-picker{display:grid;gap:7px;min-width:236px}.mx-level-label{display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--mx-text-muted);font-size:11px;letter-spacing:.08em}.mx-level-label small{color:var(--mx-primary);font-size:10px;font-weight:700;letter-spacing:0}.mx-level-switch{display:flex;padding:3px;background:var(--mx-bg-cool);border:1px solid var(--mx-border);border-radius:10px}.mx-level-option{flex:1;min-width:100px;padding:7px 9px;border:0;border-radius:7px;background:transparent;color:var(--mx-text-secondary);cursor:pointer;font:600 12px/1.2 "LXGW WenKai",var(--font-sans,sans-serif)}.mx-level-option.is-active{background:var(--mx-surface);color:var(--mx-primary);box-shadow:0 1px 5px rgba(44,62,48,.1)}',
      '.mx-phase-groups{display:grid;grid-template-columns:1fr 4fr;gap:4px;padding:8px 18px 0;background:var(--mx-bg-cool);color:var(--mx-text-muted);font-size:10px;letter-spacing:.05em;text-align:center}',
      '.mx-phase-group{padding:4px 6px 5px;border-bottom:1px solid rgba(138,154,142,.28)}',
      '.mx-phase-group--mitosis{color:var(--mx-primary);border-color:rgba(74,124,89,.34)}',
      '.mx-phase-strip{padding-top:4px}',
      '.mx-counts{display:grid;grid-template-columns:1.15fr 1fr .8fr;gap:6px;margin:0 0 12px}',
      '.mx-count{padding:7px 8px;background:var(--mx-bg-cool);border:1px solid var(--mx-border);border-radius:8px}',
      '.mx-count span{display:block;margin-bottom:2px;color:var(--mx-text-muted);font-size:10px}',
      '.mx-count strong{display:block;color:var(--mx-text);font:600 12px/1.25 var(--font-mono,ui-monospace,monospace)}',
      '.mx-species-note{margin:10px 0 2px;padding:9px 11px;border-left:3px solid var(--mx-primary);border-radius:3px 8px 8px 3px;background:rgba(74,124,89,.07);color:var(--mx-text-secondary);font-size:12px;line-height:1.65}',
      '.mx-species-note strong{display:block;margin-bottom:2px;color:var(--mx-primary);font-weight:600}',
      '.mx-knowledge-label{margin:15px 0 6px;color:var(--mx-text-muted);font-size:11px;font-weight:600;letter-spacing:.08em}',
      '.mx-explain{margin:0}',
      '.mx-observe{gap:7px;margin:7px 0 12px}',
      '.mx-observe li{line-height:1.62}',
      '.mx-exam{margin:0 0 4px;padding:9px 11px;background:var(--mx-primary-soft);border-radius:8px;color:var(--mx-text-secondary);font-size:12px;line-height:1.7}',
      '.mx-exam strong{display:inline-block;margin-right:6px;color:var(--mx-primary);font-weight:600}',
      '.mx-advanced-note{margin:11px 0 3px;padding:11px 12px;border:1px solid rgba(74,124,89,.24);border-radius:10px;background:linear-gradient(135deg,#f4f8f5,#fbfdf6);color:var(--mx-text-secondary);font-size:12px;line-height:1.7}.mx-advanced-note strong{display:block;margin-bottom:3px;color:var(--mx-primary)}.mx-level-badge{display:inline-flex;align-items:center;margin-left:8px;padding:3px 7px;border-radius:999px;background:var(--mx-primary-soft);color:var(--mx-primary);font-size:10px;font-weight:700;vertical-align:middle}',
      '.mx-detail-toggle{display:none;width:100%;min-height:40px;margin:12px 0 0;padding:8px 12px;border:1px solid var(--mx-border);border-radius:9px;background:var(--mx-bg-cool);color:var(--mx-primary);font:700 12px/1 inherit;cursor:pointer}.mx-detail-body{display:block}',
      '.mx-hl{box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:0 .12em;border-radius:2px;background:transparent;color:#26372b;font-weight:600}',
      '.mx-hl--lime{background:linear-gradient(transparent 44%,rgba(205,255,87,.72) 44%,rgba(205,255,87,.72) 92%,transparent 92%)}',
      '.mx-hl--yellow{background:linear-gradient(transparent 44%,rgba(255,226,92,.72) 44%,rgba(255,226,92,.72) 92%,transparent 92%)}',
      '.mx-hl--pink{background:linear-gradient(transparent 44%,rgba(255,139,185,.58) 44%,rgba(255,139,185,.58) 92%,transparent 92%)}',
      '.mx-hl--cyan{background:linear-gradient(transparent 44%,rgba(112,232,218,.58) 44%,rgba(112,232,218,.58) 92%,transparent 92%)}',
      '@media(max-width:820px){.mx-canvas{height:520px}.mx-panel{min-height:0}}',
      '@media(max-width:600px){.mx-route{border-radius:12px}.mx-header{display:grid;align-items:flex-start;gap:12px;padding:17px 16px 15px}.mx-kicker{margin-bottom:6px;font-size:9px}.mx-title{font-size:23px}.mx-subtitle{margin-top:6px;font-size:12px;line-height:1.55}.mx-side-controls{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);align-items:end;width:100%;gap:7px}.mx-level-picker{min-width:0;gap:5px}.mx-level-label,.mx-cell-picker-label{display:none}.mx-level-switch,.mx-cell-switch{width:100%}.mx-level-option,.mx-cell-option{min-width:0;min-height:34px;padding-inline:6px}.mx-cell-picker{justify-items:stretch}.mx-cell-option{flex:1}.mx-phase-groups{display:none}.mx-phase-strip{display:flex;grid-template-columns:none;gap:7px;padding:7px 9px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none}.mx-phase-strip::-webkit-scrollbar{display:none}.mx-phase{flex:0 0 auto;flex-direction:row;gap:6px;min-width:108px;min-height:42px;padding:6px 9px;scroll-snap-align:center}.mx-phase-number{width:21px;height:21px}.mx-canvas{height:318px;touch-action:none}.mx-main{min-height:0}.mx-panel{min-height:0;padding:16px 14px 18px}.mx-note-head{padding-bottom:11px}.mx-note-title{font-size:20px}.mx-note-index{font-size:19px}.mx-action{margin:12px 0 9px;font-size:12px}.mx-counts{margin-bottom:0}.mx-detail-toggle{display:block}.mx-detail-body:not(.is-open){display:none}.mx-detail-body.is-open{display:block}.mx-controls{margin-top:14px;padding-top:14px}.mx-knowledge-label{margin-top:14px}.mx-footer{align-items:flex-start;flex-direction:column;padding:9px 13px}}',
      '@media(max-width:420px){.mx-canvas{height:278px}.mx-panel{padding-inline:12px}.mx-counts{grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}.mx-count{padding:6px 5px}.mx-count span{font-size:9px}.mx-count strong{font-size:10px}.mx-actions{grid-template-columns:1fr 1fr}.mx-button--main{grid-column:1/-1;grid-row:1}.mx-legend{display:none}}'
    ].join('');
    document.head.appendChild(style);
  }

  function resizeCanvas(canvas) {
    var rect = canvas.getBoundingClientRect();
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    var width = Math.max(1, Math.round(rect.width * ratio));
    var height = Math.max(1, Math.round(rect.height * ratio));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    var context = canvas.getContext('2d');
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { ctx: context, width: rect.width, height: rect.height };
  }

  function traceCell(ctx, cx, cy, rx, ry, pinch) {
    ctx.beginPath();
    if (pinch < 0.02) {
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      return;
    }

    var narrow = ry * (1 - pinch * 0.77);
    ctx.moveTo(cx, cy - narrow);
    ctx.bezierCurveTo(cx - rx * 0.18, cy - ry * 0.55, cx - rx * 0.34, cy - ry, cx - rx * 0.63, cy - ry);
    ctx.bezierCurveTo(cx - rx * 0.91, cy - ry, cx - rx, cy - ry * 0.55, cx - rx, cy);
    ctx.bezierCurveTo(cx - rx, cy + ry * 0.55, cx - rx * 0.91, cy + ry, cx - rx * 0.63, cy + ry);
    ctx.bezierCurveTo(cx - rx * 0.34, cy + ry, cx - rx * 0.18, cy + ry * 0.55, cx, cy + narrow);
    ctx.bezierCurveTo(cx + rx * 0.18, cy + ry * 0.55, cx + rx * 0.34, cy + ry, cx + rx * 0.63, cy + ry);
    ctx.bezierCurveTo(cx + rx * 0.91, cy + ry, cx + rx, cy + ry * 0.55, cx + rx, cy);
    ctx.bezierCurveTo(cx + rx, cy - ry * 0.55, cx + rx * 0.91, cy - ry, cx + rx * 0.63, cy - ry);
    ctx.bezierCurveTo(cx + rx * 0.34, cy - ry, cx + rx * 0.18, cy - ry * 0.55, cx, cy - narrow);
    ctx.closePath();
  }

  function drawCellBody(ctx, cx, cy, rx, ry, pinch) {
    ctx.save();
    ctx.translate(8, 9);
    traceCell(ctx, cx, cy, rx, ry, pinch);
    ctx.fillStyle = COLORS.cellShade;
    ctx.fill();
    ctx.restore();

    traceCell(ctx, cx, cy, rx, ry, pinch);
    ctx.fillStyle = COLORS.cell;
    ctx.fill();
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.save();
    traceCell(ctx, cx, cy, rx - 8, ry - 8, pinch);
    ctx.clip();
    ctx.globalAlpha = 0.4;
    var dots = [
      [-0.66, -0.28, 4], [-0.53, 0.42, 3], [-0.39, -0.62, 3], [-0.23, 0.65, 4],
      [0.04, -0.7, 3], [0.22, 0.62, 3], [0.42, -0.53, 4], [0.62, 0.34, 3],
      [0.72, -0.16, 3], [-0.75, 0.08, 3]
    ];
    dots.forEach(function (dot, index) {
      ctx.fillStyle = index % 2 ? COLORS.blue : COLORS.mint;
      ctx.beginPath();
      ctx.arc(cx + dot[0] * rx, cy + dot[1] * ry, dot[2], 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawPlantCellBody(ctx, cx, cy, rx, ry) {
    var x = cx - rx;
    var y = cy - ry;
    var width = rx * 2;
    var height = ry * 2;
    var radius = Math.min(26, ry * 0.16);

    ctx.save();
    ctx.translate(8, 9);
    ctx.fillStyle = '#adc9b3';
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = COLORS.cell;
    ctx.strokeStyle = '#527a5a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 8, width - 16, height - 16, Math.max(8, radius - 7));
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x + 12, y + 12, width - 24, height - 24, Math.max(7, radius - 10));
    ctx.clip();
    ctx.globalAlpha = 0.34;
    var dots = [
      [-0.72, -0.52, 4], [-0.64, 0.45, 3], [-0.4, -0.7, 3], [-0.25, 0.68, 4],
      [0.08, -0.72, 3], [0.26, 0.63, 3], [0.48, -0.56, 4], [0.66, 0.36, 3]
    ];
    dots.forEach(function (dot, index) {
      ctx.fillStyle = index % 2 ? COLORS.blue : COLORS.mint;
      ctx.beginPath();
      ctx.arc(cx + dot[0] * rx, cy + dot[1] * ry, dot[2], 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawNucleus(ctx, x, y, radius, opacity, dissolve) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = COLORS.nucleus;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 3;
    if (dissolve > 0.18) ctx.setLineDash([10, 7 + dissolve * 8]);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = COLORS.yellow;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x + radius * 0.24, y - radius * 0.2, radius * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawChromatin(ctx, x, y, radius, time, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = COLORS.purple;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';

    for (var index = 0; index < 8; index += 1) {
      var angle = index * 0.79;
      var offsetX = Math.cos(angle) * radius * 0.36;
      var offsetY = Math.sin(angle * 1.3) * radius * 0.34;
      var pulse = Math.sin(time * 0.0015 + index) * 3;
      ctx.beginPath();
      ctx.moveTo(x + offsetX - radius * 0.2, y + offsetY);
      ctx.bezierCurveTo(
        x + offsetX - radius * 0.08,
        y + offsetY - radius * 0.16 + pulse,
        x + offsetX + radius * 0.08,
        y + offsetY + radius * 0.16 - pulse,
        x + offsetX + radius * 0.2,
        y + offsetY
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  function strokePath(ctx, color, width) {
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = width + 4;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function drawChromosome(ctx, x, y, scale, rotation, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation || 0);
    ctx.scale(scale, scale);
    ctx.globalAlpha = opacity === undefined ? 1 : opacity;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-17, -27);
    ctx.bezierCurveTo(-9, -14, -7, -8, 0, 0);
    ctx.bezierCurveTo(7, 8, 9, 14, 17, 27);
    strokePath(ctx, COLORS.chromosome, 7);

    ctx.beginPath();
    ctx.moveTo(17, -27);
    ctx.bezierCurveTo(9, -14, 7, -8, 0, 0);
    ctx.bezierCurveTo(-7, 8, -9, 14, -17, 27);
    strokePath(ctx, COLORS.chromosome, 7);

    ctx.fillStyle = COLORS.yellow;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawChromatid(ctx, x, y, scale, direction, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = opacity === undefined ? 1 : opacity;
    ctx.lineCap = 'round';
    var armX = -direction * 24;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(armX * 0.45, -3, armX * 0.7, -18, armX, -25);
    strokePath(ctx, COLORS.chromosome, 7);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(armX * 0.45, 3, armX * 0.7, 18, armX, 25);
    strokePath(ctx, COLORS.chromosome, 7);

    ctx.fillStyle = COLORS.yellow;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawCentrosome(ctx, x, y, scale, rotation, raysOpacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation || 0);
    ctx.globalAlpha = raysOpacity;
    ctx.strokeStyle = COLORS.spindle;
    ctx.lineWidth = 2;
    for (var ray = 0; ray < 12; ray += 1) {
      var angle = ray / 12 * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 11 * scale, Math.sin(angle) * 11 * scale);
      ctx.lineTo(Math.cos(angle) * 27 * scale, Math.sin(angle) * 27 * scale);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 7 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8 * scale, -5 * scale);
    ctx.lineTo(8 * scale, 5 * scale);
    ctx.stroke();
    ctx.strokeStyle = COLORS.coral;
    ctx.lineWidth = 3.5 * scale;
    ctx.stroke();

    ctx.rotate(Math.PI / 2);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 7 * scale;
    ctx.beginPath();
    ctx.moveTo(-8 * scale, -5 * scale);
    ctx.lineTo(8 * scale, 5 * scale);
    ctx.stroke();
    ctx.strokeStyle = COLORS.yellow;
    ctx.lineWidth = 3.5 * scale;
    ctx.stroke();
    ctx.restore();
  }

  function drawPlantPole(ctx, x, y, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = 'rgba(112,144,194,.16)';
    ctx.strokeStyle = COLORS.spindle;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawPoleStructure(ctx, layout, x, y, scale, rotation, opacity) {
    if (layout.cellType === 'plant') {
      drawPlantPole(ctx, x, y, opacity);
    } else {
      drawCentrosome(ctx, x, y, scale, rotation, opacity);
    }
  }

  function drawFiber(ctx, x1, y1, x2, y2, bend, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = COLORS.spindle;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(
      mix(x1, x2, 0.4),
      y1 + bend,
      mix(x1, x2, 0.72),
      y2 - bend,
      x2,
      y2
    );
    ctx.stroke();
    ctx.restore();
  }

  function drawEquator(ctx, x, y, height, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.setLineDash([7, 7]);
    ctx.strokeStyle = COLORS.coral;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y - height / 2);
    ctx.lineTo(x, y + height / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawCellPlate(ctx, x, y, ry, progress) {
    var t = ease(progress);
    var halfHeight = mix(3, ry * 0.9, t);
    var wallOpacity = ease(clamp((t - 0.35) / 0.65, 0, 1));

    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#78a55f';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y - halfHeight);
    ctx.lineTo(x, y + halfHeight);
    ctx.stroke();

    ctx.globalAlpha = wallOpacity;
    ctx.strokeStyle = '#527a5a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 5, y - halfHeight);
    ctx.lineTo(x - 5, y + halfHeight);
    ctx.moveTo(x + 5, y - halfHeight);
    ctx.lineTo(x + 5, y + halfHeight);
    ctx.stroke();

    ctx.fillStyle = COLORS.yellow;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.5;
    for (var index = -2; index <= 2; index += 1) {
      var vesicleY = y + index * Math.max(12, halfHeight * 0.22);
      if (Math.abs(vesicleY - y) > halfHeight) continue;
      var offset = (index % 2 ? 15 : 11) * (1 - t * 0.45);
      [-1, 1].forEach(function (direction) {
        ctx.beginPath();
        ctx.arc(x + direction * offset, vesicleY, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  function drawFocusPulse(ctx, x, y, radiusX, radiusY, time, opacity) {
    var pulse = 0.5 + 0.5 * Math.sin(time * 0.004);
    ctx.save();
    ctx.globalAlpha = opacity * (0.72 + pulse * 0.18);
    ctx.fillStyle = 'rgba(207,255,87,.12)';
    ctx.strokeStyle = COLORS.fluorescent;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.shadowColor = COLORS.fluorescent;
    ctx.shadowBlur = 13 + pulse * 10;
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX + pulse * 3, radiusY + pulse * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawTeachingFocus(ctx, layout, phase, progress, time) {
    var cx = layout.cx;
    var cy = layout.cy;
    var rx = layout.rx;
    var ry = layout.ry;
    var t = ease(progress);
    var opacity = phaseLabelOpacity(progress, phase === 4);

    if (phase === 0) {
      drawFocusPulse(ctx, cx - rx * 0.05, cy, ry * 0.54, ry * 0.54, time, opacity);
    } else if (phase === 1) {
      drawFocusPulse(ctx, cx, cy, rx * 0.43, ry * 0.58, time, opacity);
    } else if (phase === 2) {
      drawFocusPulse(ctx, cx, cy, rx * 0.18, ry * 0.8, time, opacity);
    } else if (phase === 3) {
      var separation = mix(0, rx * 0.61, t);
      var focusRadiusX = mix(rx * 0.17, rx * 0.25, t);
      drawFocusPulse(ctx, cx - separation, cy, focusRadiusX, ry * 0.72, time, opacity);
      drawFocusPulse(ctx, cx + separation, cy, focusRadiusX, ry * 0.72, time + 260, opacity);
    } else if (layout.cellType === 'plant') {
      drawFocusPulse(ctx, cx, cy, rx * 0.11, ry * 0.92, time, opacity);
    } else {
      var childX = mix(rx * 0.61, rx * 0.53, t);
      var nucleusRadius = mix(ry * 0.25, ry * 0.41, t);
      drawFocusPulse(ctx, cx - childX, cy, nucleusRadius * 1.18, nucleusRadius * 1.18, time, opacity);
      drawFocusPulse(ctx, cx + childX, cy, nucleusRadius * 1.18, nucleusRadius * 1.18, time + 260, opacity);
    }
  }

  function drawMagnifier(ctx, layout, phase, progress, time) {
    if (!layout.labels) return;
    var opacity = phaseLabelOpacity(progress, phase === 4);
    if (opacity <= 0.01) return;

    var labels = ['染色质', '染色体', '着丝粒', '子染色体', layout.cellType === 'plant' ? '细胞板' : '新生细胞核'];
    var x = layout.width - 104;
    var y = 96;
    var radius = 48;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.shadowColor = 'rgba(44,62,48,.18)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = 'rgba(255,255,255,.96)';
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius - 4, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(207,255,87,.16)';
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

    if (phase === 0) {
      ctx.strokeStyle = COLORS.purple;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (var strand = -2; strand <= 2; strand += 1) {
        ctx.beginPath();
        ctx.moveTo(x - 29, y + strand * 11);
        ctx.bezierCurveTo(x - 12, y + strand * 11 - 11, x + 10, y + strand * 11 + 11, x + 29, y + strand * 11);
        ctx.stroke();
      }
    } else if (phase === 1 || phase === 2) {
      drawChromosome(ctx, x, y - 2, 0.78, 0, 1);
      ctx.fillStyle = COLORS.fluorescent;
      ctx.strokeStyle = COLORS.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y - 2, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (phase === 3) {
      drawChromatid(ctx, x - 10, y, 0.62, -1, 1);
      drawChromatid(ctx, x + 10, y, 0.62, 1, 1);
      ctx.strokeStyle = COLORS.coral;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 4, y + 34);
      ctx.lineTo(x - 22, y + 34);
      ctx.moveTo(x + 4, y + 34);
      ctx.lineTo(x + 22, y + 34);
      ctx.stroke();
    } else if (layout.cellType === 'plant') {
      ctx.strokeStyle = '#78a55f';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y - 30);
      ctx.lineTo(x, y + 30);
      ctx.stroke();
      ctx.strokeStyle = '#527a5a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 30);
      ctx.lineTo(x - 6, y + 30);
      ctx.moveTo(x + 6, y - 30);
      ctx.lineTo(x + 6, y + 30);
      ctx.stroke();
    } else {
      drawNucleus(ctx, x, y, 27, 1, 0);
      drawChromatin(ctx, x, y, 20, time, 1);
    }
    ctx.restore();

    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 34, y + 34);
    ctx.lineTo(x + 57, y + 57);
    ctx.stroke();
    ctx.strokeStyle = COLORS.fluorescent;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = '600 11px "Microsoft YaHei", sans-serif';
    var text = '局部放大 · ' + labels[phase];
    var labelWidth = Math.ceil(ctx.measureText(text).width) + 18;
    var labelX = x - labelWidth / 2;
    var labelY = y - radius - 22;
    ctx.fillStyle = COLORS.fluorescent;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(labelX, labelY, labelWidth, 26, 13);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, labelY + 13);
    ctx.restore();
  }

  function drawCallout(ctx, anchorX, anchorY, boxX, boxY, text, accent, canvasWidth, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity === undefined ? 1 : opacity;
    ctx.font = '800 13px "Microsoft YaHei", sans-serif';
    var width = Math.ceil(ctx.measureText(text).width) + 24;
    var height = 32;
    var x = clamp(boxX, 12, canvasWidth - width - 12);
    var y = Math.max(12, boxY);
    var connectsFromRight = x + width / 2 < anchorX;
    var edgeX = connectsFromRight ? x + width : x;
    var edgeY = y + height / 2;
    var elbowX = mix(anchorX, edgeX, 0.48);

    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    ctx.lineTo(elbowX, edgeY);
    ctx.lineTo(edgeX, edgeY);
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 12, y + height / 2 + 0.5);

    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(anchorX, anchorY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawInterphase(ctx, layout, progress, time) {
    var cx = layout.cx;
    var cy = layout.cy;
    var rx = layout.rx;
    var ry = layout.ry;
    var nucleusRadius = Math.min(rx, ry) * 0.48;
    var drift = Math.sin(progress * Math.PI) * 4;
    var labelOpacity = phaseLabelOpacity(progress, false);

    drawNucleus(ctx, cx - rx * 0.05, cy, nucleusRadius, 1, 0);
    drawChromatin(ctx, cx - rx * 0.05, cy, nucleusRadius * 0.83, time, 1);
    if (layout.cellType === 'animal') {
      drawCentrosome(ctx, cx + rx * 0.47, cy - ry * 0.18, 0.72, -0.2, 0.35);
      drawCentrosome(ctx, cx + rx * 0.55 + drift, cy - ry * 0.06, 0.72, 0.25, 0.35);
    }

    if (layout.labels) {
      drawCallout(ctx, cx - rx * 0.35, cy - nucleusRadius * 0.52, cx - rx - 44, cy - ry - 18, '核膜完整', COLORS.white, layout.width, labelOpacity);
      drawCallout(ctx, cx - rx * 0.02, cy + 4, cx + rx * 0.49, cy - ry * 0.82, '染色质', COLORS.yellow, layout.width, labelOpacity);
      drawCallout(
        ctx,
        layout.cellType === 'animal' ? cx + rx * 0.53 : cx + rx * 0.72,
        layout.cellType === 'animal' ? cy - ry * 0.11 : cy,
        cx + rx * 0.48,
        cy + ry * 0.6,
        layout.cellType === 'animal' ? '倍增后的中心粒' : '无典型中心体',
        COLORS.white,
        layout.width,
        labelOpacity
      );
    }
  }

  function chromosomePositions(cx, cy, rx, ry) {
    return [
      [cx - rx * 0.24, cy - ry * 0.42, -0.48],
      [cx + rx * 0.19, cy - ry * 0.2, 0.55],
      [cx - rx * 0.2, cy + ry * 0.18, 0.4],
      [cx + rx * 0.23, cy + ry * 0.4, -0.56]
    ];
  }

  function drawProphase(ctx, layout, progress, time) {
    var cx = layout.cx;
    var cy = layout.cy;
    var rx = layout.rx;
    var ry = layout.ry;
    var t = ease(progress);
    var nucleusRadius = Math.min(rx, ry) * 0.47;
    var nucleusX = mix(cx - rx * 0.05, cx, t);
    var leftPoleX = mix(cx + rx * 0.47, cx - rx * 0.8, t);
    var rightPoleX = mix(cx + rx * 0.55, cx + rx * 0.8, t);
    var labelOpacity = phaseLabelOpacity(progress, false);

    drawNucleus(ctx, nucleusX, cy, nucleusRadius, 1 - t, t);
    drawChromatin(ctx, nucleusX, cy, nucleusRadius * 0.83, time, 1 - t);
    drawPoleStructure(ctx, layout, leftPoleX, cy, 0.72, -0.2, t * 0.9);
    drawPoleStructure(ctx, layout, rightPoleX, cy, 0.72, 0.2, t * 0.9);

    var points = chromosomePositions(cx, cy, rx, ry);
    points.forEach(function (point, index) {
      var scale = mix(0.42, 0.8, t);
      drawChromosome(ctx, point[0], point[1], scale, point[2], t);
      drawFiber(ctx, leftPoleX, cy, point[0], point[1], (index - 1.5) * 3, t * 0.72);
      drawFiber(ctx, rightPoleX, cy, point[0], point[1], (1.5 - index) * 3, t * 0.72);
    });

    if (layout.labels) {
      drawCallout(ctx, cx + rx * 0.06, cy - ry * 0.46, cx - 54, cy - ry - 48, '染色体凝缩', COLORS.yellow, layout.width, labelOpacity);
      drawCallout(ctx, cx - nucleusRadius * 0.58, cy + nucleusRadius * 0.46, cx - rx - 48, cy + ry * 0.64, '核膜逐渐解体', COLORS.white, layout.width, labelOpacity);
    }
  }

  function drawMetaphase(ctx, layout, progress) {
    var cx = layout.cx;
    var cy = layout.cy;
    var rx = layout.rx;
    var ry = layout.ry;
    var t = ease(progress);
    var leftPoleX = cx - rx * 0.8;
    var rightPoleX = cx + rx * 0.8;
    var points = chromosomePositions(cx, cy, rx, ry);
    var labelOpacity = phaseLabelOpacity(progress, false);

    drawPoleStructure(ctx, layout, leftPoleX, cy, 0.76, -0.3, 1);
    drawPoleStructure(ctx, layout, rightPoleX, cy, 0.76, 0.3, 1);
    drawEquator(ctx, cx, cy, ry * 1.52, t * 0.75);

    points.forEach(function (point, index) {
      var targetY = cy + (index - 1.5) * ry * 0.32;
      var x = mix(point[0], cx, t);
      var y = mix(point[1], targetY, t);
      var rotation = mix(point[2], index % 2 ? 0.08 : -0.08, t);
      drawFiber(ctx, leftPoleX, cy, x, y, (index - 1.5) * 5, 0.72);
      drawFiber(ctx, rightPoleX, cy, x, y, (1.5 - index) * 5, 0.72);
      drawChromosome(ctx, x, y, 0.8, rotation, 1);
    });

    if (layout.labels) {
      drawCallout(ctx, cx, cy - ry * 0.68, cx - 67, cy - ry - 50, '赤道板', COLORS.yellow, layout.width, labelOpacity);
      drawCallout(ctx, cx - rx * 0.36, cy + ry * 0.26, cx - rx - 54, cy + ry * 0.66, '纺锤丝牵引', COLORS.white, layout.width, labelOpacity);
    }
  }

  function drawAnaphase(ctx, layout, progress) {
    var cx = layout.cx;
    var cy = layout.cy;
    var rx = layout.rx;
    var ry = layout.ry;
    var t = ease(progress);
    var leftPoleX = cx - rx * 0.8;
    var rightPoleX = cx + rx * 0.8;
    var labelOpacity = phaseLabelOpacity(progress, false);

    drawPoleStructure(ctx, layout, leftPoleX, cy, 0.76, -0.3, 1);
    drawPoleStructure(ctx, layout, rightPoleX, cy, 0.76, 0.3, 1);
    drawEquator(ctx, cx, cy, ry * 1.48, 0.45 * (1 - t));

    for (var index = 0; index < CHROMOSOME_COUNT; index += 1) {
      var y = cy + (index - 1.5) * ry * 0.31;
      var variation = Math.sin(index * 2.1) * ry * 0.035 * t;
      var leftX = cx - mix(0, rx * 0.61, t) - Math.abs(index - 1.5) * 2 * t;
      var rightX = cx + mix(0, rx * 0.61, t) + Math.abs(index - 1.5) * 2 * t;
      drawFiber(ctx, leftPoleX, cy, leftX, y + variation, (index - 1.5) * 4, 0.8);
      drawFiber(ctx, rightPoleX, cy, rightX, y - variation, (1.5 - index) * 4, 0.8);
      drawChromatid(ctx, leftX, y + variation, 0.72, -1, 1);
      drawChromatid(ctx, rightX, y - variation, 0.72, 1, 1);
    }

    if (layout.labels) {
      drawCallout(ctx, cx - rx * 0.48, cy - ry * 0.4, cx - rx - 50, cy - ry - 38, '移向细胞两极', COLORS.yellow, layout.width, labelOpacity);
      drawCallout(ctx, cx + rx * 0.42, cy + ry * 0.1, cx + rx * 0.47, cy + ry * 0.61, '着丝粒先行', COLORS.white, layout.width, labelOpacity);
    }
  }

  function drawTelophase(ctx, layout, progress, time) {
    var cx = layout.cx;
    var cy = layout.cy;
    var rx = layout.rx;
    var ry = layout.ry;
    var t = ease(progress);
    var childX = mix(rx * 0.61, rx * 0.53, t);
    var nucleusRadius = mix(ry * 0.25, ry * 0.41, t);
    var spindleOpacity = 1 - t;
    var leftPoleX = cx - rx * 0.8;
    var rightPoleX = cx + rx * 0.8;
    var labelOpacity = phaseLabelOpacity(progress, true);

    drawPoleStructure(ctx, layout, leftPoleX, cy, 0.7, -0.25, spindleOpacity);
    drawPoleStructure(ctx, layout, rightPoleX, cy, 0.7, 0.25, spindleOpacity);

    for (var index = 0; index < CHROMOSOME_COUNT; index += 1) {
      var y = cy + (index - 1.5) * ry * 0.31;
      var variation = Math.sin(index * 2.1) * ry * 0.035 * (1 - t);
      var outerOffset = Math.abs(index - 1.5) * 2 * (1 - t);
      var leftX = cx - childX - outerOffset;
      var rightX = cx + childX + outerOffset;
      drawFiber(ctx, leftPoleX, cy, leftX, y + variation, (index - 1.5) * 4, spindleOpacity * 0.8);
      drawFiber(ctx, rightPoleX, cy, rightX, y - variation, (1.5 - index) * 4, spindleOpacity * 0.8);
      drawChromatid(ctx, leftX, y + variation, 0.72, -1, 1 - t);
      drawChromatid(ctx, rightX, y - variation, 0.72, 1, 1 - t);
    }

    drawNucleus(ctx, cx - childX, cy, nucleusRadius, t, 0);
    drawNucleus(ctx, cx + childX, cy, nucleusRadius, t, 0);
    drawChromatin(ctx, cx - childX, cy, nucleusRadius * 0.78, time, t);
    drawChromatin(ctx, cx + childX, cy, nucleusRadius * 0.78, time + 350, t);

    if (layout.cellType === 'plant') {
      drawCellPlate(ctx, cx, cy, ry, t);
    } else {
      ctx.save();
      ctx.globalAlpha = t;
      ctx.strokeStyle = COLORS.coral;
      ctx.lineWidth = 4;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry * 0.26);
      ctx.lineTo(cx, cy + ry * 0.26);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (layout.labels) {
      drawCallout(ctx, cx - childX, cy - nucleusRadius * 0.54, cx - rx - 44, cy - ry - 28, '子细胞核重建', COLORS.yellow, layout.width, labelOpacity);
      drawCallout(
        ctx,
        cx,
        cy + ry * 0.22,
        cx + rx * 0.42,
        cy + ry * 0.65,
        layout.cellType === 'plant' ? '细胞板向外扩展' : '分裂沟加深',
        COLORS.white,
        layout.width,
        labelOpacity
      );
    }
  }

  function drawStageCaption(ctx, width, height, phase) {
    var text = PHASES[phase].number + '  ' + PHASES[phase].title;
    ctx.save();
    ctx.font = '900 13px "Microsoft YaHei", sans-serif';
    var labelWidth = ctx.measureText(text).width + 26;
    var x = width / 2 - labelWidth / 2;
    var y = height - 52;
    ctx.fillStyle = COLORS.white;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x, y, labelWidth, 34, 17);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, y + 17);
    ctx.restore();
  }

  function renderFrame(canvas, state) {
    var size = resizeCanvas(canvas);
    var ctx = size.ctx;
    var width = size.width;
    var height = size.height;
    var compact = width < 560;
    var cx = width / 2;
    var cy = height / 2 - (compact ? 2 : 4);
    var rx = Math.min(width * (compact ? 0.39 : 0.32), 250);
    var ry = Math.min(height * (compact ? 0.29 : 0.31), 178);
    var pinch = state.cellType === 'animal' && state.phase === 4 ? ease(state.progress) : 0;

    ctx.clearRect(0, 0, width, height);
    if (state.cellType === 'plant') {
      drawPlantCellBody(ctx, cx, cy, rx, ry);
    } else {
      drawCellBody(ctx, cx, cy, rx, ry, pinch);
    }

    var layout = {
      cx: cx,
      cy: cy,
      rx: rx,
      ry: ry,
      width: width,
      height: height,
      labels: !compact,
      cellType: state.cellType
    };

    drawTeachingFocus(ctx, layout, state.phase, state.progress, state.visualTime);
    if (state.phase === 0) drawInterphase(ctx, layout, state.progress, state.visualTime);
    if (state.phase === 1) drawProphase(ctx, layout, state.progress, state.visualTime);
    if (state.phase === 2) drawMetaphase(ctx, layout, state.progress);
    if (state.phase === 3) drawAnaphase(ctx, layout, state.progress);
    if (state.phase === 4) drawTelophase(ctx, layout, state.progress, state.visualTime);

    drawMagnifier(ctx, layout, state.phase, state.progress, state.visualTime);
    drawStageCaption(ctx, width, height, state.phase);
  }

  function init(target) {
    if (!target) throw new Error('需要提供有丝分裂动画的挂载节点。');
    if (typeof target.__destroyMitosis === 'function') target.__destroyMitosis();
    addStyles();

    var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var requestedLevel = '';
    try {
      requestedLevel = new URLSearchParams(window.location.search).get('level') || window.localStorage.getItem('bioquest-animation-level') || '';
    } catch (ignore) {}
    var state = {
      phase: 0,
      progress: 0.18,
      playing: !prefersReducedMotion,
      speed: 1,
      visualTime: 0,
      lastFrame: 0,
      raf: 0,
      lastPanelPhase: -1,
      cellType: 'animal',
      level: requestedLevel === 'advanced' ? 'advanced' : 'basic',
      completed: false
    };

    target.innerHTML = [
      '<section class="mx-route" aria-label="动物与植物细胞有丝分裂交互动画">',
        '<header class="mx-header">',
          '<div>',
            '<p class="mx-kicker">BIOQUEST · 动态图解</p>',
            '<h1 class="mx-title">细胞如何完成一次 <strong><span>有丝分裂</span></strong>？</h1>',
            '<p class="mx-subtitle">以 2n＝4 为例，观察分裂间期与有丝分裂四个时期的连续变化。</p>',
          '</div>',
          '<div class="mx-side-controls">',
            '<div class="mx-level-picker">',
              '<div class="mx-level-label"><span>知识层级</span><small id="mx-level-caption">课标核心概念</small></div>',
              '<div class="mx-level-switch" role="group" aria-label="知识层级">',
                '<button class="mx-level-option" type="button" data-mx-level="basic" aria-pressed="true">基础 · 高中</button>',
                '<button class="mx-level-option" type="button" data-mx-level="advanced" aria-pressed="false">提升 · 竞赛</button>',
              '</div>',
            '</div>',
            '<div class="mx-cell-picker">',
              '<span class="mx-cell-picker-label">观察对象</span>',
              '<div class="mx-cell-switch" role="group" aria-label="选择细胞类型">',
                '<button class="mx-cell-option is-active" type="button" data-cell-type="animal" aria-pressed="true">动物细胞</button>',
                '<button class="mx-cell-option" type="button" data-cell-type="plant" aria-pressed="false">植物细胞</button>',
              '</div>',
            '</div>',
          '</div>',
        '</header>',
        '<div class="mx-phase-groups" aria-hidden="true"><span class="mx-phase-group">分裂间期 · 准备阶段</span><span class="mx-phase-group mx-phase-group--mitosis">分裂期（M 期）· 有丝分裂四期</span></div>',
        '<nav class="mx-phase-strip" id="mx-phase-strip" aria-label="分裂间期与有丝分裂阶段"></nav>',
        '<div class="mx-main">',
          '<div class="mx-stage">',
            '<canvas class="mx-canvas" id="mx-canvas" role="img" aria-label="有丝分裂动态示意图"></canvas>',
            '<div class="mx-live is-playing" id="mx-live"><span class="mx-live-dot"></span><span id="mx-live-text">正在播放</span></div>',
          '</div>',
          '<aside class="mx-panel" aria-live="polite">',
            '<div class="mx-note-head">',
              '<div><p class="mx-note-label">当前阶段<span class="mx-level-badge" id="mx-level-badge">基础 · 高中</span></p><h2 class="mx-note-title" id="mx-note-title"></h2></div>',
              '<div class="mx-note-index"><span id="mx-note-index">G₂</span><small id="mx-note-total"> · 准备阶段</small></div>',
            '</div>',
            '<div class="mx-action" id="mx-action"></div>',
            '<div class="mx-counts" aria-label="染色体和 DNA 含量">',
              '<div class="mx-count"><span>计数范围</span><strong id="mx-count-context"></strong></div>',
              '<div class="mx-count"><span>染色体数</span><strong id="mx-chromosome-count"></strong></div>',
              '<div class="mx-count"><span>DNA 含量</span><strong id="mx-dna-content"></strong></div>',
            '</div>',
            '<button class="mx-detail-toggle" id="mx-detail-toggle" type="button" aria-controls="mx-detail-body" aria-expanded="false">展开详细讲解与考点 ↓</button>',
            '<div class="mx-detail-body" id="mx-detail-body">',
              '<p class="mx-knowledge-label">过程解释</p>',
              '<p class="mx-explain" id="mx-explain"></p>',
              '<div class="mx-species-note" id="mx-species-note"></div>',
              '<div class="mx-advanced-note" id="mx-advanced-note" hidden></div>',
              '<p class="mx-knowledge-label">观察与考点</p>',
              '<ul class="mx-observe" id="mx-observe"></ul>',
              '<div class="mx-exam" id="mx-exam"></div>',
            '</div>',
            '<div class="mx-controls">',
              '<div class="mx-actions">',
                '<button class="mx-button" id="mx-prev" type="button" aria-label="上一个阶段">← 上一步</button>',
                '<button class="mx-button mx-button--main" id="mx-play" type="button">暂停观察</button>',
                '<button class="mx-button" id="mx-next" type="button" aria-label="下一个阶段">下一步 →</button>',
              '</div>',
              '<div class="mx-time-head"><span>本阶段开始</span><span id="mx-time-value">18%</span><span>阶段完成</span></div>',
              '<input class="mx-range" id="mx-range" type="range" min="0" max="5000" value="180" aria-label="细胞周期与有丝分裂时间轴">',
              '<div class="mx-speed-row"><label for="mx-speed">播放速度</label><select class="mx-speed" id="mx-speed"><option value="0.5">0.5× 慢速观察</option><option value="1" selected>1× 标准速度</option><option value="1.5">1.5× 快速回放</option></select></div>',
            '</div>',
          '</aside>',
        '</div>',
        '<footer class="mx-footer">',
          '<span id="mx-model-note">示意模型：动物细胞（2n＝4；末期形成分裂沟）</span>',
          '<span class="mx-legend"><span><i class="mx-swatch" style="background:#e46e9b"></i>染色体</span><span><i class="mx-swatch" style="background:#7090c2"></i>纺锤丝</span><span><i class="mx-swatch" style="background:#e6b95a"></i>着丝粒</span></span>',
        '</footer>',
      '</section>'
    ].join('');

    var canvas = target.querySelector('#mx-canvas');
    var phaseStrip = target.querySelector('#mx-phase-strip');
    var title = target.querySelector('#mx-note-title');
    var index = target.querySelector('#mx-note-index');
    var noteTotal = target.querySelector('#mx-note-total');
    var action = target.querySelector('#mx-action');
    var countContext = target.querySelector('#mx-count-context');
    var chromosomeCount = target.querySelector('#mx-chromosome-count');
    var dnaContent = target.querySelector('#mx-dna-content');
    var explain = target.querySelector('#mx-explain');
    var speciesNote = target.querySelector('#mx-species-note');
    var observe = target.querySelector('#mx-observe');
    var exam = target.querySelector('#mx-exam');
    var modelNote = target.querySelector('#mx-model-note');
    var playButton = target.querySelector('#mx-play');
    var live = target.querySelector('#mx-live');
    var liveText = target.querySelector('#mx-live-text');
    var range = target.querySelector('#mx-range');
    var timeValue = target.querySelector('#mx-time-value');
    var speed = target.querySelector('#mx-speed');
    var detailToggle = target.querySelector('#mx-detail-toggle');
    var detailBody = target.querySelector('#mx-detail-body');
    var advancedNote = target.querySelector('#mx-advanced-note');
    var levelBadge = target.querySelector('#mx-level-badge');
    var levelCaption = target.querySelector('#mx-level-caption');

    phaseStrip.innerHTML = PHASES.map(function (phase, phaseIndex) {
      return '<button class="mx-phase" type="button" data-phase="' + phaseIndex + '" aria-pressed="false"><span class="mx-phase-number">' + phase.number + '</span><span>' + phase.title + '</span></button>';
    }).join('');
    var phaseButtons = Array.prototype.slice.call(phaseStrip.querySelectorAll('.mx-phase'));
    var cellOptions = Array.prototype.slice.call(target.querySelectorAll('.mx-cell-option'));
    var levelOptions = Array.prototype.slice.call(target.querySelectorAll('.mx-level-option'));
    var detailOpen = !(window.matchMedia && window.matchMedia('(max-width:600px)').matches);
    function updateDetails() {
      detailBody.classList.toggle('is-open', detailOpen);
      detailToggle.setAttribute('aria-expanded', detailOpen ? 'true' : 'false');
      detailToggle.textContent = detailOpen ? '收起详细讲解 ↑' : '展开详细讲解与考点 ↓';
    }
    detailToggle.addEventListener('click', function () { detailOpen = !detailOpen; updateDetails(); });
    updateDetails();

    function updatePlayingState() {
      playButton.textContent = state.completed && !state.playing
        ? '重新播放'
        : (state.playing ? '暂停观察' : '继续播放');
      live.classList.toggle('is-playing', state.playing);
      liveText.textContent = state.completed && !state.playing
        ? '过程完成'
        : (state.playing ? '正在播放' : '已暂停');
    }

    function updatePanel(force) {
      var panelKey = state.phase + ':' + state.cellType + ':' + state.level;
      if (!force && state.lastPanelPhase === panelKey) return;
      state.lastPanelPhase = panelKey;
      var current = PHASES[state.phase];
      var isAnimal = state.cellType === 'animal';
      title.textContent = current.title;
      index.textContent = current.number;
      noteTotal.textContent = state.phase === 0 ? ' · 准备阶段' : ' / 04';
      action.textContent = current.action;
      countContext.textContent = current.countContext;
      chromosomeCount.textContent = current.chromosomeCount;
      dnaContent.textContent = current.dnaContent;
      explain.innerHTML = current.text;
      speciesNote.innerHTML = '<strong>' + (isAnimal ? '动物细胞特征' : '高等植物细胞特征') + '</strong>' + (isAnimal ? current.animalNote : current.plantNote);
      observe.innerHTML = current.observations.map(function (item) {
        return '<li>' + item + '</li>';
      }).join('');
      exam.innerHTML = '<strong>重点提醒</strong>' + current.exam;
      var advanced = state.level === 'advanced';
      levelBadge.textContent = advanced ? '提升 · 竞赛' : '基础 · 高中';
      levelCaption.textContent = advanced ? '机制、调控与拓展' : '课标核心概念';
      advancedNote.hidden = !advanced;
      advancedNote.innerHTML = advanced ? '<strong>竞赛延伸 · 机制与调控</strong>' + ADVANCED_NOTES[state.phase] : '';
      modelNote.textContent = isAnimal
        ? '示意模型：动物细胞（2n＝4；末期形成分裂沟）'
        : '示意模型：高等植物细胞（2n＝4；末期形成细胞板）';
      canvas.setAttribute('aria-label', (isAnimal ? '动物细胞' : '高等植物细胞') + current.title + '：' + current.action);

      phaseButtons.forEach(function (button, phaseIndex) {
        var active = phaseIndex === state.phase;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (window.matchMedia && window.matchMedia('(max-width:600px)').matches) {
        var activeButton = phaseButtons[state.phase];
        var targetLeft = activeButton.offsetLeft - (phaseStrip.clientWidth - activeButton.clientWidth) / 2;
        phaseStrip.scrollTo({ left: Math.max(0, targetLeft), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }

      cellOptions.forEach(function (button) {
        var active = button.getAttribute('data-cell-type') === state.cellType;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      levelOptions.forEach(function (button) {
        var active = button.getAttribute('data-mx-level') === state.level;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function updateTimeline() {
      range.value = Math.round((state.phase + state.progress) * 1000);
      timeValue.textContent = Math.round(state.progress * 100) + '%';
    }

    function pauseAt(phaseIndex, progress) {
      state.phase = clamp(phaseIndex, 0, PHASES.length - 1);
      state.progress = progress === undefined ? 0.72 : clamp(progress, 0, 1);
      state.playing = false;
      state.completed = state.phase === PHASES.length - 1 && state.progress >= 1;
      state.lastPanelPhase = -1;
      updatePanel(true);
      updatePlayingState();
      updateTimeline();
      renderFrame(canvas, state);
    }

    phaseButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        pauseAt(Number(button.getAttribute('data-phase')), 0.72);
      });
    });

    cellOptions.forEach(function (button) {
      button.addEventListener('click', function () {
        state.cellType = button.getAttribute('data-cell-type');
        state.lastPanelPhase = -1;
        updatePanel(true);
        renderFrame(canvas, state);
      });
    });

    levelOptions.forEach(function (button) {
      button.addEventListener('click', function () {
        state.level = button.getAttribute('data-mx-level') === 'advanced' ? 'advanced' : 'basic';
        try { window.localStorage.setItem('bioquest-animation-level', state.level); } catch (ignore) {}
        state.lastPanelPhase = -1;
        updatePanel(true);
      });
    });

    playButton.addEventListener('click', function () {
      if (state.completed && !state.playing) {
        state.phase = 0;
        state.progress = 0;
        state.visualTime = 0;
        state.completed = false;
        state.lastPanelPhase = -1;
        updatePanel(true);
      }
      state.playing = !state.playing;
      state.lastFrame = 0;
      updatePlayingState();
    });

    target.querySelector('#mx-prev').addEventListener('click', function () {
      pauseAt(state.phase - 1, 0.72);
    });

    target.querySelector('#mx-next').addEventListener('click', function () {
      pauseAt(state.phase + 1, 0.72);
    });

    speed.addEventListener('change', function () {
      state.speed = Number(speed.value);
    });

    range.addEventListener('input', function () {
      var globalProgress = Number(range.value) / 1000;
      var phaseIndex = Math.min(PHASES.length - 1, Math.floor(globalProgress));
      var localProgress = phaseIndex === PHASES.length - 1
        ? clamp(globalProgress - phaseIndex, 0, 1)
        : globalProgress - phaseIndex;
      pauseAt(phaseIndex, localProgress);
    });

    function frame(now) {
      if (!state.lastFrame) state.lastFrame = now;
      var delta = Math.min(now - state.lastFrame, 64);
      state.lastFrame = now;

      if (state.playing) {
        state.visualTime += delta * state.speed;
        state.progress += delta / (4300 / state.speed);
        if (state.progress >= 1) {
          if (state.phase === PHASES.length - 1) {
            state.progress = 1;
            state.playing = false;
            state.completed = true;
            updatePlayingState();
          } else {
            state.progress = 0;
            state.phase += 1;
            state.lastPanelPhase = -1;
          }
        }
      }

      updatePanel(false);
      updateTimeline();
      renderFrame(canvas, state);
      state.raf = window.requestAnimationFrame(frame);
    }

    var resizeObserver = typeof ResizeObserver === 'function'
      ? new ResizeObserver(function () { renderFrame(canvas, state); })
      : null;
    if (resizeObserver) resizeObserver.observe(canvas);

    target.__destroyMitosis = function () {
      window.cancelAnimationFrame(state.raf);
      if (resizeObserver) resizeObserver.disconnect();
    };

    updatePanel(true);
    updatePlayingState();
    updateTimeline();
    renderFrame(canvas, state);
    state.raf = window.requestAnimationFrame(frame);
  }

  window.initMitosisVisualizer = init;
})();
