/**
 * 每日亿题 — 深海刷题独立页面
 * 核心功能：无限题流、连击系统、多模式、深度隐喻
 */
(function() {
  'use strict';

  // ========== 题库 ==========
  // 精选生物竞赛题（50题），覆盖多个学科
  var QUESTION_POOL = [
      {
        question: '在翻译过程中，mRNA上的密码子与tRNA上的什么结构互补配对？',
        options: ['启动子', '反密码子', '外显子', '增强子'],
        answer: 1,
        explanation: 'tRNA的反密码子环上有三个碱基组成的反密码子，与mRNA上的密码子互补配对，确保正确的氨基酸被添加到肽链上。',
        subject: '分子生物学',
        difficulty: 1
      },
      {
        question: '下列关于主动运输的叙述，正确的是：',
        options: [
          '主动运输不需要载体蛋白',
          '主动运输顺浓度梯度进行',
          'Na⁺-K⁺泵是主动运输的典型例子',
          '主动运输不消耗能量'
        ],
        answer: 2,
        explanation: 'Na⁺-K⁺泵每消耗1分子ATP，泵出3个Na⁺并泵入2个K⁺，是典型的主动运输。主动运输需要载体蛋白、消耗能量、逆浓度梯度进行。',
        subject: '细胞生物学',
        difficulty: 2
      },
      {
        question: '在生态系统中，下列哪种生物属于分解者？',
        options: ['绿色植物', '兔子', '蘑菇', '老鹰'],
        answer: 2,
        explanation: '蘑菇（真菌）是典型的分解者，能将动植物残体中的有机物分解为无机物归还环境。绿色植物是生产者，兔子和老鹰是消费者。',
        subject: '生态学',
        difficulty: 1
      },
      {
        question: '下列哪种物质不是转录过程所需的？',
        options: ['DNA模板', 'RNA聚合酶', 'NTP', 'DNA连接酶'],
        answer: 3,
        explanation: '转录需要DNA模板、RNA聚合酶和NTP（核糖核苷三磷酸）。DNA连接酶参与DNA复制中的冈崎片段连接，与转录无关。',
        subject: '分子生物学',
        difficulty: 2
      },
      {
        question: '下列关于种群特征的叙述，错误的是：',
        options: [
          '种群密度是种群最基本的数量特征',
          '出生率和死亡率直接影响种群密度',
          '年龄组成可以预测种群数量变化趋势',
          '性别比例对种群密度没有影响'
        ],
        answer: 3,
        explanation: '性别比例通过影响出生率间接影响种群密度。例如，性别比例失调会导致出生率下降，进而影响种群密度。',
        subject: '生态学',
        difficulty: 2
      },
      {
        question: '细胞膜的基本骨架是：',
        options: ['蛋白质', '糖类', '磷脂双分子层', '胆固醇'],
        answer: 2,
        explanation: '磷脂双分子层是细胞膜的基本骨架，蛋白质镶嵌或贯穿其中，糖类与蛋白质或脂质结合形成糖蛋白或糖脂。',
        subject: '细胞生物学',
        difficulty: 1
      },
      {
        question: '下列关于基因突变的叙述，正确的是：',
        options: [
          '基因突变一定能引起性状改变',
          '基因突变是定向的',
          '基因突变是生物变异的根本来源',
          '基因突变只发生在体细胞中'
        ],
        answer: 2,
        explanation: '基因突变是生物变异的根本来源，为进化提供原材料。基因突变不一定引起性状改变（如密码子简并性），是不定向的，可发生在生殖细胞和体细胞中。',
        subject: '遗传学',
        difficulty: 2
      },
      {
        question: '在光合作用的光反应阶段，水光解的产物是：',
        options: ['CO₂和H₂O', 'O₂和[H]', '葡萄糖和O₂', 'ATP和CO₂'],
        answer: 1,
        explanation: '光反应中水光解产生O₂和[H]（NADPH），同时通过光合磷酸化产生ATP。O₂释放到大气中，[H]和ATP用于暗反应。',
        subject: '植物生理学',
        difficulty: 1
      },
      {
        question: '下列关于人体内环境的叙述，正确的是：',
        options: [
          '血浆是血细胞的内环境',
          '组织液不参与物质交换',
          '淋巴不属于内环境',
          '内环境就是细胞内液'
        ],
        answer: 0,
        explanation: '血浆是血细胞的内环境，组织液是组织细胞的内环境。内环境包括血浆、组织液和淋巴，是细胞外液。',
        subject: '动物生理学',
        difficulty: 1
      },
      {
        question: '某DNA片段含100个碱基对，其中A有40个，该DNA复制3次需要多少个游离的胞嘧啶脱氧核苷酸？',
        options: ['140', '210', '420', '490'],
        answer: 2,
        explanation: 'A=40，则T=40，G=C=60。复制3次产生2³=8个DNA分子，减去原有的1个模板，净增7个。每个DNA需要60个C，共需7×60=420个。',
        subject: '分子生物学',
        difficulty: 3
      },
      {
        question: '下列关于反射弧的叙述，错误的是：',
        options: [
          '反射弧是完成反射的结构基础',
          '反射弧中兴奋的传导是单向的',
          '膝跳反射需要大脑皮层参与',
          '反射弧由五个部分组成'
        ],
        answer: 2,
        explanation: '膝跳反射是非条件反射，中枢在脊髓，不需要大脑皮层参与。反射弧由感受器→传入神经→神经中枢→传出神经→效应器组成。',
        subject: '动物生理学',
        difficulty: 2
      },
      {
        question: '下列哪种生物工程技术需要用到逆转录酶？',
        options: ['PCR', 'cDNA文库构建', '基因敲除', '蛋白质电泳'],
        answer: 1,
        explanation: 'cDNA文库构建需要逆转录酶将mRNA逆转录为cDNA。PCR需要DNA聚合酶，基因敲除常用CRISPR-Cas9，蛋白质电泳不需要酶。',
        subject: '分子生物学',
        difficulty: 2
      },
      {
        question: '下列关于生态系统能量流动的叙述，正确的是：',
        options: [
          '能量可以循环利用',
          '能量流动是单向递减的',
          '生产者固定的能量全部流入下一营养级',
          '分解者不参与能量流动'
        ],
        answer: 1,
        explanation: '能量流动是单向的、逐级递减的，传递效率约10%-20%。能量不能循环利用（不同于物质循环）。分解者将有机物中的能量释放到环境中。',
        subject: '生态学',
        difficulty: 2
      },
      {
        question: '下列哪种细胞器含有自己的DNA？',
        options: ['高尔基体', '内质网', '溶酶体', '叶绿体'],
        answer: 3,
        explanation: '叶绿体和线粒体是半自主性细胞器，含有自己的DNA和核糖体，能独立合成部分蛋白质。高尔基体、内质网和溶酶体不含DNA。',
        subject: '细胞生物学',
        difficulty: 1
      },
      {
        question: '下列关于基因工程的叙述，错误的是：',
        options: [
          '限制酶能识别特定的DNA序列',
          'DNA连接酶连接磷酸二酯键',
          '质粒是最常用的载体',
          '目的基因必须与受体DNA同源重组'
        ],
        answer: 3,
        explanation: '目的基因可通过载体（如质粒）导入受体细胞，不一定需要同源重组。基因枪法、农杆菌转化法等都是常用导入方法。',
        subject: '分子生物学',
        difficulty: 2
      },
      {
        question: '在减数分裂中，非同源染色体的自由组合发生在：',
        options: ['减数第一次分裂后期', '减数第二次分裂后期', '减数第一次分裂前期', '减数第二次分裂前期'],
        answer: 0,
        explanation: '减数第一次分裂后期，同源染色体分离的同时，非同源染色体自由组合，这是孟德尔自由组合定律的细胞学基础。',
        subject: '遗传学',
        difficulty: 2
      },
      {
        question: '下列关于血糖调节的叙述，正确的是：',
        options: [
          '胰岛素能促进糖原分解',
          '胰高血糖素能降低血糖',
          '胰岛素是唯一降低血糖的激素',
          '肾上腺素能降低血糖'
        ],
        answer: 2,
        explanation: '胰岛素是体内唯一降低血糖的激素，促进葡萄糖进入细胞和糖原合成。胰高血糖素和肾上腺素都升高血糖。',
        subject: '动物生理学',
        difficulty: 2
      },
      {
        question: '植物向光性的原因是：',
        options: [
          '向光侧生长素多，生长快',
          '背光侧生长素多，生长快',
          '向光侧细胞分裂快',
          '背光侧细胞分裂快'
        ],
        answer: 1,
        explanation: '单侧光照射下，生长素从向光侧横向运输到背光侧，背光侧生长素浓度高，细胞伸长快，导致植物向光弯曲。',
        subject: '植物生理学',
        difficulty: 1
      },
      {
        question: '下列关于免疫的叙述，错误的是：',
        options: [
          '吞噬细胞属于非特异性免疫',
          '抗体能与抗原特异性结合',
          'T细胞可直接杀死病原体',
          '记忆细胞能引发二次免疫应答'
        ],
        answer: 2,
        explanation: 'T细胞不能直接杀死病原体。效应T细胞（CD8⁺）通过释放穿孔素和颗粒酶使靶细胞裂解，而非直接杀死病原体。抗体与抗原结合后由吞噬细胞清除。',
        subject: '免疫学',
        difficulty: 3
      },
      {
        question: '在果蝇的红眼（W）和白眼（w）伴性遗传中，白眼雌蝇与红眼雄蝇杂交，F1的表现型为：',
        options: [
          '雌雄全为红眼',
          '雌雄全为白眼',
          '雌蝇红眼，雄蝇白眼',
          '雌蝇白眼，雄蝇红眼'
        ],
        answer: 2,
        explanation: '白眼雌蝇基因型为XʷXʷ，红眼雄蝇为XᵂY。F1：雌蝇为XᵂXʷ（红眼），雄蝇为XʷY（白眼）。这是经典的交叉遗传现象。',
        subject: '遗传学',
        difficulty: 3
      }
    ];

  // ========== 状态管理 ==========
  var state = {
    mode: 'free',        // 'free' | 'timed' | 'rapid'
    currentIdx: 0,       // 当前题目索引
    answered: false,     // 当前题是否已答
    combo: 0,            // 当前连击
    bestCombo: 0,        // 最佳连击
    score: 0,            // 总分
    correct: 0,          // 正确数
    total: 0,            // 总答题数
    depth: 0,            // 深度（米）
    questionOrder: [],   // 题目顺序
    timerSeconds: 0,     // 计时器
    timerInterval: null, // 计时器句柄
    modeSeconds: 0       // 模式剩余时间
  };

  // 从 localStorage 恢复持久化数据
  function loadPersistedState() {
    try {
      var data = JSON.parse(localStorage.getItem('bioquest_billion_state') || '{}');
      if (data.bestCombo) state.bestCombo = data.bestCombo;
      if (data.depth) state.depth = data.depth;
      if (data.score) state.score = data.score;
      if (data.correct) state.correct = data.correct;
      if (data.total) state.total = data.total;
    } catch(e) {}
  }

  function savePersistedState() {
    try {
      localStorage.setItem('bioquest_billion_state', JSON.stringify({
        bestCombo: state.bestCombo,
        depth: state.depth,
        score: state.score,
        correct: state.correct,
        total: state.total
      }));
    } catch(e) {}
  }

  // ========== 题目工具 ==========
  function getShuffledOrder() {
    var order = [];
    for (var i = 0; i < QUESTION_POOL.length; i++) order.push(i);
    // Fisher-Yates shuffle
    for (var i = order.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
    }
    return order;
  }

  function getCurrentQuestion() {
    var idx = state.questionOrder[state.currentIdx % state.questionOrder.length];
    return QUESTION_POOL[idx];
  }

  function getComboMultiplier() {
    if (state.combo >= 100) return 3;
    if (state.combo >= 50) return 2;
    if (state.combo >= 10) return 1.5;
    return 1;
  }

  function getComboState() {
    if (state.combo >= 100) return 'combo-ultra';
    if (state.combo >= 50) return 'combo-fire';
    if (state.combo >= 10) return 'combo-active';
    return '';
  }

  function getComboEmoji() {
    if (state.combo >= 100) return '🐉';
    if (state.combo >= 50) return '🦈';
    if (state.combo >= 10) return '🐬';
    if (state.combo >= 3) return '🐠';
    return '💧';
  }

  function getDepthZone() {
    if (state.depth >= 1000) return { name: '深渊区', cls: 'zone-abyss', emoji: '🐋', max: 5000 };
    if (state.depth >= 300) return { name: '深海区', cls: 'zone-deep', emoji: '🦑', max: 1000 };
    if (state.depth >= 100) return { name: '珊瑚礁区', cls: 'zone-coral', emoji: '🐙', max: 300 };
    return { name: '浅水区', emoji: '🐠', max: 100 };
  }

  function getDiffLabel(d) {
    var labels = ['简单', '进阶', '挑战', '困难', '竞赛'];
    var css = ['easy', 'easy', 'medium', 'hard', 'expert'];
    return { label: labels[Math.min(d - 1, 4)] || '简单', css: css[Math.min(d - 1, 4)] || 'easy' };
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ========== 渲染 ==========
  var targetEl = null;

  function renderPage() {
    if (!targetEl) return;

    var q = getCurrentQuestion();
    var zone = getDepthZone();
    var optionLabels = ['A', 'B', 'C', 'D'];
    var diff = getDiffLabel(q.difficulty);
    var comboState = getComboState();
    var multiplier = getComboMultiplier();

    var depthPercent = Math.min(100, (state.depth / zone.max) * 100);

    var html = '';
    html += '<div class="db-page" id="dbPageRoot">';
    html += '<div class="db-content">';

    // 顶部栏
    html += '<div class="db-top-bar">';
    html += '<a href="#/" class="db-back-btn" onclick="event.preventDefault();window.location.hash=\'#/\';">';
    html += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
    html += '返回首页';
    html += '</a>';
    html += '<div class="db-title-area">';
    html += '<span class="db-logo">每日亿题</span>';
    html += '<span class="db-logo-sub">Billion Daily</span>';
    html += '</div>';
    html += '</div>';

    // 深度指示器
    html += '<div class="db-depth-bar">';
    html += '<span class="db-zone-badge ' + (zone.cls || '') + '">' + zone.emoji + ' ' + zone.name + '</span>';
    html += '<div class="db-depth-meter"><div class="db-depth-fill" style="width:' + depthPercent + '%"></div></div>';
    html += '<span class="db-depth-label"><span class="db-depth-value">' + state.depth + 'm</span> / ' + zone.max + 'm</span>';
    html += '</div>';

    // 模式切换
    html += '<div class="db-mode-bar">';
    html += '<button class="db-mode-btn' + (state.mode === 'free' ? ' active' : '') + '" data-mode="free"><span class="db-mode-icon">🌊</span> 自由刷题</button>';
    html += '<button class="db-mode-btn' + (state.mode === 'timed' ? ' active' : '') + '" data-mode="timed"><span class="db-mode-icon">⏱️</span> 3分钟挑战</button>';
    html += '<button class="db-mode-btn' + (state.mode === 'rapid' ? ' active' : '') + '" data-mode="rapid"><span class="db-mode-icon">⚡</span> 极速快答</button>';
    html += '</div>';

    // 计时器（挑战模式）
    if (state.mode === 'timed' || state.mode === 'rapid') {
      var mins = Math.floor(state.modeSeconds / 60);
      var secs = state.modeSeconds % 60;
      var timeStr = mins + ':' + (secs < 10 ? '0' : '') + secs;
      var urgent = state.modeSeconds <= 30;
      html += '<div style="display:flex;justify-content:center;padding:4px 0 12px;">';
      html += '<div class="db-timer' + (urgent ? ' urgent' : '') + '">';
      html += '<span class="db-timer-icon">⏱️</span>';
      html += '<span class="db-timer-value" id="dbTimerValue">' + timeStr + '</span>';
      html += '</div>';
      html += '</div>';
    }

    // 连击 & 得分
    html += '<div class="db-combo-bar">';
    html += '<div class="db-combo-display ' + comboState + '">';
    html += '<span class="db-combo-icon">' + getComboEmoji() + '</span>';
    html += '<span class="db-combo-count" id="dbComboCount">' + state.combo + '</span>';
    html += '<span class="db-combo-multiplier">' + (multiplier > 1 ? '×' + multiplier : '') + '</span>';
    html += '</div>';
    html += '<div class="db-best-combo">最佳 <span class="db-best-combo-value">' + state.bestCombo + '</span></div>';
    html += '<div class="db-score-display">得分 <span class="db-score-value" id="dbScoreValue">' + state.score + '</span></div>';
    html += '</div>';

    // 题目卡片
    html += '<div class="db-card-area">';
    html += '<div class="db-card" id="dbCard">';
    html += '<div class="db-card-header">';
    html += '<span class="db-card-num">#' + (state.total + 1) + ' / ' + QUESTION_POOL.length + ' 题</span>';
    html += '<span class="db-card-subject">' + escapeHtml(q.subject) + '</span>';
    html += '<span class="db-card-diff ' + diff.css + '">' + diff.label + '</span>';
    html += '</div>';
    html += '<div class="db-question-text">' + escapeHtml(q.question) + '</div>';
    html += '<div class="db-options" id="dbOptions">';

    for (var i = 0; i < q.options.length; i++) {
      var optCls = 'db-option';
      if (state.answered) {
        if (i === q.answer) optCls += ' correct-choice';
        else if (i === state.lastSelected && i !== q.answer) optCls += ' wrong-choice';
        else if (i === q.answer) optCls += ' correct-choice';
      }
      html += '<div class="' + optCls + '" data-idx="' + i + '">';
      html += '<div class="db-option-marker">' + optionLabels[i] + '</div>';
      html += '<span class="db-option-text">' + escapeHtml(q.options[i]) + '</span>';
      html += '</div>';
    }

    html += '</div>'; // db-options

    // 答题结果
    if (state.answered) {
      var isCorrect = state.lastSelected === q.answer;
      html += '<div class="db-result-area">';
      html += '<div class="db-result-banner ' + (isCorrect ? 'success' : 'fail') + '">';
      html += isCorrect
        ? '✅ 正确！' + (multiplier > 1 ? ' 连击加成 ×' + multiplier : '')
        : '❌ 错误！正确答案是 <strong>' + optionLabels[q.answer] + '</strong>';
      html += '</div>';
      html += '<div class="db-explanation-box">';
      html += '<div class="db-explanation-title">📖 解析</div>';
      html += '<div class="db-explanation-text">' + escapeHtml(q.explanation) + '</div>';
      html += '</div>';
      html += '<button class="db-next-btn" id="dbNextBtn">';
      html += '再来亿题 →';
      html += '</button>';
      html += '</div>';
    }

    html += '</div>'; // db-card
    html += '</div>'; // db-card-area

    // 底部统计栏
    html += '<div class="db-stats-bar">';
    html += '<div class="db-stat-item"><span class="db-stat-value" id="dbStatTotal">' + state.total + '</span><span class="db-stat-label">总答题</span></div>';
    html += '<div class="db-stat-item"><span class="db-stat-value" id="dbStatCorrect">' + state.correct + '</span><span class="db-stat-label">正确</span></div>';
    html += '<div class="db-stat-item"><span class="db-stat-value" style="color:#00e0b0">' + (state.total > 0 ? Math.round(state.correct / state.total * 100) : 0) + '%</span><span class="db-stat-label">正确率</span></div>';
    html += '<div class="db-stat-item"><span class="db-stat-value" style="color:#ffc83c">' + state.bestCombo + '</span><span class="db-stat-label">最佳连击</span></div>';
    html += '<div class="db-stat-item"><span class="db-stat-value" style="color:#40b4dc">' + state.depth + 'm</span><span class="db-stat-label">深度</span></div>';
    html += '</div>';

    html += '</div>'; // db-content
    html += '</div>'; // db-page

    targetEl.innerHTML = html;

    // 绑定事件
    bindEvents();
  }

  function bindEvents() {
    // 模式切换
    var modeBtns = targetEl.querySelectorAll('.db-mode-btn');
    modeBtns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var newMode = this.dataset.mode;
        if (newMode === state.mode) return;
        state.mode = newMode;
        state.answered = false;
        state.combo = 0;
        state.questionOrder = getShuffledOrder();
        state.currentIdx = 0;
        clearTimer();

        if (state.mode === 'timed') {
          state.modeSeconds = 180; // 3分钟
          startTimer();
        } else if (state.mode === 'rapid') {
          state.modeSeconds = 60; // 1分钟
          startTimer();
        }

        renderPage();
      });
    });

    // 选项点击
    if (!state.answered) {
      var options = targetEl.querySelectorAll('.db-option');
      options.forEach(function(opt) {
        opt.addEventListener('click', function() {
          handleAnswer(parseInt(this.dataset.idx, 10));
        });
      });
    }

    // 下一题
    var nextBtn = targetEl.querySelector('#dbNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', function() {
        nextQuestion();
      });
    }

    // 键盘快捷键
    document.addEventListener('keydown', handleKeyDown);
  }

  function handleKeyDown(e) {
    // 只在每日亿题页面生效
    if (!targetEl || !targetEl.querySelector('#dbPageRoot')) return;

    if (!state.answered) {
      var keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 };
      var idx = keyMap[e.key.toLowerCase()];
      if (idx !== undefined) {
        e.preventDefault();
        handleAnswer(idx);
      }
    } else {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        nextQuestion();
      }
    }
  }

  function handleAnswer(selectedIdx) {
    if (state.answered) return;

    var q = getCurrentQuestion();
    var isCorrect = selectedIdx === q.answer;

    state.answered = true;
    state.lastSelected = selectedIdx;
    state.total++;

    if (isCorrect) {
      state.combo++;
      state.correct++;
      var multiplier = getComboMultiplier();
      state.score += Math.round(10 * multiplier);
      state.depth += multiplier;
      if (state.combo > state.bestCombo) {
        state.bestCombo = state.combo;
      }
    } else {
      state.combo = 0;
      state.depth = Math.max(0, state.depth - 1);
    }

    savePersistedState();

    // 触发成就
    if (typeof window.recordDailyCheckIn === 'function') {
      window.recordDailyCheckIn();
    }
    if (typeof window.checkAchievement === 'function') {
      window.checkAchievement('practice', 1);
    }

    // 重新渲染
    renderPage();

    // 卡片动画
    setTimeout(function() {
      var card = targetEl.querySelector('#dbCard');
      if (card) {
        if (isCorrect) {
          card.classList.add('correct-flash');
        } else {
          card.classList.add('wrong-shake');
        }
      }
    }, 50);

    // 在挑战模式中继续计时
    if ((state.mode === 'timed' || state.mode === 'rapid') && state.modeSeconds > 0) {
      // 计时继续
    }
  }

  function nextQuestion() {
    state.answered = false;
    state.currentIdx++;
    renderPage();
  }

  // ========== 计时器 ==========
  function clearTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function startTimer() {
    clearTimer();
    state.timerInterval = setInterval(function() {
      state.modeSeconds--;
      if (state.modeSeconds <= 0) {
        state.modeSeconds = 0;
        clearTimer();
        showChallengeEndModal();
        return;
      }
      // 更新计时器显示
      var timerEl = targetEl && targetEl.querySelector('#dbTimerValue');
      if (timerEl) {
        var mins = Math.floor(state.modeSeconds / 60);
        var secs = state.modeSeconds % 60;
        timerEl.textContent = mins + ':' + (secs < 10 ? '0' : '') + secs;
        // 更新紧急状态
        var timerContainer = timerEl.closest('.db-timer');
        if (timerContainer) {
          if (state.modeSeconds <= 30) {
            timerContainer.classList.add('urgent');
          } else {
            timerContainer.classList.remove('urgent');
          }
        }
      }
    }, 1000);
  }

  function showChallengeEndModal() {
    if (!targetEl) return;
    var overlay = document.createElement('div');
    overlay.className = 'db-overlay';
    overlay.innerHTML = '<div class="db-modal">' +
      '<div class="db-modal-title">' + (state.mode === 'timed' ? '⏱️ 3分钟挑战结束' : '⚡ 极速挑战结束') + '</div>' +
      '<div class="db-modal-subtitle">你在有限时间内完成了以下成绩</div>' +
      '<div class="db-modal-stats">' +
      '<div class="db-modal-stat"><div class="db-modal-stat-value">' + state.total + '</div><div class="db-modal-stat-label">答题数</div></div>' +
      '<div class="db-modal-stat"><div class="db-modal-stat-value" style="color:#00e0b0">' + state.correct + '</div><div class="db-modal-stat-label">正确</div></div>' +
      '<div class="db-modal-stat"><div class="db-modal-stat-value" style="color:#ffc83c">' + (state.total > 0 ? Math.round(state.correct / state.total * 100) : 0) + '%</div><div class="db-modal-stat-label">正确率</div></div>' +
      '</div>' +
      '<div class="db-modal-stats">' +
      '<div class="db-modal-stat"><div class="db-modal-stat-value" style="color:#ffc83c">' + state.bestCombo + '</div><div class="db-modal-stat-label">最佳连击</div></div>' +
      '<div class="db-modal-stat"><div class="db-modal-stat-value" style="color:#40b4dc">' + state.score + '</div><div class="db-modal-stat-label">得分</div></div>' +
      '<div class="db-modal-stat"><div class="db-modal-stat-value" style="color:#40b4dc">' + state.depth + 'm</div><div class="db-modal-stat-label">深度</div></div>' +
      '</div>' +
      '<button class="db-modal-btn primary" id="dbRetryBtn">再来一次</button>' +
      '<button class="db-modal-btn secondary" id="dbFreeBtn">切换到自由模式</button>' +
      '</div>';

    targetEl.appendChild(overlay);

    overlay.querySelector('#dbRetryBtn').addEventListener('click', function() {
      overlay.remove();
      resetChallenge();
    });

    overlay.querySelector('#dbFreeBtn').addEventListener('click', function() {
      overlay.remove();
      state.mode = 'free';
      state.answered = false;
      state.combo = 0;
      state.questionOrder = getShuffledOrder();
      state.currentIdx = 0;
      clearTimer();
      renderPage();
    });

    // 点击遮罩关闭
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) {
        overlay.remove();
        resetChallenge();
      }
    });
  }

  function resetChallenge() {
    state.answered = false;
    state.combo = 0;
    state.questionOrder = getShuffledOrder();
    state.currentIdx = 0;
    if (state.mode === 'timed') {
      state.modeSeconds = 180;
    } else if (state.mode === 'rapid') {
      state.modeSeconds = 60;
    }
    clearTimer();
    if (state.mode === 'timed' || state.mode === 'rapid') {
      startTimer();
    }
    renderPage();
  }

  // ========== 初始化与销毁 ==========
  function init(target) {
    targetEl = target;
    if (!targetEl) return;

    loadPersistedState();
    state.questionOrder = getShuffledOrder();
    state.currentIdx = 0;
    state.answered = false;
    state.combo = 0;
    state.mode = 'free';
    clearTimer();

    renderPage();
  }

  function destroy() {
    clearTimer();
    document.removeEventListener('keydown', handleKeyDown);
    targetEl = null;
  }

  // 暴露到全局
  window.initDailyBillion = function(target) {
    init(target);
  };

  // 如果页面已有 #daily-billion hash，尝试初始化
  if (document.readyState !== 'loading') {
    var hash = window.location.hash.slice(1);
    if (hash === '/daily-billion' || hash.startsWith('/daily-billion')) {
      var main = document.getElementById('app-main') || document.getElementById('page-content');
      if (main) {
        init(main);
      }
    }
  }

  // 监听 hash 变化
  window.addEventListener('hashchange', function() {
    var hash = window.location.hash.slice(1);
    if (hash === '/daily-billion' || hash.startsWith('/daily-billion')) {
      var main = document.getElementById('app-main') || document.getElementById('page-content');
      if (main && !targetEl) {
        init(main);
      }
    } else if (targetEl) {
      destroy();
    }
  });

})();