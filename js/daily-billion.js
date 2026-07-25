/**
 * 每日亿题 — 随机刷题 · TikTok风格
 * v2: 随机加载 · 右侧操作栏 · 进度条 · 刷太快提醒
 */
(function() {
  'use strict';

  var SUPABASE_URL = 'https://pgkjpuowpxngmxjjlfil.supabase.co';
  var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBna2pwdW93cHhuZ214ampsZmlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2ODM2MzIsImV4cCI6MjA5NjI1OTYzMn0.lgfxN9htgo1i4tX_KwEehW47uqOwj3Jfwy-ljsjQnx4';

  // ========== 本地兜底题库 ==========
  var FALLBACK_QUESTIONS = [
    { id:'fb-1', question:'关于DNA超螺旋与拓扑异构酶，判断以下陈述的正误：', subQuestions:[{label:'A',text:'DNA拓扑异构酶I在单链上产生瞬时断裂，每次改变一个连环数(Lk)',answer:true},{label:'B',text:'DNA拓扑异构酶II在双链上产生瞬时断裂，每次改变两个连环数',answer:true},{label:'C',text:'细菌DNA回旋酶可引入负超螺旋，这一活性是喹诺酮类抗生素的靶点',answer:true},{label:'D',text:'负超螺旋有利于DNA复制和转录时的链分离',answer:true}], explanation:'全部正确。A:Topo I每次改变Lk=1。B:Topo II每次改变Lk=2。C:回旋酶(Gyrase)是喹诺酮类抗生素靶点。D:负超螺旋有助于DNA解链。', subject:'分子生物学' },
    { id:'fb-2', question:'关于生态系统的服务功能，判断以下陈述的正误：', subQuestions:[{label:'A',text:'生态系统服务的价值可以完全用货币精确衡量',answer:false},{label:'B',text:'生态系统服务包括供给服务、调节服务、文化服务和支持服务四大类',answer:true},{label:'C',text:'传粉作为生态系统调节服务，全球约75%的主要作物依赖动物传粉',answer:true},{label:'D',text:'湿地被称为「地球之肾」，在水质净化和洪水调蓄中发挥重要作用',answer:true}], explanation:'B正确:MEA分类框架。C正确:传粉的生态和经济重要性。D正确:湿地的生态功能。A错误:许多生态系统服务难以完全用经济量化。', subject:'生态学' },
    { id:'fb-3', question:'【数据解释】某植物叶圆片CO₂同化速率测定结果：光照200μmol·m⁻²·s⁻¹时CO₂吸收=5μmol·m⁻²·s⁻¹；光照500时CO₂吸收=12；光照800时CO₂吸收=12。判断以下结论：', subQuestions:[{label:'A',text:'在800μmol·m⁻²·s⁻¹光强下光合速率不再增加可能是由于CO₂浓度或RuBisCO活性等非光因素限制',answer:true},{label:'B',text:'光照200μmol·m⁻²·s⁻¹时该植物处于光限制状态',answer:true},{label:'C',text:'该植物光饱和点约为500μmol·m⁻²·s⁻¹',answer:true},{label:'D',text:'继续增加光强到1000μmol·m⁻²·s⁻¹，光合速率会继续增加',answer:false}], explanation:'数据表明光照500时CO₂吸收=12，光照800时仍为12，说明光饱和点在500附近。A:非光因素限制。B:200时速率低，光照不足。C:500时达到饱和。D:已达饱和。', subject:'植物生理学' },
    { id:'fb-4', question:'关于细胞信号转导，判断以下陈述的正误：', subQuestions:[{label:'A',text:'G蛋白偶联受体(GPCR)是七次跨膜蛋白',answer:true},{label:'B',text:'受体酪氨酸激酶(RTK)与配体结合后发生自身磷酸化',answer:true},{label:'C',text:'所有亲脂性信号分子的受体都位于细胞膜上',answer:false},{label:'D',text:'cAMP和IP₃都是重要的第二信使分子',answer:true}], explanation:'A正确:GPCR具有7个α螺旋跨膜区。B正确:RTK二聚化并自身磷酸化。C错误:亲脂性信号分子(如类固醇激素)的受体通常在胞内或核内。D正确。', subject:'细胞生物学' },
    { id:'fb-5', question:'关于基因表达调控，判断以下陈述的正误：', subQuestions:[{label:'A',text:'原核生物的操纵子模型中，阻遏蛋白结合在操纵基因上',answer:true},{label:'B',text:'真核生物的增强子必须位于基因的上游',answer:false},{label:'C',text:'DNA甲基化通常与基因转录激活相关',answer:false},{label:'D',text:'选择性剪接可以使一个基因产生多种不同的蛋白质',answer:true}], explanation:'A正确。B错误:增强子可位于上游、下游或内含子中。C错误:DNA甲基化通常抑制转录。D正确:选择性剪接是真核生物蛋白质多样性的重要来源。', subject:'分子生物学' },
    { id:'fb-6', question:'关于免疫系统，判断以下陈述的正误：', subQuestions:[{label:'A',text:'B细胞在骨髓中成熟，T细胞在胸腺中成熟',answer:true},{label:'B',text:'MHC I类分子主要呈递外源性抗原肽',answer:false},{label:'C',text:'记忆B细胞能在再次遇到相同抗原时快速产生大量抗体',answer:true},{label:'D',text:'HIV主要攻击CD4⁺ T细胞，导致获得性免疫缺陷',answer:true}], explanation:'A正确。B错误:MHC I呈递内源性抗原肽，MHC II呈递外源性。C正确。D正确:HIV通过gp120与CD4结合。', subject:'免疫学' },
    { id:'fb-7', question:'关于种群生态学，判断以下陈述的正误：', subQuestions:[{label:'A',text:'在有限资源条件下，种群增长呈"S"型曲线（逻辑斯谛增长）',answer:true},{label:'B',text:'K选择物种通常体型较大、繁殖率低、亲代抚育多',answer:true},{label:'C',text:'种内竞争属于密度制约因素',answer:true},{label:'D',text:'r选择物种的种群数量通常稳定在环境容纳量(K值)附近',answer:false}], explanation:'A正确:S型曲线即逻辑斯谛增长模型。B正确。C正确:种内竞争强度随密度增加而增大。D错误:r选择物种数量波动大，K选择物种才稳定在K值附近。', subject:'生态学' },
    { id:'fb-8', question:'关于遗传学经典实验，判断以下陈述的正误：', subQuestions:[{label:'A',text:'孟德尔通过豌豆杂交实验发现了基因的分离定律和自由组合定律',answer:true},{label:'B',text:'摩尔根通过果蝇实验证明了基因位于染色体上',answer:true},{label:'C',text:'格里菲斯的肺炎链球菌转化实验直接证明了DNA是遗传物质',answer:false},{label:'D',text:'Meselson-Stahl实验证明了DNA的半保留复制机制',answer:true}], explanation:'A正确。B正确。C错误:格里菲斯实验只证明了"转化因子"的存在，Avery等人才证明DNA是遗传物质。D正确。', subject:'遗传学' },
    { id:'fb-9', question:'关于植物激素，判断以下陈述的正误：', subQuestions:[{label:'A',text:'生长素(IAA)主要在茎尖和幼叶中合成，具有极性运输的特点',answer:true},{label:'B',text:'赤霉素能促进种子萌发和茎的伸长生长',answer:true},{label:'C',text:'脱落酸(ABA)促进气孔开放以增强蒸腾作用',answer:false},{label:'D',text:'乙烯是气体激素，能促进果实成熟和器官脱落',answer:true}], explanation:'A正确:生长素的极性运输依赖PIN蛋白。B正确。C错误:ABA在干旱胁迫下促进气孔关闭。D正确:乙烯是唯一的气体激素。', subject:'植物生理学' },
    { id:'fb-10', question:'关于动物生理学，判断以下陈述的正误：', subQuestions:[{label:'A',text:'静息电位主要由K⁺外流维持，接近K⁺的平衡电位',answer:true},{label:'B',text:'动作电位的上升支由Na⁺内流引起，下降支由K⁺外流引起',answer:true},{label:'C',text:'兴奋在突触处的传递是双向的',answer:false},{label:'D',text:'肾小管对葡萄糖的重吸收是主动运输过程',answer:true}], explanation:'A正确。B正确:Na⁺内流去极化，K⁺外流复极化。C错误:突触传递是单向的。D正确:葡萄糖通过SGLT同向转运体被主动重吸收。', subject:'动物生理学' }
  ];

  // ========== 状态管理 ==========
  var state = {
    questions: [],
    loadedIds: {},           // 已加载的题目ID集合，防重复
    totalAnswered: 0,
    totalCorrect: 0,
    totalSubQuestions: 0,
    isLoading: false,
    hasMore: true,
    totalPoolSize: 0,        // Supabase中MTF题目总数
    answeredMap: {},
    submittedMap: {},
    favorites: {},           // 收藏 {questionId: true}
    feedback: {},            // 反馈 {questionId: 'like'|'dislike'}
    error: null,
    usingFallback: false,
    // 刷太快检测
    lastSubmitTime: 0,
    speedWarnCount: 0
  };

  var targetEl = null;
  var pageEl = null;
  var topBarEl = null;
  var scrollObserver = null;
  var _destroyed = false;
  var _sbClient = null;
  var _touchStartY = 0;
  var _touchStartTime = 0;
  var _progressTimer = null;
  var _progressStart = 0;
  var _toastTimer = null;

  // ========== 工具函数 ==========
  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function getSupabaseClient() {
    if (_sbClient) return _sbClient;
    if (typeof getSupabase === 'function' && typeof window.supabase !== 'undefined') {
      try { _sbClient = getSupabase(); return _sbClient; } catch(e) {}
    }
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

  // ========== 随机加载题目 ==========
  async function loadQuestionsFromSupabase(limit) {
    var sb = getSupabaseClient();
    if (!sb) return null;

    try {
      // 首次获取总数
      if (state.totalPoolSize === 0) {
        var countResult = await sb.from('questions').select('id', { count: 'exact', head: true }).eq('type', 'mtf');
        if (!countResult.error && countResult.count !== null) {
          state.totalPoolSize = countResult.count;
        }
      }

      // 如果已加载完所有题目，从头循环
      if (Object.keys(state.loadedIds).length >= state.totalPoolSize && state.totalPoolSize > 0) {
        state.loadedIds = {};
        state.hasMore = true;
      }

      // 随机偏移
      var poolSize = state.totalPoolSize > 0 ? state.totalPoolSize : 100;
      var maxOffset = Math.max(0, poolSize - limit);
      var randomOffset = Math.floor(Math.random() * maxOffset);

      var result = await sb.from('questions')
        .select('id,question,sub_questions,explanation,subject')
        .eq('type', 'mtf')
        .range(randomOffset, randomOffset + limit - 1);

      if (result.error) {
        console.warn('[每日亿题] Supabase查询失败:', result.error.message);
        return null;
      }

      if (!result.data || result.data.length === 0) return [];

      // 过滤已加载的ID
      var freshQuestions = result.data.filter(function(q) { return !state.loadedIds[q.id]; });

      // 如果过滤后不够，再随机拉一批
      if (freshQuestions.length < limit && state.totalPoolSize > limit) {
        var retryOffset = Math.floor(Math.random() * Math.max(0, poolSize - limit));
        var retryResult = await sb.from('questions')
          .select('id,question,sub_questions,explanation,subject')
          .eq('type', 'mtf')
          .range(retryOffset, retryOffset + limit - 1);
        if (retryResult.data) {
          var more = retryResult.data.filter(function(q) { return !state.loadedIds[q.id]; });
          var seen = {};
          freshQuestions.forEach(function(q) { seen[q.id] = true; });
          more.forEach(function(q) {
            if (!seen[q.id]) { seen[q.id] = true; freshQuestions.push(q); }
          });
        }
      }

      return freshQuestions.map(function(q) {
        var subQuestions = [];
        try {
          var raw = q.sub_questions;
          if (typeof raw === 'string') raw = JSON.parse(raw);
          if (Array.isArray(raw)) {
            subQuestions = raw.map(function(sq, i) {
              return { label: sq.label || String.fromCharCode(65 + i), text: sq.text || '', answer: Boolean(sq.answer) };
            });
          }
        } catch(e) {}
        return { id: q.id, question: q.question || '', subQuestions: subQuestions, explanation: q.explanation || '', subject: q.subject || '' };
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

    // 启动进度条
    startProgressBar();

    var newQuestions = null;

    if (!state.usingFallback) {
      newQuestions = await loadQuestionsFromSupabase(limit);

      if (newQuestions === null) {
        if (state.questions.length === 0) {
          state.usingFallback = true;
          state.hasMore = true;
          state.loadedIds = {};
          console.log('[每日亿题] Supabase不可用，切换到本地兜底题库');
          newQuestions = null;
        } else {
          state.hasMore = false;
          state.error = '网络连接失败，无法加载更多题目';
          state.isLoading = false;
          finishProgressBar();
          return;
        }
      } else if (newQuestions.length === 0 && state.questions.length === 0) {
        state.usingFallback = true;
        state.hasMore = true;
        state.loadedIds = {};
        console.log('[每日亿题] Supabase无MTF题目，切换到本地兜底题库');
        newQuestions = null;
      }
    }

    if (state.usingFallback) {
      // 随机打乱兜底题库
      var available = FALLBACK_QUESTIONS.filter(function(q) { return !state.loadedIds[q.id]; });
      if (available.length === 0) {
        state.loadedIds = {};
        available = FALLBACK_QUESTIONS.slice();
      }
      // Fisher-Yates shuffle
      for (var i = available.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = available[i]; available[i] = available[j]; available[j] = tmp;
      }
      newQuestions = available.slice(0, limit);
      if (available.length <= limit) state.hasMore = false;
    }

    if (newQuestions && newQuestions.length > 0) {
      newQuestions.forEach(function(q) { state.loadedIds[q.id] = true; });
      state.questions = state.questions.concat(newQuestions);
    }

    state.isLoading = false;
    finishProgressBar();
  }

  // ========== 进度条 ==========
  function startProgressBar() {
    _progressStart = Date.now();
    var bar = targetEl && targetEl.querySelector('#dbProgressBar');
    if (bar) {
      bar.style.width = '0%';
      bar.style.opacity = '1';
      bar.style.transition = 'none';
    }
    if (_progressTimer) clearInterval(_progressTimer);
    _progressTimer = setInterval(function() {
      var bar2 = targetEl && targetEl.querySelector('#dbProgressBar');
      if (!bar2) { clearInterval(_progressTimer); _progressTimer = null; return; }
      var elapsed = Date.now() - _progressStart;
      // 模拟进度：前2秒到60%，之后缓慢增长到90%
      var pct = Math.min(90, elapsed < 2000 ? (elapsed / 2000) * 60 : 60 + (elapsed - 2000) / 8000 * 30);
      bar2.style.transition = 'width 0.3s ease-out';
      bar2.style.width = pct + '%';
    }, 300);
  }

  function finishProgressBar() {
    if (_progressTimer) { clearInterval(_progressTimer); _progressTimer = null; }
    var bar = targetEl && targetEl.querySelector('#dbProgressBar');
    if (bar) {
      bar.style.transition = 'width 0.2s ease-out, opacity 0.3s ease-out';
      bar.style.width = '100%';
      setTimeout(function() {
        if (bar) { bar.style.opacity = '0'; bar.style.width = '0%'; }
      }, 250);
    }
  }

  // ========== Toast提示 ==========
  function showToast(msg) {
    if (_toastTimer) clearTimeout(_toastTimer);
    var existing = targetEl && targetEl.querySelector('#dbToast');
    if (existing) existing.remove();
    if (!targetEl) return;
    var toast = document.createElement('div');
    toast.id = 'dbToast';
    toast.className = 'db-toast';
    toast.textContent = msg;
    targetEl.appendChild(toast);
    requestAnimationFrame(function() { toast.classList.add('show'); });
    _toastTimer = setTimeout(function() {
      toast.classList.remove('show');
      setTimeout(function() { if (toast.parentNode) toast.remove(); }, 300);
    }, 2000);
  }

  // ========== 刷太快检测 ==========
  function checkSpeedWarn() {
    var now = Date.now();
    if (state.lastSubmitTime > 0) {
      var elapsed = now - state.lastSubmitTime;
      if (elapsed < 3000) {
        state.speedWarnCount++;
        if (state.speedWarnCount === 1) {
          showToast('慢一点，想想再答');
        } else if (state.speedWarnCount === 2) {
          showToast('刷太快了，仔细审题');
        } else if (state.speedWarnCount >= 3) {
          showToast('每题至少花3秒思考，质量比数量重要');
        }
      } else if (elapsed > 10000) {
        state.speedWarnCount = Math.max(0, state.speedWarnCount - 1);
      }
    }
    state.lastSubmitTime = now;
  }

  // ========== 渲染顶部栏 ==========
  function renderTopBar() {
    if (!targetEl || _destroyed) return;
    var html = '';
    html += '<div class="db-progress-wrap"><div class="db-progress-bar" id="dbProgressBar"></div></div>';
    html += '<div class="db-top-bar" id="dbTopBar">';
    html += '<div class="db-top-bar-left">';
    html += '<a class="db-back-btn" href="#/" onclick="event.preventDefault();window.location.hash=\'#/\';">';
    html += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
    html += '</a>';
    html += '<span class="db-top-bar-title">每日亿题</span>';
    html += '</div>';
    html += '<div class="db-top-bar-right">';
    html += '<div class="db-counter-badge" id="dbCounterBadge">';
    html += '<span>已刷</span><span class="db-counter-num" id="dbCounterNum">' + state.totalAnswered + '</span><span>题</span>';
    html += '</div>';
    html += '</div>';
    html += '</div>';

    var existing = targetEl.querySelector('#dbTopBar');
    if (existing) existing.remove();
    var existingProgress = targetEl.querySelector('.db-progress-wrap');
    if (existingProgress) existingProgress.remove();
    targetEl.insertAdjacentHTML('afterbegin', html);
    topBarEl = targetEl.querySelector('#dbTopBar');
  }

  // ========== 渲染右侧操作栏 ==========
  function renderActionBar(q) {
    var fid = 'fav-' + q.id;
    var isFav = state.favorites[q.id];
    var fb = state.feedback[q.id];
    var html = '';
    html += '<div class="db-action-bar">';
    // 收藏
    html += '<button class="db-action-btn db-fav-btn' + (isFav ? ' active' : '') + '" data-action="fav" data-qid="' + escapeHtml(q.id) + '" title="收藏">';
    html += '<svg viewBox="0 0 24 24" fill="' + (isFav ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
    html += '</button>';
    // 赞
    html += '<button class="db-action-btn db-like-btn' + (fb === 'like' ? ' active' : '') + '" data-action="like" data-qid="' + escapeHtml(q.id) + '" title="赞">';
    html += '<svg viewBox="0 0 24 24" fill="' + (fb === 'like' ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/></svg>';
    html += '</button>';
    // 踩
    html += '<button class="db-action-btn db-dislike-btn' + (fb === 'dislike' ? ' active' : '') + '" data-action="dislike" data-qid="' + escapeHtml(q.id) + '" title="踩">';
    html += '<svg viewBox="0 0 24 24" fill="' + (fb === 'dislike' ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z"/></svg>';
    html += '</button>';
    // 分享
    html += '<button class="db-action-btn db-share-btn" data-action="share" data-qid="' + escapeHtml(q.id) + '" title="分享">';
    html += '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>';
    html += '</button>';
    // 题目ID
    html += '<span class="db-qid">#' + escapeHtml(q.id) + '</span>';
    html += '</div>';
    return html;
  }

  // ========== 渲染单张题目卡片 ==========
  function renderQuestionCard(q, index) {
    var submitted = state.submittedMap[q.id];
    var answers = state.answeredMap[q.id] || {};
    var allAnswered = q.subQuestions.every(function(_, i) { return answers[i] !== undefined; });

    var html = '';
    html += '<div class="db-card" data-question-id="' + escapeHtml(q.id) + '" data-index="' + index + '">';
    html += '<div class="db-card-inner">';

    html += '<div class="db-card-header">';
    html += '<span class="db-card-num">' + (index + 1) + '</span>';
    if (q.subject) html += '<span class="db-card-subject">' + escapeHtml(q.subject) + '</span>';
    html += '</div>';

    html += '<div class="db-question-text">' + escapeHtml(q.question) + '</div>';

    html += '<div class="db-sub-list">';
    for (var i = 0; i < q.subQuestions.length; i++) {
      var sq = q.subQuestions[i];
      var userAnswer = answers[i];
      var correctAnswer = sq.answer;
      var itemCls = 'db-sub-item';
      var resultIcon = '';
      if (submitted) {
        itemCls += ' submitted';
        if (userAnswer === correctAnswer) { itemCls += ' result-correct'; resultIcon = '<span class="db-sub-result-icon">&#10003;</span>'; }
        else { itemCls += ' result-wrong'; resultIcon = '<span class="db-sub-result-icon">&#10007;</span>'; }
      }
      html += '<div class="' + itemCls + '" data-sub-idx="' + i + '">';
      html += '<div class="db-sub-head">';
      html += '<span class="db-sub-label">' + escapeHtml(sq.label) + '</span>';
      html += '<span class="db-sub-text">' + escapeHtml(sq.text) + '</span>';
      if (submitted && resultIcon) html += resultIcon;
      html += '</div>';
      html += '<div class="db-sub-toggle">';
      html += '<button class="db-tf-btn' + (userAnswer === true ? ' selected' : '') + '" data-value="true" data-sub-idx="' + i + '">正确</button>';
      html += '<button class="db-tf-btn' + (userAnswer === false ? ' selected' : '') + '" data-value="false" data-sub-idx="' + i + '">错误</button>';
      html += '</div></div>';
    }
    html += '</div>';

    html += '<button class="db-submit-btn" data-action="submit" data-card-idx="' + index + '"' + (allAnswered && !submitted ? '' : ' disabled') + '>';
    html += submitted ? '已提交' : '提交判断';
    html += '</button>';

    if (submitted) {
      var correctCount = 0;
      for (var j = 0; j < q.subQuestions.length; j++) {
        if (answers[j] === q.subQuestions[j].answer) correctCount++;
      }
      var totalSub = q.subQuestions.length;
      var allCorrect = correctCount === totalSub;
      var allWrong = correctCount === 0;
      var summaryCls = 'db-result-summary';
      var summaryIcon = '', summaryText = '';
      if (allCorrect) { summaryCls += ' all-correct'; summaryIcon = '\u2713'; summaryText = '全部正确 ' + correctCount + '/' + totalSub; }
      else if (allWrong) { summaryCls += ' all-wrong'; summaryIcon = '\u2717'; summaryText = '全部错误 ' + correctCount + '/' + totalSub; }
      else { summaryCls += ' partial'; summaryIcon = '\u25D0'; summaryText = '部分正确 ' + correctCount + '/' + totalSub; }

      html += '<div class="db-result">';
      html += '<div class="' + summaryCls + '"><span class="db-result-icon">' + summaryIcon + '</span><span>' + summaryText + '</span></div>';
      if (q.explanation) {
        html += '<div class="db-explanation"><div class="db-explanation-title">解析</div><div class="db-explanation-text">' + escapeHtml(q.explanation) + '</div></div>';
      }
      html += '<div class="db-swipe-hint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg><span>上滑下一题</span></div>';
      html += '</div>';
    }

    html += '</div>';
    // 右侧操作栏
    html += renderActionBar(q);
    html += '</div>';
    return html;
  }

  function renderLoadingCard() {
    return '<div class="db-loading-card"><div class="db-loading-content"><div class="db-spinner"></div><span>加载题目中...</span></div></div>';
  }

  function renderEndCard() {
    var accuracy = state.totalSubQuestions > 0 ? Math.round(state.totalCorrect / state.totalSubQuestions * 100) : 0;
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
    if (state.isLoading) html += renderLoadingCard();
    else if (!state.hasMore && state.questions.length > 0) html += renderEndCard();
    else if (state.error && state.questions.length === 0) html += renderErrorCard();
    else if (state.questions.length === 0) html += renderLoadingCard();
    pageEl.innerHTML = html;
    setupScrollObserver();
    updateCounter();
  }

  // ========== 更新计数器 ==========
  function updateCounter() {
    var numEl = targetEl && targetEl.querySelector('#dbCounterNum');
    if (numEl) numEl.textContent = state.totalAnswered;
  }

  function pulseCounter() {
    var badge = targetEl && targetEl.querySelector('#dbCounterBadge');
    if (badge) { badge.classList.remove('pulse'); void badge.offsetWidth; badge.classList.add('pulse'); }
  }

  // ========== 事件委托 ==========
  function setupGlobalDelegation() {
    if (!pageEl || _destroyed) return;
    pageEl.removeEventListener('click', globalClickHandler);
    pageEl.addEventListener('click', globalClickHandler);
  }

  function globalClickHandler(e) {
    var target = e.target;
    if (target.classList.contains('db-tf-btn')) { handleTFClickDelegated(target); return; }
    if (target.hasAttribute('data-action')) {
      var action = target.getAttribute('data-action');
      if (action === 'submit') { handleSubmitDelegated(target); return; }
      if (action === 'retry') { e.preventDefault(); handleRetry(); return; }
      if (action === 'fav') { handleFav(target); return; }
      if (action === 'like') { handleFeedback(target, 'like'); return; }
      if (action === 'dislike') { handleFeedback(target, 'dislike'); return; }
      if (action === 'share') { handleShare(target); return; }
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

    if (!state.answeredMap[q.id]) state.answeredMap[q.id] = {};
    state.answeredMap[q.id][subIdx] = value;

    var subItem = btn.closest('.db-sub-item');
    if (subItem) {
      var trueBtn = subItem.querySelector('.db-tf-btn[data-value="true"]');
      var falseBtn = subItem.querySelector('.db-tf-btn[data-value="false"]');
      if (trueBtn) trueBtn.classList.remove('selected');
      if (falseBtn) falseBtn.classList.remove('selected');
    }
    btn.classList.add('selected');

    var answers = state.answeredMap[q.id];
    var allAnswered = q.subQuestions.every(function(_, k) { return answers[k] !== undefined; });
    var submitBtn = cardEl.querySelector('.db-submit-btn');
    if (submitBtn && allAnswered) { submitBtn.disabled = false; submitBtn.textContent = '提交判断'; }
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
    if (state.submittedMap[q.id]) return;

    checkSpeedWarn();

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

    if (typeof window.recordDailyCheckIn === 'function') { try { window.recordDailyCheckIn(); } catch(e) {} }
    if (typeof window.checkAchievement === 'function') { try { window.checkAchievement('practice', 1); } catch(e) {} }

    cardEl.outerHTML = renderQuestionCard(q, cardIdx);

    setTimeout(function() {
      if (_destroyed || !pageEl) return;
      var newCard = pageEl.querySelector('.db-card[data-index="' + cardIdx + '"]');
      if (newCard) {
        var result = newCard.querySelector('.db-result');
        if (result) result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 150);
  }

  // ========== 收藏 ==========
  function handleFav(btn) {
    var qid = btn.dataset.qid;
    if (state.favorites[qid]) {
      delete state.favorites[qid];
      btn.classList.remove('active');
      var svg = btn.querySelector('svg');
      if (svg) svg.setAttribute('fill', 'none');
    } else {
      state.favorites[qid] = true;
      btn.classList.add('active');
      var svg2 = btn.querySelector('svg');
      if (svg2) svg2.setAttribute('fill', 'currentColor');
      showToast('已收藏');
    }
    saveState();
  }

  // ========== 赞/踩反馈 ==========
  function handleFeedback(btn, type) {
    var qid = btn.dataset.qid;
    // 切换：再次点击取消
    if (state.feedback[qid] === type) {
      delete state.feedback[qid];
      btn.classList.remove('active');
      var svg = btn.querySelector('svg');
      if (svg) svg.setAttribute('fill', 'none');
      // 同时取消另一边的active
      var cardEl = btn.closest('.db-card');
      if (cardEl) {
        var other = cardEl.querySelector('.db-action-btn[data-action="' + (type === 'like' ? 'dislike' : 'like') + '"]');
        if (other) other.classList.remove('active');
        var otherSvg = other && other.querySelector('svg');
        if (otherSvg) otherSvg.setAttribute('fill', 'none');
      }
    } else {
      state.feedback[qid] = type;
      btn.classList.add('active');
      var svg2 = btn.querySelector('svg');
      if (svg2) svg2.setAttribute('fill', 'currentColor');
      // 取消另一边
      var cardEl2 = btn.closest('.db-card');
      if (cardEl2) {
        var other2 = cardEl2.querySelector('.db-action-btn[data-action="' + (type === 'like' ? 'dislike' : 'like') + '"]');
        if (other2) { other2.classList.remove('active'); var os = other2.querySelector('svg'); if (os) os.setAttribute('fill', 'none'); }
      }
      showToast(type === 'like' ? '感谢反馈' : '已记录');
    }
    saveState();
  }

  // ========== 分享 ==========
  function handleShare(btn) {
    var qid = btn.dataset.qid;
    var url = window.location.origin + window.location.pathname + '#/daily-billion?q=' + qid;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function() {
        showToast('链接已复制');
      }).catch(function() {
        showToast('分享链接: ' + url);
      });
    } else {
      showToast('分享链接: ' + url);
    }
  }

  // ========== 滚动监听（懒加载） ==========
  function setupScrollObserver() {
    if (!pageEl || _destroyed) return;
    if (scrollObserver) { scrollObserver.disconnect(); scrollObserver = null; }
    var cards = pageEl.querySelectorAll('.db-card');
    if (cards.length === 0) return;
    var preloadIdx = Math.max(0, cards.length - 3);
    var preloadCard = cards[preloadIdx];
    if (preloadCard && state.hasMore && !state.isLoading) {
      scrollObserver = new IntersectionObserver(function(entries) {
        if (entries[0].isIntersecting && state.hasMore && !state.isLoading) lazyLoadMore();
      }, { root: pageEl, threshold: 0.1 });
      scrollObserver.observe(preloadCard);
    }
  }

  async function lazyLoadMore() {
    if (state.isLoading || !state.hasMore || _destroyed) return;
    if (scrollObserver) { scrollObserver.disconnect(); scrollObserver = null; }
    var oldLen = state.questions.length;
    await loadQuestions(3);
    if (_destroyed) return;
    if (state.questions.length > oldLen) {
      var loadingCard = pageEl.querySelector('.db-loading-card');
      var endCard = pageEl.querySelector('.db-end-card');
      if (loadingCard) {
        var newHtml = '';
        for (var i = oldLen; i < state.questions.length; i++) newHtml += renderQuestionCard(state.questions[i], i);
        if (state.isLoading) newHtml += renderLoadingCard();
        else if (!state.hasMore) newHtml += renderEndCard();
        loadingCard.insertAdjacentHTML('beforebegin', newHtml);
        loadingCard.remove();
      } else if (endCard) {
        endCard.remove();
        var newHtml2 = '';
        for (var j = oldLen; j < state.questions.length; j++) newHtml2 += renderQuestionCard(state.questions[j], j);
        if (state.isLoading) newHtml2 += renderLoadingCard();
        else if (!state.hasMore) newHtml2 += renderEndCard();
        else newHtml2 += renderLoadingCard();
        pageEl.insertAdjacentHTML('beforeend', newHtml2);
      } else {
        var newHtml3 = '';
        for (var k = oldLen; k < state.questions.length; k++) newHtml3 += renderQuestionCard(state.questions[k], k);
        if (!state.hasMore && !state.isLoading) newHtml3 += renderEndCard();
        else if (state.isLoading || state.hasMore) newHtml3 += renderLoadingCard();
        pageEl.insertAdjacentHTML('beforeend', newHtml3);
      }
      setupScrollObserver();
    }
  }

  // ========== 触摸滑动 ==========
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
    if (dt > 500 || Math.abs(dy) < 50) return;
    if (e.target.closest('.db-tf-btn') || e.target.closest('.db-submit-btn') || e.target.closest('.db-retry-btn') || e.target.closest('.db-action-btn')) return;
    if (dy < 0) scrollToNextCard();
    else scrollToPrevCard();
  }

  // ========== 重试 ==========
  function handleRetry() { resetState(); initDailyBillionCore(); }

  function resetState() {
    state.questions = [];
    state.loadedIds = {};
    state.totalAnswered = 0;
    state.totalCorrect = 0;
    state.totalSubQuestions = 0;
    state.isLoading = false;
    state.hasMore = true;
    state.totalPoolSize = 0;
    state.answeredMap = {};
    state.submittedMap = {};
    state.favorites = {};
    state.feedback = {};
    state.error = null;
    state.usingFallback = false;
    state.lastSubmitTime = 0;
    state.speedWarnCount = 0;
    if (scrollObserver) { scrollObserver.disconnect(); scrollObserver = null; }
    if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = null; }
    if (_progressTimer) { clearInterval(_progressTimer); _progressTimer = null; }
    try { localStorage.removeItem('bioquest_billion_v3'); } catch(e) {}
  }

  // ========== 状态持久化 ==========
  var _saveTimer = null;
  function saveState() {
    if (_saveTimer) clearTimeout(_saveTimer);
    _saveTimer = setTimeout(function() {
      _saveTimer = null;
      try {
        var data = {
          totalAnswered: state.totalAnswered,
          totalCorrect: state.totalCorrect,
          totalSubQuestions: state.totalSubQuestions,
          answeredMap: state.answeredMap,
          submittedMap: state.submittedMap,
          favorites: state.favorites,
          feedback: state.feedback
        };
        localStorage.setItem('bioquest_billion_v3', JSON.stringify(data));
      } catch(e) {}
    }, 300);
  }

  function loadPersistedState() {
    try {
      var raw = localStorage.getItem('bioquest_billion_v3');
      if (!raw) return;
      var data = JSON.parse(raw);
      if (data.totalAnswered !== undefined) state.totalAnswered = data.totalAnswered;
      if (data.totalCorrect !== undefined) state.totalCorrect = data.totalCorrect;
      if (data.totalSubQuestions !== undefined) state.totalSubQuestions = data.totalSubQuestions;
      if (data.answeredMap) state.answeredMap = data.answeredMap;
      if (data.submittedMap) state.submittedMap = data.submittedMap;
      if (data.favorites) state.favorites = data.favorites;
      if (data.feedback) state.feedback = data.feedback;
    } catch(e) {}
  }

  // ========== 键盘快捷键 ==========
  function handleKeyDown(e) {
    if (!pageEl || _destroyed) return;
    if (!targetEl || !document.body.contains(targetEl)) return;
    if (!pageEl.closest('body')) return;
    var activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.isContentEditable)) return;
    if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); scrollToNextCard(); }
    else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); scrollToPrevCard(); }
  }

  function scrollToNextCard() {
    if (!pageEl || _destroyed) return;
    var cards = pageEl.querySelectorAll('.db-card');
    if (cards.length === 0) return;
    var currentIdx = -1;
    for (var i = 0; i < cards.length; i++) {
      var rect = cards[i].getBoundingClientRect();
      if (rect.top >= -50 && rect.top < window.innerHeight * 0.6) { currentIdx = i; break; }
    }
    if (currentIdx === -1) currentIdx = 0;
    var nextIdx = Math.min(currentIdx + 1, cards.length - 1);
    if (nextIdx !== currentIdx) cards[nextIdx].scrollIntoView({ behavior: 'instant' });
  }

  function scrollToPrevCard() {
    if (!pageEl || _destroyed) return;
    var cards = pageEl.querySelectorAll('.db-card');
    if (cards.length === 0) return;
    var currentIdx = -1;
    for (var i = 0; i < cards.length; i++) {
      var rect = cards[i].getBoundingClientRect();
      if (rect.top >= -50 && rect.top < window.innerHeight * 0.6) { currentIdx = i; break; }
    }
    if (currentIdx === -1) currentIdx = 0;
    var prevIdx = Math.max(currentIdx - 1, 0);
    if (prevIdx !== currentIdx) cards[prevIdx].scrollIntoView({ behavior: 'instant' });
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

    if (state.questions.length > 0) {
      var firstUnsubmittedIdx = -1;
      for (var i = 0; i < state.questions.length; i++) {
        if (!state.submittedMap[state.questions[i].id]) { firstUnsubmittedIdx = i; break; }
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
    if (targetEl) { saveState(); destroy(); }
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
    if (scrollObserver) { scrollObserver.disconnect(); scrollObserver = null; }
    if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = null; }
    if (_progressTimer) { clearInterval(_progressTimer); _progressTimer = null; }
    if (_toastTimer) { clearTimeout(_toastTimer); _toastTimer = null; }
    try {
      var data = {
        totalAnswered: state.totalAnswered,
        totalCorrect: state.totalCorrect,
        totalSubQuestions: state.totalSubQuestions,
        answeredMap: state.answeredMap,
        submittedMap: state.submittedMap,
        favorites: state.favorites,
        feedback: state.feedback
      };
      localStorage.setItem('bioquest_billion_v3', JSON.stringify(data));
    } catch(e) {}
    if (targetEl) { targetEl.innerHTML = ''; targetEl.style.cssText = ''; }
    pageEl = null;
    topBarEl = null;
    targetEl = null;
    _sbClient = null;
    _touchStartY = 0;
    _touchStartTime = 0;
  }

  window.initDailyBillion = function(target) { init(target); };

  function checkAutoInit() {
    if (document.readyState === 'loading') return;
    var hash = window.location.hash.slice(1);
    if (hash === '/daily-billion' || hash.startsWith('/daily-billion')) {
      var main = document.getElementById('app-main') || document.getElementById('page-content');
      if (main && !targetEl) init(main);
    }
  }

  if (document.readyState !== 'loading') checkAutoInit();

  window.addEventListener('hashchange', function() {
    var hash = window.location.hash.slice(1);
    if (hash === '/daily-billion' || hash.startsWith('/daily-billion')) {
      var main = document.getElementById('app-main') || document.getElementById('page-content');
      if (main && !targetEl) init(main);
    } else if (targetEl) { saveState(); destroy(); }
  });

})();