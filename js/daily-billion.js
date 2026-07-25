/**
 * 每日亿题 — TikTok风格刷题
 * 核心：MTF判断题 + 垂直滑动卡片 + Supabase懒加载
 * 无隐喻，纯粹刷题体验
 */
(function() {
  'use strict';

  // Supabase 配置（硬编码兜底，prod环境由supabase-client.js提供）
  var SUPABASE_URL = 'https://pgkjpuowpxngmxjjlfil.supabase.co';
  var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBna2pwdW93cHhuZ214ampsZmlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2ODM2MzIsImV4cCI6MjA5NjI1OTYzMn0.lgfxN9htgo1i4tX_KwEehW47uqOwj3Jfwy-ljsjQnx4';

  // ========== 本地兜底题库（MTF格式） ==========
  var FALLBACK_QUESTIONS = [
    {
      id: 'fb-1',
      question: '关于DNA超螺旋与拓扑异构酶，判断以下陈述的正误：',
      subQuestions: [
        { label: 'A', text: 'DNA拓扑异构酶I在单链上产生瞬时断裂，每次改变一个连环数(Lk)', answer: true },
        { label: 'B', text: 'DNA拓扑异构酶II在双链上产生瞬时断裂，每次改变两个连环数', answer: true },
        { label: 'C', text: '细菌DNA回旋酶可引入负超螺旋，这一活性是喹诺酮类抗生素的靶点', answer: true },
        { label: 'D', text: '负超螺旋有利于DNA复制和转录时的链分离', answer: true }
      ],
      explanation: '全部正确。A:Topo I每次改变Lk=1。B:Topo II每次改变Lk=2。C:回旋酶(Gyrase)是喹诺酮类抗生素靶点。D:负超螺旋有助于DNA解链。',
      subject: '分子生物学'
    },
    {
      id: 'fb-2',
      question: '关于生态系统的服务功能，判断以下陈述的正误：',
      subQuestions: [
        { label: 'A', text: '生态系统服务的价值可以完全用货币精确衡量', answer: false },
        { label: 'B', text: '生态系统服务包括供给服务、调节服务、文化服务和支持服务四大类', answer: true },
        { label: 'C', text: '传粉作为生态系统调节服务，全球约75%的主要作物依赖动物传粉', answer: true },
        { label: 'D', text: '湿地被称为「地球之肾」，在水质净化和洪水调蓄中发挥重要作用', answer: true }
      ],
      explanation: 'B正确:MEA(千年生态系统评估)分类框架。C正确:传粉的生态和经济重要性。D正确:湿地的生态功能。A错误:许多生态系统服务(如文化、美学价值)难以完全用经济量化。',
      subject: '生态学'
    },
    {
      id: 'fb-3',
      question: '【数据解释】某植物叶圆片CO₂同化速率测定结果：光照200μmol·m⁻²·s⁻¹时CO₂吸收=5μmol·m⁻²·s⁻¹；光照500时CO₂吸收=12；光照800时CO₂吸收=12。判断以下结论：',
      subQuestions: [
        { label: 'A', text: '在800μmol·m⁻²·s⁻¹光强下光合速率不再增加可能是由于CO₂浓度或RuBisCO活性等非光因素限制', answer: true },
        { label: 'B', text: '光照200μmol·m⁻²·s⁻¹时该植物处于光限制状态', answer: true },
        { label: 'C', text: '该植物光饱和点约为500μmol·m⁻²·s⁻¹', answer: true },
        { label: 'D', text: '继续增加光强到1000μmol·m⁻²·s⁻¹，光合速率会继续增加', answer: false }
      ],
      explanation: '数据表明光照500时CO₂吸收=12，光照800时仍为12，说明光饱和点在500附近。A:非光因素限制(如CO₂、酶活性)。B:200时速率低，光照不足。C:500时达到饱和。D:已达饱和，继续增加光强不会增加光合速率。',
      subject: '植物生理学'
    },
    {
      id: 'fb-4',
      question: '关于细胞信号转导，判断以下陈述的正误：',
      subQuestions: [
        { label: 'A', text: 'G蛋白偶联受体(GPCR)是七次跨膜蛋白', answer: true },
        { label: 'B', text: '受体酪氨酸激酶(RTK)与配体结合后发生自身磷酸化', answer: true },
        { label: 'C', text: '所有亲脂性信号分子的受体都位于细胞膜上', answer: false },
        { label: 'D', text: 'cAMP和IP₃都是重要的第二信使分子', answer: true }
      ],
      explanation: 'A正确:GPCR具有7个α螺旋跨膜区。B正确:RTK与配体结合后二聚化并自身磷酸化。C错误:亲脂性信号分子(如类固醇激素)的受体通常在胞内或核内。D正确:cAMP和IP₃都是经典的第二信使。',
      subject: '细胞生物学'
    },
    {
      id: 'fb-5',
      question: '关于基因表达调控，判断以下陈述的正误：',
      subQuestions: [
        { label: 'A', text: '原核生物的操纵子模型中，阻遏蛋白结合在操纵基因上', answer: true },
        { label: 'B', text: '真核生物的增强子必须位于基因的上游', answer: false },
        { label: 'C', text: 'DNA甲基化通常与基因转录激活相关', answer: false },
        { label: 'D', text: '选择性剪接可以使一个基因产生多种不同的蛋白质', answer: true }
      ],
      explanation: 'A正确:阻遏蛋白结合操纵基因阻止转录。B错误:增强子可位于基因上游、下游或内含子中，距启动子可达数千bp。C错误:DNA甲基化(尤其是CpG岛甲基化)通常抑制转录。D正确:选择性剪接是真核生物蛋白质多样性的重要来源。',
      subject: '分子生物学'
    },
    {
      id: 'fb-6',
      question: '关于免疫系统，判断以下陈述的正误：',
      subQuestions: [
        { label: 'A', text: 'B细胞在骨髓中成熟，T细胞在胸腺中成熟', answer: true },
        { label: 'B', text: 'MHC I类分子主要呈递外源性抗原肽', answer: false },
        { label: 'C', text: '记忆B细胞能在再次遇到相同抗原时快速产生大量抗体', answer: true },
        { label: 'D', text: 'HIV主要攻击CD4⁺ T细胞，导致获得性免疫缺陷', answer: true }
      ],
      explanation: 'A正确:中枢免疫器官。B错误:MHC I呈递内源性抗原肽(如病毒蛋白)，MHC II呈递外源性抗原肽。C正确:记忆B细胞介导二次免疫应答。D正确:HIV通过gp120与CD4结合，破坏CD4⁺ T细胞。',
      subject: '免疫学'
    },
    {
      id: 'fb-7',
      question: '关于种群生态学，判断以下陈述的正误：',
      subQuestions: [
        { label: 'A', text: '在有限资源条件下，种群增长呈"S"型曲线（逻辑斯谛增长）', answer: true },
        { label: 'B', text: 'K选择物种通常体型较大、繁殖率低、亲代抚育多', answer: true },
        { label: 'C', text: '种内竞争属于密度制约因素', answer: true },
        { label: 'D', text: 'r选择物种的种群数量通常稳定在环境容纳量(K值)附近', answer: false }
      ],
      explanation: 'A正确:S型曲线即逻辑斯谛增长模型。B正确:K选择物种特征。C正确:种内竞争强度随种群密度增加而增大。D错误:r选择物种数量波动大，常在K值以下；K选择物种数量才稳定在K值附近。',
      subject: '生态学'
    },
    {
      id: 'fb-8',
      question: '关于遗传学经典实验，判断以下陈述的正误：',
      subQuestions: [
        { label: 'A', text: '孟德尔通过豌豆杂交实验发现了基因的分离定律和自由组合定律', answer: true },
        { label: 'B', text: '摩尔根通过果蝇实验证明了基因位于染色体上', answer: true },
        { label: 'C', text: '格里菲斯的肺炎链球菌转化实验直接证明了DNA是遗传物质', answer: false },
        { label: 'D', text: 'Meselson-Stahl实验证明了DNA的半保留复制机制', answer: true }
      ],
      explanation: 'A正确:孟德尔遗传定律。B正确:摩尔根果蝇伴性遗传实验。C错误:格里菲斯实验只证明了"转化因子"的存在，Avery等人才证明DNA是遗传物质。D正确:N15/N14同位素标记实验。',
      subject: '遗传学'
    },
    {
      id: 'fb-9',
      question: '关于植物激素，判断以下陈述的正误：',
      subQuestions: [
        { label: 'A', text: '生长素(IAA)主要在茎尖和幼叶中合成，具有极性运输的特点', answer: true },
        { label: 'B', text: '赤霉素能促进种子萌发和茎的伸长生长', answer: true },
        { label: 'C', text: '脱落酸(ABA)促进气孔开放以增强蒸腾作用', answer: false },
        { label: 'D', text: '乙烯是气体激素，能促进果实成熟和器官脱落', answer: true }
      ],
      explanation: 'A正确:生长素的极性运输依赖PIN蛋白。B正确:赤霉素促进α-淀粉酶合成和细胞伸长。C错误:ABA在干旱胁迫下促进气孔关闭，减少水分散失。D正确:乙烯是唯一的气体激素。',
      subject: '植物生理学'
    },
    {
      id: 'fb-10',
      question: '关于动物生理学，判断以下陈述的正误：',
      subQuestions: [
        { label: 'A', text: '静息电位主要由K⁺外流维持，接近K⁺的平衡电位', answer: true },
        { label: 'B', text: '动作电位的上升支由Na⁺内流引起，下降支由K⁺外流引起', answer: true },
        { label: 'C', text: '兴奋在突触处的传递是双向的', answer: false },
        { label: 'D', text: '肾小管对葡萄糖的重吸收是主动运输过程', answer: true }
      ],
      explanation: 'A正确:静息电位约-70mV，接近K⁺平衡电位。B正确:Na⁺内流去极化，K⁺外流复极化。C错误:突触传递是单向的(从突触前膜到突触后膜)。D正确:葡萄糖通过SGLT同向转运体被主动重吸收。',
      subject: '动物生理学'
    }
  ];

  // ========== 状态管理 ==========
  var state = {
    questions: [],          // 已加载的题目
    totalAnswered: 0,       // 总答题数
    totalCorrect: 0,        // 答对的子问题数
    totalSubQuestions: 0,   // 遇到的子问题总数
    isLoading: false,       // 是否正在加载
    hasMore: true,          // 是否还有更多题目
    loadedOffset: 0,        // 已加载偏移量
    answeredMap: {},        // {questionId: {subIdx: userAnswer}} 
    submittedMap: {},       // {questionId: true} 是否已提交
    error: null,            // 错误信息
    usingFallback: false    // 是否使用本地兜底
  };

  var targetEl = null;
  var pageEl = null;
  var topBarEl = null;
  var scrollObserver = null;
  var _destroyed = false;
  var _sbClient = null;     // 缓存的Supabase客户端
  var _touchStartY = 0;     // 触摸起始Y坐标
  var _touchStartTime = 0;  // 触摸起始时间

  // ========== 工具函数 ==========
  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /**
   * 获取Supabase客户端（缓存实例，避免重复创建）
   * 优先使用外部全局getSupabase()，否则自建
   */
  function getSupabaseClient() {
    if (_sbClient) return _sbClient;
    // 尝试使用外部supabase-client.js提供的全局函数
    if (typeof getSupabase === 'function' && typeof window.supabase !== 'undefined') {
      try {
        _sbClient = getSupabase();
        return _sbClient;
      } catch(e) {}
    }
    // 自建客户端
    if (typeof window.supabase !== 'undefined') {
      try {
        _sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
        });
        return _sbClient;
      } catch(e) {}
    }
    return null;
  }

  // ========== 从Supabase加载题目 ==========
  async function loadQuestionsFromSupabase(limit, offset) {
    var sb = getSupabaseClient();
    if (!sb) return null;

    try {
      var result = await sb.from('questions')
        .select('id,question,sub_questions,explanation,subject')
        .eq('type', 'mtf')
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (result.error) {
        console.warn('[每日亿题] Supabase查询失败:', result.error.message);
        return null;
      }

      if (!result.data || result.data.length === 0) return [];

      return result.data.map(function(q) {
        var subQuestions = [];
        try {
          var raw = q.sub_questions;
          if (typeof raw === 'string') raw = JSON.parse(raw);
          if (Array.isArray(raw)) {
            subQuestions = raw.map(function(sq, i) {
              return {
                label: sq.label || String.fromCharCode(65 + i),
                text: sq.text || '',
                answer: Boolean(sq.answer)
              };
            });
          }
        } catch(e) {
          console.warn('[每日亿题] 解析sub_questions失败:', q.id, e);
        }

        return {
          id: q.id,
          question: q.question || '',
          subQuestions: subQuestions,
          explanation: q.explanation || '',
          subject: q.subject || ''
        };
      });
    } catch(e) {
      console.warn('[每日亿题] Supabase请求异常:', e.message);
      return null;
    }
  }

  // ========== 加载题目（含兜底） ==========
  async function loadQuestions(limit) {
    if (state.isLoading) return;
    state.isLoading = true;
    state.error = null;

    var newQuestions = null;

    if (!state.usingFallback) {
      newQuestions = await loadQuestionsFromSupabase(limit, state.loadedOffset);

      if (newQuestions === null) {
        // Supabase出错
        if (state.questions.length === 0) {
          // 还没加载到任何题目，切换到兜底
          state.usingFallback = true;
          state.loadedOffset = 0;
          state.hasMore = true;
          console.log('[每日亿题] Supabase不可用，切换到本地兜底题库');
          newQuestions = null;
        } else {
          // 已有题目，停止加载更多
          state.hasMore = false;
          state.error = '网络连接失败，无法加载更多题目';
          state.isLoading = false;
          return;
        }
      } else if (newQuestions.length === 0 && state.questions.length === 0) {
        // Supabase无MTF题目，切换到兜底
        state.usingFallback = true;
        state.loadedOffset = 0;
        state.hasMore = true;
        console.log('[每日亿题] Supabase无MTF题目，切换到本地兜底题库');
        newQuestions = null;
      } else if (newQuestions.length < limit) {
        state.hasMore = false;
      }
    }

    if (state.usingFallback) {
      var start = state.loadedOffset;
      var end = Math.min(start + limit, FALLBACK_QUESTIONS.length);
      if (start >= FALLBACK_QUESTIONS.length) {
        state.hasMore = false;
        state.isLoading = false;
        return;
      }
      newQuestions = FALLBACK_QUESTIONS.slice(start, end);
      if (end >= FALLBACK_QUESTIONS.length) state.hasMore = false;
    }

    if (newQuestions && newQuestions.length > 0) {
      state.questions = state.questions.concat(newQuestions);
      state.loadedOffset += newQuestions.length;
    }

    state.isLoading = false;
  }

  // ========== 渲染顶部栏 ==========
  function renderTopBar() {
    if (!targetEl || _destroyed) return;

    var html = '';
    html += '<div class="db-top-bar" id="dbTopBar">';
    html += '<div class="db-top-bar-left">';
    html += '<a class="db-back-btn" href="#/" title="返回首页" onclick="event.preventDefault();window.location.hash=\'#/\';">';
    html += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
    html += '</a>';
    html += '<span class="db-top-bar-title">每日亿题</span>';
    html += '</div>';
    html += '<div class="db-top-bar-right">';
    html += '<div class="db-counter-badge" id="dbCounterBadge">';
    html += '<span>已刷</span>';
    html += '<span class="db-counter-num" id="dbCounterNum">' + state.totalAnswered + '</span>';
    html += '<span>题</span>';
    html += '</div>';
    html += '</div>';
    html += '</div>';

    var existingBar = targetEl.querySelector('#dbTopBar');
    if (existingBar) existingBar.remove();
    targetEl.insertAdjacentHTML('afterbegin', html);
    topBarEl = targetEl.querySelector('#dbTopBar');
  }

  // ========== 渲染单张题目卡片 ==========
  function renderQuestionCard(q, index) {
    var submitted = state.submittedMap[q.id];
    var answers = state.answeredMap[q.id] || {};
    var allAnswered = q.subQuestions.every(function(_, i) { return answers[i] !== undefined; });

    var html = '';
    html += '<div class="db-card" data-question-id="' + escapeHtml(q.id) + '" data-index="' + index + '">';
    html += '<div class="db-card-inner">';

    // 卡片头部
    html += '<div class="db-card-header">';
    html += '<span class="db-card-num">第 ' + (index + 1) + ' 题</span>';
    if (q.subject) {
      html += '<span class="db-card-subject">' + escapeHtml(q.subject) + '</span>';
    }
    html += '</div>';

    // 题目文本
    html += '<div class="db-question-text">' + escapeHtml(q.question) + '</div>';

    // 子问题列表
    html += '<div class="db-sub-list">';
    for (var i = 0; i < q.subQuestions.length; i++) {
      var sq = q.subQuestions[i];
      var userAnswer = answers[i];
      var correctAnswer = sq.answer;
      var itemCls = 'db-sub-item';
      var resultIcon = '';

      if (submitted) {
        itemCls += ' submitted';
        if (userAnswer === correctAnswer) {
          itemCls += ' result-correct';
          resultIcon = '<span class="db-sub-result-icon">&#10003;</span>';
        } else {
          itemCls += ' result-wrong';
          resultIcon = '<span class="db-sub-result-icon">&#10007;</span>';
        }
      }

      html += '<div class="' + itemCls + '" data-sub-idx="' + i + '">';
      html += '<div class="db-sub-head">';
      html += '<span class="db-sub-label">' + escapeHtml(sq.label) + '</span>';
      html += '<span class="db-sub-text">' + escapeHtml(sq.text) + '</span>';
      if (submitted && resultIcon) {
        html += resultIcon;
      }
      html += '</div>';
      html += '<div class="db-sub-toggle">';
      html += '<button class="db-tf-btn' + (userAnswer === true ? ' selected' : '') + '" data-value="true" data-sub-idx="' + i + '">正确</button>';
      html += '<button class="db-tf-btn' + (userAnswer === false ? ' selected' : '') + '" data-value="false" data-sub-idx="' + i + '">错误</button>';
      html += '</div>';
      html += '</div>';
    }
    html += '</div>';

    // 提交按钮
    html += '<button class="db-submit-btn" data-action="submit" data-card-idx="' + index + '"' + (allAnswered && !submitted ? '' : ' disabled') + '>';
    if (submitted) {
      html += '已提交';
    } else {
      html += '提交判断';
    }
    html += '</button>';

    // 结果区域
    if (submitted) {
      var correctCount = 0;
      for (var j = 0; j < q.subQuestions.length; j++) {
        if (answers[j] === q.subQuestions[j].answer) correctCount++;
      }
      var totalSub = q.subQuestions.length;
      var allCorrect = correctCount === totalSub;
      var allWrong = correctCount === 0;

      var summaryCls = 'db-result-summary';
      var summaryIcon = '';
      var summaryText = '';

      if (allCorrect) {
        summaryCls += ' all-correct';
        summaryIcon = '\u2713';
        summaryText = '全部正确！' + correctCount + '/' + totalSub;
      } else if (allWrong) {
        summaryCls += ' all-wrong';
        summaryIcon = '\u2717';
        summaryText = '全部错误 ' + correctCount + '/' + totalSub;
      } else {
        summaryCls += ' partial';
        summaryIcon = '\u25D0';
        summaryText = '部分正确 ' + correctCount + '/' + totalSub;
      }

      html += '<div class="db-result">';
      html += '<div class="' + summaryCls + '">';
      html += '<span class="db-result-icon">' + summaryIcon + '</span>';
      html += '<span>' + summaryText + '</span>';
      html += '</div>';

      if (q.explanation) {
        html += '<div class="db-explanation">';
        html += '<div class="db-explanation-title">解析</div>';
        html += '<div class="db-explanation-text">' + escapeHtml(q.explanation) + '</div>';
        html += '</div>';
      }

      html += '<div class="db-swipe-hint">';
      html += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
      html += '<span>上滑下一题</span>';
      html += '</div>';

      html += '</div>';
    }

    html += '</div>';
    html += '</div>';

    return html;
  }

  function renderLoadingCard() {
    return '<div class="db-loading-card"><div class="db-loading-content"><div class="db-spinner"></div><span>加载题目中...</span></div></div>';
  }

  function renderEndCard() {
    var accuracy = state.totalSubQuestions > 0
      ? Math.round(state.totalCorrect / state.totalSubQuestions * 100)
      : 0;

    return '<div class="db-end-card"><div class="db-end-content">' +
      '<div class="db-end-icon">&#127881;</div>' +
      '<div class="db-end-title">全部刷完！</div>' +
      '<div class="db-end-desc">你已经刷完了所有题目</div>' +
      '<div class="db-end-stats">' +
      '<div class="db-end-stat"><div class="db-end-stat-val">' + state.totalAnswered + '</div><div class="db-end-stat-lbl">刷题数</div></div>' +
      '<div class="db-end-stat"><div class="db-end-stat-val">' + state.totalSubQuestions + '</div><div class="db-end-stat-lbl">总判断</div></div>' +
      '<div class="db-end-stat"><div class="db-end-stat-val">' + accuracy + '%</div><div class="db-end-stat-lbl">正确率</div></div>' +
      '</div>' +
      '<button class="db-retry-btn" data-action="retry">重新开始</button>' +
      '</div></div>';
  }

  function renderErrorCard() {
    return '<div class="db-error-card"><div class="db-error-content">' +
      '<div class="db-error-icon">&#128565;</div>' +
      '<div class="db-error-title">加载失败</div>' +
      '<div class="db-error-desc">' + (state.error || '题目加载出错，请检查网络连接后重试') + '</div>' +
      '<button class="db-error-retry-btn" data-action="retry">重试</button>' +
      '</div></div>';
  }

  // ========== 渲染整页 ==========
  function renderPage() {
    if (!pageEl || _destroyed) return;

    var html = '';

    for (var i = 0; i < state.questions.length; i++) {
      html += renderQuestionCard(state.questions[i], i);
    }

    if (state.isLoading) {
      html += renderLoadingCard();
    } else if (!state.hasMore && state.questions.length > 0) {
      html += renderEndCard();
    } else if (state.error && state.questions.length === 0) {
      html += renderErrorCard();
    } else if (state.questions.length === 0) {
      html += renderLoadingCard();
    }

    pageEl.innerHTML = html;
    setupScrollObserver();
    updateCounter();
  }

  // ========== 更新计数器 ==========
  function updateCounter() {
    var numEl = targetEl && targetEl.querySelector('#dbCounterNum');
    if (numEl) {
      numEl.textContent = state.totalAnswered;
    }
  }

  function pulseCounter() {
    var badge = targetEl && targetEl.querySelector('#dbCounterBadge');
    if (badge) {
      badge.classList.remove('pulse');
      void badge.offsetWidth;
      badge.classList.add('pulse');
    }
  }

  // ========== 事件委托（全局绑定在pageEl上） ==========
  function setupGlobalDelegation() {
    if (!pageEl || _destroyed) return;

    // 移除旧监听器，避免重复绑定
    pageEl.removeEventListener('click', globalClickHandler);

    // 绑定全局点击委托
    pageEl.addEventListener('click', globalClickHandler);
  }

  function globalClickHandler(e) {
    var target = e.target;

    // T/F按钮
    if (target.classList.contains('db-tf-btn')) {
      handleTFClickDelegated(target);
      return;
    }

    // 提交按钮
    if (target.hasAttribute('data-action') && target.getAttribute('data-action') === 'submit') {
      handleSubmitDelegated(target);
      return;
    }

    // 重试按钮
    if (target.hasAttribute('data-action') && target.getAttribute('data-action') === 'retry') {
      e.preventDefault();
      handleRetry();
      return;
    }
  }

  function handleTFClickDelegated(btn) {
    var subIdx = parseInt(btn.dataset.subIdx, 10);
    var value = btn.dataset.value === 'true';
    var cardEl = btn.closest('.db-card');
    if (!cardEl) return;
    var questionId = cardEl.dataset.questionId;
    var cardIdx = parseInt(cardEl.dataset.index, 10);
    var q = state.questions[cardIdx];
    if (!q || q.id !== questionId) return;
    if (state.submittedMap[q.id]) return;

    // 更新答案
    if (!state.answeredMap[q.id]) state.answeredMap[q.id] = {};
    state.answeredMap[q.id][subIdx] = value;

    // 更新UI - 同一子问题的两个按钮
    var subItem = btn.closest('.db-sub-item');
    if (subItem) {
      var trueBtn = subItem.querySelector('.db-tf-btn[data-value="true"]');
      var falseBtn = subItem.querySelector('.db-tf-btn[data-value="false"]');
      if (trueBtn) trueBtn.classList.remove('selected');
      if (falseBtn) falseBtn.classList.remove('selected');
    }
    btn.classList.add('selected');

    // 检查是否全部回答
    var answers = state.answeredMap[q.id];
    var allAnswered = q.subQuestions.every(function(_, k) { return answers[k] !== undefined; });

    // 更新提交按钮
    var submitBtn = cardEl.querySelector('.db-submit-btn');
    if (submitBtn) {
      if (allAnswered) {
        submitBtn.disabled = false;
        submitBtn.textContent = '提交判断';
      }
    }

    saveState();
  }

  function handleSubmitDelegated(btn) {
    var cardIdx = parseInt(btn.dataset.cardIdx, 10);
    var q = state.questions[cardIdx];
    if (!q) return;
    var cardEl = pageEl.querySelector('.db-card[data-index="' + cardIdx + '"]');
    if (!cardEl) return;

    var answers = state.answeredMap[q.id] || {};
    var allAnswered = q.subQuestions.every(function(_, i) { return answers[i] !== undefined; });
    if (!allAnswered) return;

    // 防止重复提交
    if (state.submittedMap[q.id]) return;

    // 标记已提交
    state.submittedMap[q.id] = true;
    state.totalAnswered++;

    var correctCount = 0;
    for (var i = 0; i < q.subQuestions.length; i++) {
      if (answers[i] === q.subQuestions[i].answer) correctCount++;
    }
    state.totalCorrect += correctCount;
    state.totalSubQuestions += q.subQuestions.length;

    saveState();
    updateCounter();
    pulseCounter();

    // 触发成就
    if (typeof window.recordDailyCheckIn === 'function') {
      try { window.recordDailyCheckIn(); } catch(e) {}
    }
    if (typeof window.checkAchievement === 'function') {
      try { window.checkAchievement('practice', 1); } catch(e) {}
    }

    // 重新渲染这张卡片
    cardEl.outerHTML = renderQuestionCard(q, cardIdx);

    // 滚动到结果区域
    setTimeout(function() {
      if (_destroyed || !pageEl) return;
      var newCard = pageEl.querySelector('.db-card[data-index="' + cardIdx + '"]');
      if (newCard) {
        var result = newCard.querySelector('.db-result');
        if (result) {
          result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }, 150);
  }

  // ========== 设置滚动监听（懒加载） ==========
  function setupScrollObserver() {
    if (!pageEl || _destroyed) return;

    if (scrollObserver) {
      scrollObserver.disconnect();
      scrollObserver = null;
    }

    var cards = pageEl.querySelectorAll('.db-card');
    if (cards.length === 0) return;

    // 监听倒数第3张卡片，提前触发懒加载
    var preloadIdx = Math.max(0, cards.length - 3);
    var preloadCard = cards[preloadIdx];

    if (preloadCard && state.hasMore && !state.isLoading) {
      scrollObserver = new IntersectionObserver(function(entries) {
        if (entries[0].isIntersecting && state.hasMore && !state.isLoading) {
          lazyLoadMore();
        }
      }, { root: pageEl, threshold: 0.1 });

      scrollObserver.observe(preloadCard);
    }
  }

  // ========== 懒加载更多 ==========
  async function lazyLoadMore() {
    if (state.isLoading || !state.hasMore || _destroyed) return;

    if (scrollObserver) {
      scrollObserver.disconnect();
      scrollObserver = null;
    }

    var oldLen = state.questions.length;
    await loadQuestions(3);

    if (_destroyed) return;

    if (state.questions.length > oldLen) {
      var loadingCard = pageEl.querySelector('.db-loading-card');
      var endCard = pageEl.querySelector('.db-end-card');

      if (loadingCard) {
        // 在 loading 卡片前插入新题目
        var newHtml = '';
        for (var i = oldLen; i < state.questions.length; i++) {
          newHtml += renderQuestionCard(state.questions[i], i);
        }
        if (state.isLoading) {
          newHtml += renderLoadingCard();
        } else if (!state.hasMore) {
          newHtml += renderEndCard();
        }
        loadingCard.insertAdjacentHTML('beforebegin', newHtml);
        loadingCard.remove();
      } else if (endCard) {
        // 已经显示结束卡片，但又有新题目了（例如从 Supabase 切到兜底）
        endCard.remove();
        var newHtml2 = '';
        for (var j = oldLen; j < state.questions.length; j++) {
          newHtml2 += renderQuestionCard(state.questions[j], j);
        }
        if (state.isLoading) {
          newHtml2 += renderLoadingCard();
        } else if (!state.hasMore) {
          newHtml2 += renderEndCard();
        } else {
          // 还有更多，放一个 loading 占位
          newHtml2 += renderLoadingCard();
        }
        pageEl.insertAdjacentHTML('beforeend', newHtml2);
      } else {
        // 没有 loading/end 卡片，直接追加
        var newHtml3 = '';
        for (var k = oldLen; k < state.questions.length; k++) {
          newHtml3 += renderQuestionCard(state.questions[k], k);
        }
        if (!state.hasMore && !state.isLoading) {
          newHtml3 += renderEndCard();
        } else if (state.isLoading || state.hasMore) {
          newHtml3 += renderLoadingCard();
        }
        pageEl.insertAdjacentHTML('beforeend', newHtml3);
      }

      setupScrollObserver();
    }
  }

  // ========== 触摸滑动支持（移动端手势） ==========
  function handleTouchStart(e) {
    if (e.touches.length !== 1) return;
    _touchStartY = e.touches[0].clientY;
    _touchStartTime = Date.now();
  }

  function handleTouchEnd(e) {
    if (!pageEl || _destroyed || !_touchStartY) return;
    var dy = e.changedTouches[0].clientY - _touchStartY;
    var dt = Date.now() - _touchStartTime;
    _touchStartY = 0;

    // 需要足够快的滑动（<500ms）且距离足够（>50px）
    if (dt > 500 || Math.abs(dy) < 50) return;

    // 检查是否在子问题区域内（避免和按钮点击冲突）
    if (e.target.closest('.db-tf-btn') || e.target.closest('.db-submit-btn') || e.target.closest('.db-retry-btn')) return;

    if (dy < 0) {
      // 向上滑动 → 下一题
      scrollToNextCard();
    } else {
      // 向下滑动 → 上一题
      scrollToPrevCard();
    }
  }

  // ========== 重试 ==========
  function handleRetry() {
    resetState();
    initDailyBillionCore();
  }

  function resetState() {
    state.questions = [];
    state.totalAnswered = 0;
    state.totalCorrect = 0;
    state.totalSubQuestions = 0;
    state.isLoading = false;
    state.hasMore = true;
    state.loadedOffset = 0;
    state.answeredMap = {};
    state.submittedMap = {};
    state.error = null;
    state.usingFallback = false;
    if (scrollObserver) {
      scrollObserver.disconnect();
      scrollObserver = null;
    }
    if (_saveTimer) {
      clearTimeout(_saveTimer);
      _saveTimer = null;
    }
    try { localStorage.removeItem('bioquest_billion_v2'); } catch(e) {}
  }

  // ========== 状态持久化 ==========
  var _saveTimer = null;
  function saveState() {
    // 防抖：避免频繁的同步 localStorage 写入造成卡顿
    if (_saveTimer) clearTimeout(_saveTimer);
    _saveTimer = setTimeout(function() {
      _saveTimer = null;
      try {
        var data = {
          totalAnswered: state.totalAnswered,
          totalCorrect: state.totalCorrect,
          totalSubQuestions: state.totalSubQuestions,
          answeredMap: state.answeredMap,
          submittedMap: state.submittedMap
          // 注意：不持久化 loadedOffset/hasMore/usingFallback
          // 因为 questions 本身不持久化，offset 会导致刷新后跳过题目
        };
        localStorage.setItem('bioquest_billion_v2', JSON.stringify(data));
      } catch(e) {}
    }, 300);
  }

  function loadPersistedState() {
    try {
      var raw = localStorage.getItem('bioquest_billion_v2');
      if (!raw) return;
      var data = JSON.parse(raw);
      if (data.totalAnswered !== undefined) state.totalAnswered = data.totalAnswered;
      if (data.totalCorrect !== undefined) state.totalCorrect = data.totalCorrect;
      if (data.totalSubQuestions !== undefined) state.totalSubQuestions = data.totalSubQuestions;
      if (data.answeredMap) state.answeredMap = data.answeredMap;
      if (data.submittedMap) state.submittedMap = data.submittedMap;
      // loadedOffset/hasMore/usingFallback 不恢复，始终从头加载
    } catch(e) {}
  }

  // ========== 键盘快捷键 ==========
  function handleKeyDown(e) {
    if (!pageEl || _destroyed) return;
    if (!targetEl || !document.body.contains(targetEl)) return;
    if (!pageEl.closest('body')) return;

    var activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable)) return;

    if (e.key === 'ArrowDown' || e.key === 'j') {
      e.preventDefault();
      scrollToNextCard();
    } else if (e.key === 'ArrowUp' || e.key === 'k') {
      e.preventDefault();
      scrollToPrevCard();
    }
  }

  function scrollToNextCard() {
    if (!pageEl || _destroyed) return;
    var cards = pageEl.querySelectorAll('.db-card');
    if (cards.length === 0) return;

    var currentIdx = -1;
    for (var i = 0; i < cards.length; i++) {
      var rect = cards[i].getBoundingClientRect();
      if (rect.top >= -50 && rect.top < window.innerHeight * 0.6) {
        currentIdx = i;
        break;
      }
    }
    if (currentIdx === -1) currentIdx = 0;

    var nextIdx = Math.min(currentIdx + 1, cards.length - 1);
    if (nextIdx !== currentIdx) {
      cards[nextIdx].scrollIntoView({ behavior: 'smooth' });
    }
  }

  function scrollToPrevCard() {
    if (!pageEl || _destroyed) return;
    var cards = pageEl.querySelectorAll('.db-card');
    if (cards.length === 0) return;

    var currentIdx = -1;
    for (var i = 0; i < cards.length; i++) {
      var rect = cards[i].getBoundingClientRect();
      if (rect.top >= -50 && rect.top < window.innerHeight * 0.6) {
        currentIdx = i;
        break;
      }
    }
    if (currentIdx === -1) currentIdx = 0;

    var prevIdx = Math.max(currentIdx - 1, 0);
    if (prevIdx !== currentIdx) {
      cards[prevIdx].scrollIntoView({ behavior: 'smooth' });
    }
  }

  // ========== 初始化 ==========
  async function initDailyBillionCore() {
    if (_destroyed || !targetEl) return;

    loadPersistedState();

    targetEl.innerHTML = '';
    targetEl.style.cssText = 'position:relative;';

    pageEl = document.createElement('div');
    pageEl.className = 'db-page';
    pageEl.id = 'dbPageScroll';
    targetEl.appendChild(pageEl);

    renderTopBar();
    setupGlobalDelegation();

    pageEl.innerHTML = renderLoadingCard();

    await loadQuestions(3);

    if (_destroyed) return;

    renderPage();

    // 滚动到第一个未提交的题目
    if (state.questions.length > 0) {
      var firstUnsubmittedIdx = -1;
      for (var i = 0; i < state.questions.length; i++) {
        if (!state.submittedMap[state.questions[i].id]) {
          firstUnsubmittedIdx = i;
          break;
        }
      }
      if (firstUnsubmittedIdx > 0) {
        setTimeout(function() {
          var card = pageEl.querySelector('.db-card[data-index="' + firstUnsubmittedIdx + '"]');
          if (card) card.scrollIntoView({ behavior: 'instant' });
        }, 100);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    pageEl.addEventListener('touchstart', handleTouchStart, { passive: true });
    pageEl.addEventListener('touchend', handleTouchEnd, { passive: true });
  }

  // ========== 公开接口 ==========
  function init(target) {
    if (_destroyed) return;
    if (targetEl) {
      saveState();
      destroy();
    }
    targetEl = target;
    _destroyed = false;
    initDailyBillionCore();
  }

  function destroy() {
    _destroyed = true;
    document.removeEventListener('keydown', handleKeyDown);
    if (pageEl) {
      pageEl.removeEventListener('click', globalClickHandler);
      pageEl.removeEventListener('touchstart', handleTouchStart);
      pageEl.removeEventListener('touchend', handleTouchEnd);
    }
    if (scrollObserver) {
      scrollObserver.disconnect();
      scrollObserver = null;
    }
    if (_saveTimer) {
      clearTimeout(_saveTimer);
      _saveTimer = null;
    }
    // 最后保存一次状态
    try {
      var data = {
        totalAnswered: state.totalAnswered,
        totalCorrect: state.totalCorrect,
        totalSubQuestions: state.totalSubQuestions,
        answeredMap: state.answeredMap,
        submittedMap: state.submittedMap
      };
      localStorage.setItem('bioquest_billion_v2', JSON.stringify(data));
    } catch(e) {}
    if (targetEl) {
      targetEl.innerHTML = '';
      targetEl.style.cssText = '';
    }
    pageEl = null;
    topBarEl = null;
    targetEl = null;
    _sbClient = null;
    _touchStartY = 0;
    _touchStartTime = 0;
  }

  window.initDailyBillion = function(target) {
    init(target);
  };

  // 自动初始化
  function checkAutoInit() {
    if (document.readyState === 'loading') return;
    var hash = window.location.hash.slice(1);
    if (hash === '/daily-billion' || hash.startsWith('/daily-billion')) {
      var main = document.getElementById('app-main') || document.getElementById('page-content');
      if (main && !targetEl) {
        init(main);
      }
    }
  }

  if (document.readyState !== 'loading') {
    checkAutoInit();
  }

  window.addEventListener('hashchange', function() {
    var hash = window.location.hash.slice(1);
    if (hash === '/daily-billion' || hash.startsWith('/daily-billion')) {
      var main = document.getElementById('app-main') || document.getElementById('page-content');
      if (main && !targetEl) {
        init(main);
      }
    } else if (targetEl) {
      saveState();
      destroy();
    }
  });

})();