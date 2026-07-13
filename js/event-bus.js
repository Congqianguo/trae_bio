/**
 * ============================================================
 * BioQuest v3.1 — EventBus + 动作协议（T0-1/T0-2）
 * 让 AI 老师能主动操作任意 UI 模块
 * 纯前端零依赖，参考 OpenMAIC 多智能体课堂范式
 * ============================================================
 */

(function () {
  'use strict';

  if (window.BioQuestEventBus) return; // 防止重复加载

  /**
   * 简易事件总线
   * on(event, fn) 订阅，off(event, fn) 取消，emit(event, ...args) 触发
   */
  var listeners = {};

  function on(event, fn) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(fn);
    return function () { off(event, fn); };
  }

  function off(event, fn) {
    if (!listeners[event]) return;
    listeners[event] = listeners[event].filter(function (f) { return f !== fn; });
  }

  function emit(event) {
    var args = Array.prototype.slice.call(arguments, 1);
    var fns = listeners[event];
    if (!fns) return;
    // 复制一份避免订阅中修改数组
    fns.slice().forEach(function (fn) {
      try { fn.apply(null, args); }
      catch (e) { console.error('[EventBus] 订阅者执行出错:', event, e); }
    });
  }

  /**
   * 动作类型常量（与 PRD §5.2 协议一致）
   * AI 老师输出 [ACTION:type:param] 标签 → 解析为动作 → 派发到对应模块
   */
  var ACTION = {
    // 可视化模块
    HIGHLIGHT_ANIMATION_STEP: 'highlight_animation_step',  // [ACTION:highlight_animation_step:module:step]
    HIGHLIGHT_KG_NODE:        'highlight_kg_node',          // [ACTION:highlight_kg_node:nodeId]
    HIGHLIGHT_KG_SUBGRAPH:    'highlight_kg_subgraph',      // [ACTION:highlight_kg_subgraph:nodeId1,nodeId2,...]
    LAB_RUN_STEP:             'lab_run_step',               // [ACTION:lab_run_step:experimentId:stepIndex]
    LAB_SET_PARAM:            'lab_set_param',              // [ACTION:lab_set_param:experimentId:param:value]
    OPEN_3D:                  'open_3d',                    // [ACTION:open_3d:modelId:cameraTarget]
    // 交互模块
    WHITEBOARD_DRAW:          'whiteboard_draw',            // [ACTION:whiteboard_draw:json_commands]
    WHITEBOARD_CLEAR:         'whiteboard_clear',
    SANDBOX_SET_CODE:         'sandbox_set_code',           // [ACTION:sandbox_set_code:template_id]
    SANDBOX_RUN:              'sandbox_run',
    QUIZ_PUSH:                'quiz_push',                  // [ACTION:quiz_push:questionId1,questionId2,...]
    // 多模态
    TTS_SPEAK:                'tts_speak',                  // [ACTION:tts_speak:text]
    TTS_PAUSE:                'tts_pause',
    // 导航
    NAVIGATE:                 'navigate'                    // [ACTION:navigate:/route]
  };

  /**
   * 动作标签正则
   * 形如 [ACTION:highlight_kg_node:photosynthesis]
   *      [ACTION:whiteboard_draw:{"op":"draw_dna","x":100}]
   *      [ACTION:quiz_push:q1,q2,q3]
   */
  var ACTION_REGEX = /\[ACTION:([a-z_]+):([^\]]*)\]/gi;

  /**
   * 解析 AI 老师输出文本，拆分为 { text: 纯文本, actions: [动作] }
   * @param {string} raw - LLM 原始输出
   * @returns {{text: string, actions: Array<{type:string, param:string}>}}
   */
  function parseTeacherOutput(raw) {
    if (!raw || typeof raw !== 'string') return { text: '', actions: [] };
    var actions = [];
    var text = raw.replace(ACTION_REGEX, function (match, type, param) {
      actions.push({ type: type.toLowerCase(), param: param.trim() });
      return ''; // 从文本中移除动作标签（不朗读）
    });
    // 清理多余空行
    text = text.replace(/\n{3,}/g, '\n\n').trim();
    return { text: text, actions: actions };
  }

  /**
   * 执行一组动作（派发到 EventBus）
   * @param {Array} actions - parseTeacherOutput 返回的 actions
   */
  function dispatchActions(actions) {
    if (!actions || !actions.length) return;
    actions.forEach(function (action) {
      var type = action.type;
      var param = action.param;

      switch (type) {
        case ACTION.HIGHLIGHT_ANIMATION_STEP: {
          // param: "module:step"
          var parts = param.split(':');
          emit(ACTION.HIGHLIGHT_ANIMATION_STEP, parts[0], parseInt(parts[1] || '0', 10));
          break;
        }
        case ACTION.HIGHLIGHT_KG_NODE:
          emit(ACTION.HIGHLIGHT_KG_NODE, param);
          break;
        case ACTION.HIGHLIGHT_KG_SUBGRAPH:
          emit(ACTION.HIGHLIGHT_KG_SUBGRAPH, param.split(',').map(function (s) { return s.trim(); }));
          break;
        case ACTION.LAB_RUN_STEP: {
          var lp = param.split(':');
          emit(ACTION.LAB_RUN_STEP, lp[0], parseInt(lp[1] || '0', 10));
          break;
        }
        case ACTION.LAB_SET_PARAM: {
          var lpp = param.split(':');  // experimentId:param:value
          emit(ACTION.LAB_SET_PARAM, lpp[0], lpp[1], parseFloat(lpp[2] || '0'));
          break;
        }
        case ACTION.OPEN_3D:
          emit(ACTION.OPEN_3D, param);
          break;
        case ACTION.WHITEBOARD_DRAW:
          // param 是 JSON 命令字符串
          try {
            var cmds = JSON.parse(param);
            emit(ACTION.WHITEBOARD_DRAW, cmds);
          } catch (e) {
            console.warn('[EventBus] whiteboard_draw JSON 解析失败:', e.message, param);
          }
          break;
        case ACTION.WHITEBOARD_CLEAR:
          emit(ACTION.WHITEBOARD_CLEAR);
          break;
        case ACTION.SANDBOX_SET_CODE:
          emit(ACTION.SANDBOX_SET_CODE, param);
          break;
        case ACTION.SANDBOX_RUN:
          emit(ACTION.SANDBOX_RUN);
          break;
        case ACTION.QUIZ_PUSH:
          emit(ACTION.QUIZ_PUSH, param.split(',').map(function (s) { return s.trim(); }));
          break;
        case ACTION.TTS_SPEAK:
          emit(ACTION.TTS_SPEAK, param);
          break;
        case ACTION.TTS_PAUSE:
          emit(ACTION.TTS_PAUSE);
          break;
        case ACTION.NAVIGATE:
          emit(ACTION.NAVIGATE, param);
          break;
        default:
          console.warn('[EventBus] 未知动作类型:', type);
      }
    });
  }

  window.BioQuestEventBus = {
    on: on,
    off: off,
    emit: emit,
    ACTION: ACTION,
    parseTeacherOutput: parseTeacherOutput,
    dispatchActions: dispatchActions
  };

})();
