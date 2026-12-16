(function (global) {
  'use strict';

  const ZDS = (global.ZDS = global.ZDS || {});
  const U = ZDS.utils;
  const ov = U.ov;

  const STORAGE_STATS_KEY = 'zds_trener_stats_v1';
  const STORAGE_THEME_KEY = 'zds_trener_theme_v1';

  // Posbírej všechny generátory s metadaty (topic, category)
  function buildRegistry() {
    const raw = []
      .concat(ZDS.THEORY_BANK || [])
      .concat(ZDS.CALC_LOGIC || [])
      .concat(ZDS.CALC_NUMBERS || [])
      .concat(ZDS.CALC_ADVANCED || [])
      .concat(ZDS.EXTRA_EXAM || []);

    return raw.map((fn) => {
      const sample = fn();
      return {
        fn: fn,
        id: sample.id,
        topic: sample.topic,
        category: sample.category
      };
    });
  }

  const REGISTRY = buildRegistry();

  const state = {
    mode: 'infinite', // 'infinite' | 'exam'
    category: 'all',  // 'all' | 'theory' | 'calc'
    selectedTopics: new Set(ZDS.TOPICS.map((t) => t.id)),
    recentIds: [],
    currentInf: null, // { q, genFn, submitted, isCorrect, showHint, showExp, userAnswer }
    stats: loadStats(),
    exam: {
      active: false,
      finished: false,
      count: 15,
      items: [], // [{ q, genFn, userAnswer, isCorrect, showHint }]
      currentIndex: 0,
      startTime: 0,
      timerId: null
    }
  };

  function defaultStats() {
    const byTopic = {};
    ZDS.TOPICS.forEach((t) => {
      byTopic[t.id] = { total: 0, correct: 0, wrong: 0 };
    });
    return { total: 0, correct: 0, wrong: 0, streak: 0, bestStreak: 0, byTopic };
  }

  function loadStats() {
    try {
      const raw = localStorage.getItem(STORAGE_STATS_KEY);
      if (!raw) return defaultStats();
      const parsed = JSON.parse(raw);
      const base = defaultStats();
      base.total = Number(parsed.total) || 0;
      base.correct = Number(parsed.correct) || 0;
      base.wrong = Number(parsed.wrong) || 0;
      base.streak = Number(parsed.streak) || 0;
      base.bestStreak = Number(parsed.bestStreak) || 0;
      if (parsed.byTopic) {
        for (const k of Object.keys(base.byTopic)) {
          if (parsed.byTopic[k]) {
            base.byTopic[k] = {
              total: Number(parsed.byTopic[k].total) || 0,
              correct: Number(parsed.byTopic[k].correct) || 0,
              wrong: Number(parsed.byTopic[k].wrong) || 0
            };
          }
        }
      }
      return base;
    } catch (e) {
      return defaultStats();
    }
  }

  function saveStats() {
    try {
      localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(state.stats));
    } catch (e) {}
  }

  function getFilteredEntries() {
    return REGISTRY.filter((entry) => {
      if (!state.selectedTopics.has(entry.topic)) return false;
      if (state.category !== 'all' && entry.category !== state.category) return false;
      return true;
    });
  }

  function pickNextGenerator() {
    const pool = getFilteredEntries();
    if (pool.length === 0) return null;

    // Anti-repeat: upřednostni generátory, jejichž id není v recentIds
    let candidates = pool.filter((e) => !state.recentIds.includes(e.id));
    if (candidates.length === 0) {
      candidates = pool;
    }
    const chosen = U.choice(candidates);
    state.recentIds.push(chosen.id);
    if (state.recentIds.length > Math.min(8, Math.max(2, pool.length - 1))) {
      state.recentIds.shift();
    }
    return chosen.fn;
  }

  function topicName(topicId) {
    const found = ZDS.TOPICS.find((t) => t.id === topicId);
    return found ? found.short : topicId;
  }

  // ==================== RENDER TRACKER & FILTERS ====================
  function renderFilters() {
    const grid = document.getElementById('topics-grid');
    grid.innerHTML = '';
    ZDS.TOPICS.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topic-chip' + (state.selectedTopics.has(t.id) ? ' active' : '');
      btn.dataset.topic = t.id;
      btn.innerHTML = `<span class="chip-dot"></span><span>${t.short}</span>`;
      btn.addEventListener('click', () => {
        if (state.selectedTopics.has(t.id)) state.selectedTopics.delete(t.id);
        else state.selectedTopics.add(t.id);
        renderFilters();
        if (state.mode === 'infinite') loadNextInfiniteQuestion();
      });
      grid.appendChild(btn);
    });
  }

  function renderTracker() {
    const s = state.stats;
    document.getElementById('stat-total').textContent = s.total;
    document.getElementById('stat-correct').textContent = s.correct;
    document.getElementById('stat-wrong').textContent = s.wrong;
    document.getElementById('stat-rate').textContent = s.total > 0 ? `${Math.round((s.correct / s.total) * 100)}%` : '–';
    document.getElementById('stat-streak').textContent = s.streak;

    const drawer = document.getElementById('topic-stats-drawer');
    if (!drawer.classList.contains('hidden')) {
      drawer.innerHTML = ZDS.TOPICS.map((t) => {
        const ts = s.byTopic[t.id] || { total: 0, correct: 0, wrong: 0 };
        const pct = ts.total > 0 ? Math.round((ts.correct / ts.total) * 100) + '%' : '–';
        return `<div class="topic-stat-row">
          <span>${t.short}</span>
          <span class="mono"><strong>${ts.correct}</strong>/${ts.total} (${pct})</span>
        </div>`;
      }).join('');
    }
  }

  // ==================== QUESTION RENDERING & EVALUATION ====================
  function renderQuestionBody(container, q, opts) {
    // opts: { submitted, showHint, showExp, userAnswer, prefixId, onAnswerChange }
    const submitted = !!opts.submitted;
    const ua = opts.userAnswer || {};
    const prefix = opts.prefixId || 'q';

    let html = `
      <div class="q-meta">
        <div class="q-badges">
          <span class="badge badge-topic">${topicName(q.topic)}</span>
          <span class="badge ${q.category === 'theory' ? 'badge-theory' : 'badge-calc'}">
            ${q.category === 'theory' ? '📚 Teorie' : '🧮 Výpočet'}
          </span>
        </div>
      </div>
      <h2 class="q-title">${q.title}</h2>
      <div class="q-prompt">${q.promptHtml}</div>
    `;

    if (q.type === 'mcq' || q.type === 'multi') {
      const inputType = q.type === 'mcq' ? 'radio' : 'checkbox';
      const selectedIds = new Set(Array.isArray(ua.selected) ? ua.selected : []);
      html += `<div class="options-list" role="${q.type === 'mcq' ? 'radiogroup' : 'group'}">`;
      q.options.forEach((opt, idx) => {
        const isSel = selectedIds.has(opt.id);
        let cls = 'option-item';
        if (isSel) cls += ' selected';
        if (submitted) {
          cls += ' disabled';
          if (opt.isCorrect && isSel) cls += ' opt-correct';
          else if (!opt.isCorrect && isSel) cls += ' opt-wrong';
          else if (opt.isCorrect && !isSel) cls += ' opt-missed';
        }
        const mark = submitted
          ? (opt.isCorrect ? ' <span class="mono" style="color:var(--ok);font-weight:800;">✓</span>' : (isSel ? ' <span class="mono" style="color:var(--err);font-weight:800;">✕</span>' : ''))
          : '';
        html += `<label class="${cls}">
          <input type="${inputType}" name="${prefix}-opt" value="${escapeAttr(opt.id)}" ${isSel ? 'checked' : ''} ${submitted ? 'disabled' : ''}>
          <span class="option-label">${opt.html}${mark}</span>
        </label>`;
      });
      html += '</div>';
    } else if (q.type === 'input') {
      const val = ua.text || '';
      let cls = 'text-input';
      if (submitted) cls += q.check(val) ? ' input-ok' : ' input-err';
      html += `<div class="input-row">
        ${q.prefixHtml ? `<span class="mono">${q.prefixHtml}</span>` : ''}
        <input id="${prefix}-input" class="${cls}" type="text" value="${escapeAttr(val)}" placeholder="${escapeAttr(q.placeholder || 'Odpověď...')}" ${submitted ? 'disabled' : ''} autocomplete="off" spellcheck="false">
        ${q.suffixHtml ? `<span class="mono">${q.suffixHtml}</span>` : ''}
        ${submitted && !q.check(val) ? `<span class="field-feedback ok">Správně: ${escapeHtml(q.expectedDisplay)}</span>` : ''}
      </div>`;
    } else if (q.type === 'fields') {
      const vals = ua.fields || {};
      html += '<div class="fields-grid">';
      q.fields.forEach((f) => {
        const v = vals[f.key] || '';
        const ok = submitted ? f.check(v) : false;
        let cls = 'text-input';
        if (submitted) cls += ok ? ' input-ok' : ' input-err';
        html += `<div class="field-row">
          <label class="field-label" for="${prefix}-f-${f.key}">${f.labelHtml}</label>
          ${f.prefix ? `<span class="mono">${f.prefix}</span>` : ''}
          <input id="${prefix}-f-${f.key}" data-field-key="${f.key}" class="${cls}" type="text" value="${escapeAttr(v)}" placeholder="${escapeAttr(f.placeholder || '')}" ${submitted ? 'disabled' : ''} autocomplete="off" spellcheck="false">
          ${f.suffix ? `<span class="mono">${f.suffix}</span>` : ''}
          ${submitted ? (ok
            ? `<span class="field-feedback ok">✓</span>`
            : `<span class="field-feedback err">✕ (správně: ${escapeHtml(f.expectedDisplay)})</span>`) : ''}
        </div>`;
      });
      html += '</div>';
    } else if (q.type === 'selects') {
      const vals = ua.selects || {};
      let rendered = q.templateHtml;
      Object.keys(q.selects).forEach((key) => {
        const selObj = q.selects[key];
        const curVal = vals[key] || '';
        const ok = submitted ? curVal === selObj.correct : false;
        let cls = 'inline-select';
        if (submitted) cls += ok ? ' input-ok' : ' input-err';
        let optHtml = `<option value="">-- vyberte --</option>`;
        selObj.options.forEach((o) => {
          optHtml += `<option value="${escapeAttr(o)}" ${curVal === o ? 'selected' : ''}>${escapeHtml(o)}</option>`;
        });
        const selTag = `<select class="${cls}" data-select-key="${key}" ${submitted ? 'disabled' : ''}>${optHtml}</select>${submitted && !ok ? `<span class="field-feedback ok">[${escapeHtml(selObj.correct)}]</span>` : ''}`;
        rendered = rendered.replace(`{{${key}}}`, selTag);
      });
      html += `<div class="selects-box">${rendered}</div>`;
    }

    container.innerHTML = html;

    // Bind input listeners so state is always up to date
    if (!submitted) {
      if (q.type === 'mcq' || q.type === 'multi') {
        container.querySelectorAll(`input[name="${prefix}-opt"]`).forEach((inp) => {
          inp.addEventListener('change', () => {
            const checked = Array.from(container.querySelectorAll(`input[name="${prefix}-opt"]:checked`)).map((el) => el.value);
            opts.onAnswerChange({ selected: checked });
            container.querySelectorAll('.option-item').forEach((lbl) => {
              const box = lbl.querySelector('input');
              lbl.classList.toggle('selected', box.checked);
            });
          });
        });
      } else if (q.type === 'input') {
        const el = container.querySelector(`#${prefix}-input`);
        if (el) {
          el.addEventListener('input', () => opts.onAnswerChange({ text: el.value }));
        }
      } else if (q.type === 'fields') {
        const map = Object.assign({}, ua.fields || {});
        container.querySelectorAll('[data-field-key]').forEach((el) => {
          el.addEventListener('input', () => {
            map[el.dataset.fieldKey] = el.value;
            opts.onAnswerChange({ fields: Object.assign({}, map) });
          });
        });
      } else if (q.type === 'selects') {
        const map = Object.assign({}, ua.selects || {});
        container.querySelectorAll('[data-select-key]').forEach((el) => {
          el.addEventListener('change', () => {
            map[el.dataset.selectKey] = el.value;
            opts.onAnswerChange({ selects: Object.assign({}, map) });
          });
        });
      }
    }
  }

  function evaluateQuestion(q, ua) {
    ua = ua || {};
    if (q.type === 'mcq') {
      const sel = (ua.selected && ua.selected[0]) || null;
      if (!sel) return false;
      const opt = q.options.find((o) => o.id === sel);
      return !!(opt && opt.isCorrect);
    }
    if (q.type === 'multi') {
      const selSet = new Set(ua.selected || []);
      if (selSet.size === 0) return false;
      return q.options.every((o) => (o.isCorrect ? selSet.has(o.id) : !selSet.has(o.id)));
    }
    if (q.type === 'input') {
      return q.check(ua.text || '');
    }
    if (q.type === 'fields') {
      const fMap = ua.fields || {};
      return q.fields.every((f) => f.check(fMap[f.key] || ''));
    }
    if (q.type === 'selects') {
      const sMap = ua.selects || {};
      return Object.keys(q.selects).every((k) => sMap[k] === q.selects[k].correct);
    }
    return false;
  }

  function hasAnyAnswer(q, ua) {
    ua = ua || {};
    if (q.type === 'mcq' || q.type === 'multi') return Array.isArray(ua.selected) && ua.selected.length > 0;
    if (q.type === 'input') return (ua.text || '').trim().length > 0;
    if (q.type === 'fields') {
      const fMap = ua.fields || {};
      return q.fields.some((f) => (fMap[f.key] || '').trim().length > 0);
    }
    if (q.type === 'selects') {
      const sMap = ua.selects || {};
      return Object.keys(q.selects).some((k) => Boolean(sMap[k]));
    }
    return false;
  }

  // ==================== INFINITE MODE ====================
  function loadNextInfiniteQuestion(forcedFn) {
    const card = document.getElementById('infinite-question-card');
    const genFn = forcedFn || pickNextGenerator();
    if (!genFn) {
      state.currentInf = null;
      card.innerHTML = `<div class="feedback-banner err">
        <div class="feedback-head">Žádné úlohy neodpovídají zvolenému filtru</div>
        <p style="margin:0;">Vyberte alespoň jedno téma nebo změňte filtr typu úloh (Teorie / Výpočty).</p>
      </div>`;
      return;
    }

    const q = genFn();
    state.currentInf = {
      q: q,
      genFn: genFn,
      submitted: false,
      isCorrect: false,
      showHint: false,
      showExp: false,
      userAnswer: {}
    };
    renderInfiniteCard();

    // Focus first text input if present
    const firstInput = card.querySelector('input[type="text"]');
    if (firstInput) firstInput.focus();
  }

  function renderInfiniteCard() {
    const cur = state.currentInf;
    if (!cur) return;
    const card = document.getElementById('infinite-question-card');
    card.innerHTML = '';

    const bodyDiv = document.createElement('div');
    bodyDiv.style.display = 'flex';
    bodyDiv.style.flexDirection = 'column';
    bodyDiv.style.gap = '0.9rem';
    renderQuestionBody(bodyDiv, cur.q, {
      submitted: cur.submitted,
      userAnswer: cur.userAnswer,
      prefixId: 'inf',
      onAnswerChange: (ans) => {
        cur.userAnswer = ans;
      }
    });
    card.appendChild(bodyDiv);

    // Action bar
    const actions = document.createElement('div');
    actions.className = 'q-actions';

    if (!cur.submitted) {
      const btnCheck = document.createElement('button');
      btnCheck.type = 'button';
      btnCheck.className = 'btn btn-primary';
      btnCheck.textContent = '✓ Zkontrolovat odpověď';
      btnCheck.addEventListener('click', submitInfinite);

      const btnHint = document.createElement('button');
      btnHint.type = 'button';
      btnHint.className = 'btn btn-warn';
      btnHint.textContent = cur.showHint ? '💡 Skrýt nápovědu' : '💡 Nápověda';
      btnHint.addEventListener('click', () => {
        cur.showHint = !cur.showHint;
        renderInfiniteCard();
      });

      const btnSkip = document.createElement('button');
      btnSkip.type = 'button';
      btnSkip.className = 'btn btn-ghost';
      btnSkip.textContent = 'Přeskočit →';
      btnSkip.addEventListener('click', () => loadNextInfiniteQuestion());

      actions.append(btnCheck, btnHint, btnSkip);
    } else {
      const btnNext = document.createElement('button');
      btnNext.type = 'button';
      btnNext.className = 'btn btn-primary';
      btnNext.textContent = 'Další otázka →';
      btnNext.addEventListener('click', () => loadNextInfiniteQuestion());

      const btnExp = document.createElement('button');
      btnExp.type = 'button';
      btnExp.className = cur.isCorrect ? 'btn btn-ghost' : 'btn btn-warn';
      btnExp.textContent = cur.showExp
        ? '📖 Skrýt vysvětlení'
        : (cur.isCorrect ? '📖 Zobrazit postup / vysvětlení' : '📖 Říct si o vysvětlení / postup řešení');
      btnExp.addEventListener('click', () => {
        cur.showExp = !cur.showExp;
        renderInfiniteCard();
      });

      const btnHint = document.createElement('button');
      btnHint.type = 'button';
      btnHint.className = 'btn btn-ghost';
      btnHint.textContent = cur.showHint ? '💡 Skrýt nápovědu' : '💡 Nápověda';
      btnHint.addEventListener('click', () => {
        cur.showHint = !cur.showHint;
        renderInfiniteCard();
      });

      actions.append(btnNext, btnExp, btnHint);

      if (cur.q.category === 'calc') {
        const btnRetry = document.createElement('button');
        btnRetry.type = 'button';
        btnRetry.className = 'btn btn-ghost';
        btnRetry.textContent = '🔄 Zkusit podobný příklad s jinými čísly';
        btnRetry.addEventListener('click', () => loadNextInfiniteQuestion(cur.genFn));
        actions.appendChild(btnRetry);
      }
    }
    card.appendChild(actions);

    if (cur.submitted) {
      const fb = document.createElement('div');
      fb.className = 'feedback-banner ' + (cur.isCorrect ? 'ok' : 'err');
      fb.innerHTML = cur.isCorrect
        ? `<div class="feedback-head">✓ Správně!</div>`
        : `<div class="feedback-head">✕ Špatně — zkuste si zobrazit vysvětlení postupu níže.</div>`;
      card.appendChild(fb);
    }

    if (cur.showHint) {
      const hBox = document.createElement('div');
      hBox.className = 'hint-box';
      hBox.innerHTML = `<div class="box-title">💡 Nápověda</div><div>${cur.q.hint}</div>`;
      card.appendChild(hBox);
    }

    if (cur.showExp) {
      const eBox = document.createElement('div');
      eBox.className = 'explanation-box';
      eBox.innerHTML = `<div class="box-title">📖 Vysvětlení a postup řešení</div><div>${cur.q.explanation}</div>`;
      card.appendChild(eBox);
    }
  }

  function submitInfinite() {
    const cur = state.currentInf;
    if (!cur || cur.submitted) return;
    if (!hasAnyAnswer(cur.q, cur.userAnswer)) {
      // Jemná výzva bez penalizace
      const card = document.getElementById('infinite-question-card');
      let warn = card.querySelector('.empty-warn');
      if (!warn) {
        warn = document.createElement('div');
        warn.className = 'hint-box empty-warn';
        warn.textContent = 'Nejprve zadejte nebo vyberte odpověď (nebo klikněte na Přeskočit).';
        card.appendChild(warn);
      }
      return;
    }

    cur.submitted = true;
    cur.isCorrect = evaluateQuestion(cur.q, cur.userAnswer);

    const s = state.stats;
    s.total += 1;
    if (!s.byTopic[cur.q.topic]) s.byTopic[cur.q.topic] = { total: 0, correct: 0, wrong: 0 };
    s.byTopic[cur.q.topic].total += 1;

    if (cur.isCorrect) {
      s.correct += 1;
      s.streak += 1;
      if (s.streak > s.bestStreak) s.bestStreak = s.streak;
      s.byTopic[cur.q.topic].correct += 1;
    } else {
      s.wrong += 1;
      s.streak = 0;
      s.byTopic[cur.q.topic].wrong += 1;
    }
    saveStats();
    renderTracker();
    renderInfiniteCard();
  }

  // ==================== EXAM MODE ====================
  function startExam() {
    const pool = getFilteredEntries();
    const setupDiv = document.getElementById('exam-setup');
    const runDiv = document.getElementById('exam-running');
    const resDiv = document.getElementById('exam-results');

    if (pool.length === 0) {
      alert('Vyberte prosím alespoň jedno téma odpovídající zvolenému filtru.');
      return;
    }

    const items = [];
    // Snaž se rozložit rovnoměrně přes dostupný pool
    let bag = U.shuffle(pool);
    for (let i = 0; i < state.exam.count; i++) {
      if (bag.length === 0) bag = U.shuffle(pool);
      const entry = bag.pop();
      items.push({
        q: entry.fn(),
        genFn: entry.fn,
        userAnswer: {},
        isCorrect: false,
        showHint: false
      });
    }

    state.exam.active = true;
    state.exam.finished = false;
    state.exam.items = items;
    state.exam.currentIndex = 0;
    state.exam.startTime = Date.now();
    if (state.exam.timerId) clearInterval(state.exam.timerId);
    state.exam.timerId = setInterval(updateExamTimer, 1000);

    setupDiv.classList.add('hidden');
    resDiv.classList.add('hidden');
    runDiv.classList.remove('hidden');
    updateExamTimer();
    renderExamCurrent();
  }

  function updateExamTimer() {
    const sec = Math.floor((Date.now() - state.exam.startTime) / 1000);
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    document.getElementById('exam-timer').textContent = `⏱ ${mm}:${ss}`;
  }

  function renderExamCurrent() {
    const ex = state.exam;
    const item = ex.items[ex.currentIndex];
    document.getElementById('exam-progress-label').textContent = `Otázka ${ex.currentIndex + 1} / ${ex.items.length}`;

    const nav = document.getElementById('exam-nav');
    nav.innerHTML = '';
    ex.items.forEach((it, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'exam-nav-dot' +
        (idx === ex.currentIndex ? ' current' : '') +
        (hasAnyAnswer(it.q, it.userAnswer) ? ' answered' : '');
      b.textContent = idx + 1;
      b.addEventListener('click', () => {
        ex.currentIndex = idx;
        renderExamCurrent();
      });
      nav.appendChild(b);
    });

    const card = document.getElementById('exam-question-card');
    card.innerHTML = '';
    const bodyDiv = document.createElement('div');
    bodyDiv.style.display = 'flex';
    bodyDiv.style.flexDirection = 'column';
    bodyDiv.style.gap = '0.9rem';
    renderQuestionBody(bodyDiv, item.q, {
      submitted: false,
      userAnswer: item.userAnswer,
      prefixId: 'ex-' + ex.currentIndex,
      onAnswerChange: (ans) => {
        item.userAnswer = ans;
        const dots = nav.querySelectorAll('.exam-nav-dot');
        if (dots[ex.currentIndex]) {
          dots[ex.currentIndex].classList.toggle('answered', hasAnyAnswer(item.q, item.userAnswer));
        }
      }
    });
    card.appendChild(bodyDiv);

    const actions = document.createElement('div');
    actions.className = 'q-actions';
    const btnHint = document.createElement('button');
    btnHint.type = 'button';
    btnHint.className = 'btn btn-warn';
    btnHint.textContent = item.showHint ? '💡 Skrýt nápovědu' : '💡 Nápověda';
    btnHint.addEventListener('click', () => {
      item.showHint = !item.showHint;
      renderExamCurrent();
    });
    actions.appendChild(btnHint);
    card.appendChild(actions);

    if (item.showHint) {
      const hBox = document.createElement('div');
      hBox.className = 'hint-box';
      hBox.innerHTML = `<div class="box-title">💡 Nápověda</div><div>${item.q.hint}</div>`;
      card.appendChild(hBox);
    }

    document.getElementById('btn-exam-prev').disabled = ex.currentIndex === 0;
    document.getElementById('btn-exam-next').textContent = ex.currentIndex === ex.items.length - 1 ? 'Odevzdat zkoušku ✓' : 'Další →';
  }

  function finishExam() {
    const ex = state.exam;
    if (ex.timerId) {
      clearInterval(ex.timerId);
      ex.timerId = null;
    }
    ex.active = false;
    ex.finished = true;

    let okCount = 0;
    ex.items.forEach((it) => {
      it.isCorrect = evaluateQuestion(it.q, it.userAnswer);
      if (it.isCorrect) okCount++;
    });

    const elapsed = Math.floor((Date.now() - ex.startTime) / 1000);
    const pct = Math.round((okCount / ex.items.length) * 100);

    document.getElementById('exam-running').classList.add('hidden');
    const resDiv = document.getElementById('exam-results');
    resDiv.classList.remove('hidden');

    resDiv.innerHTML = `
      <div class="panel">
        <h2>Výsledek zkoušky nanečisto</h2>
        <div class="tracker-cards" style="margin:0.8rem 0;">
          <div class="stat-card"><span class="stat-label">Otázek</span><span class="stat-value">${ex.items.length}</span></div>
          <div class="stat-card stat-ok"><span class="stat-label">Správně</span><span class="stat-value">${okCount}</span></div>
          <div class="stat-card stat-err"><span class="stat-label">Špatně</span><span class="stat-value">${ex.items.length - okCount}</span></div>
          <div class="stat-card"><span class="stat-label">Úspěšnost</span><span class="stat-value">${pct}%</span></div>
          <div class="stat-card"><span class="stat-label">Čas</span><span class="stat-value">${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}</span></div>
        </div>
        <button id="btn-new-exam" class="btn btn-primary" type="button">📝 Nová zkouška</button>
      </div>
      <div id="exam-review-list" style="display:flex;flex-direction:column;gap:0.9rem;margin-top:0.9rem;"></div>
    `;

    document.getElementById('btn-new-exam').addEventListener('click', () => {
      resDiv.classList.add('hidden');
      document.getElementById('exam-setup').classList.remove('hidden');
    });

    const reviewList = document.getElementById('exam-review-list');
    ex.items.forEach((it, idx) => {
      const card = document.createElement('article');
      card.className = 'panel question-card';
      const bodyDiv = document.createElement('div');
      bodyDiv.style.display = 'flex';
      bodyDiv.style.flexDirection = 'column';
      bodyDiv.style.gap = '0.9rem';
      renderQuestionBody(bodyDiv, it.q, {
        submitted: true,
        userAnswer: it.userAnswer,
        prefixId: 'rev-' + idx
      });
      card.appendChild(bodyDiv);

      const fb = document.createElement('div');
      fb.className = 'feedback-banner ' + (it.isCorrect ? 'ok' : 'err');
      fb.innerHTML = `<div class="feedback-head">Otázka ${idx + 1}: ${it.isCorrect ? '✓ Správně' : '✕ Špatně'}</div>`;
      card.appendChild(fb);

      const exp = document.createElement('div');
      exp.className = 'explanation-box';
      exp.innerHTML = `<div class="box-title">📖 Vysvětlení a postup řešení</div><div>${it.q.explanation}</div>`;
      card.appendChild(exp);

      reviewList.appendChild(card);
    });
  }

  // ==================== CHEATSHEET MODAL ====================
  function buildCheatsheet() {
    const body = document.getElementById('cheatsheet-body');
    body.innerHTML = `
      <div class="cheat-card">
        <h3>1. Booleova algebra &amp; K-mapy (konvence VŠB-TUO)</h3>
        <ul>
          <li><strong>De Morgan:</strong> <span class="expr">${ov('a · b')} = ${ov('a')} + ${ov('b')}</span>, <span class="expr">${ov('a + b')} = ${ov('a')} · ${ov('b')}</span></li>
          <li><strong>5 základních axiomů:</strong> 1+1=1, 0+1=1+0=1, 0+0=0, x=1 (if x≠0), if x=1 then x'=0.</li>
          <li><strong>Minterm m<sub>k</sub>:</strong> součin všech proměnných, roven 1 právě pro řádek k (0 → negace, 1 → přímá).</li>
          <li><strong>Maxterm M<sub>k</sub>:</strong> součet všech proměnných, roven 0 právě pro řádek k (1 → negace, 0 → přímá).</li>
          <li><strong>VŠB K-mapa (3 proměnné):</strong> sloupce zleva <code>ab = 00, 10, 11, 01</code>; řádky <code>c = 0, 1</code>.</li>
        </ul>
      </div>
      <div class="cheat-card">
        <h3>2. Aritmetika, NZVC a Pevná řádová čárka (Qm.f)</h3>
        <ul>
          <li><strong>NZVC:</strong> <code>N</code> = MSB výsledku, <code>Z</code> = výsledek je 0, <code>V</code> = přetečení ve 2. doplňku, <code>C</code> = přetečení bez znaménka.</li>
          <li><strong>Kód s posunutím b:</strong> <sup>b</sup>A = A + b; součet <sup>b</sup>S = <sup>b</sup>A + <sup>b</sup>B + (~b) + 1; rozdíl <sup>b</sup>R = <sup>b</sup>A + (~<sup>b</sup>B) + b + 1.</li>
          <li><strong>Qm.f (signed):</strong> celkem <code>1 + m + f</code> bitů, rozlišení/měřítko = <code>2<sup>−f</sup></code>, rozsah <code>−2<sup>m</sup></code> až <code>2<sup>m</sup> − 2<sup>−f</sup></code>.</li>
        </ul>
      </div>
      <div class="cheat-card">
        <h3>3. IEEE 754-2008 (binary16 / binary32 / binary64)</h3>
        ${U.renderIeeeTable()}
        <ul>
          <li>Binární formule: <span class="expr">v = (−1)<sup>s</sup> · m · 2<sup>e</sup></span> (m = d₀.d₁…, e = E − bias).</li>
          <li>Dekadická formule: <span class="expr">v = (−1)<sup>s</sup> · c · 10<sup>q</sup></span> (c = integer d₀d₁…, pole S, G, T).</li>
        </ul>
      </div>
      <div class="cheat-card">
        <h3>4. UTF-8 tabulka</h3>
        ${U.renderUtf8Table()}
        <ul>
          <li>Unicode: 21-bitový prostor, 17 rovin po 65 536 pozicích (0 až 0x10FFFF, celkem 1 114 112 pozic).</li>
          <li>UTF-16 náhradní pár (nad 0xFFFF): U' = U − 0x10000; W1 = 0xD800 | (U' &gt;&gt; 10), W2 = 0xDC00 | (U' &amp; 0x3FF).</li>
        </ul>
      </div>
      <div class="cheat-card">
        <h3>5. ASCII tabulka (0x00–0x7F, 128 pozic = 0x80)</h3>
        ${U.renderAsciiTable()}
      </div>
    `;
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function escapeAttr(s) {
    return escapeHtml(s).replace(/"/g, '&quot;');
  }

  // ==================== INIT & EVENT WIRING ====================
  function init() {
    // Theme
    const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) || 'dark';
    applyTheme(savedTheme);

    document.getElementById('btn-theme').addEventListener('click', () => {
      const next = document.body.classList.contains('theme-light') ? 'dark' : 'light';
      applyTheme(next);
      localStorage.setItem(STORAGE_THEME_KEY, next);
    });

    // Mode switch
    document.getElementById('btn-mode-infinite').addEventListener('click', () => switchMode('infinite'));
    document.getElementById('btn-mode-exam').addEventListener('click', () => switchMode('exam'));

    // Category filter
    document.querySelectorAll('.filters-header [data-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filters-header [data-category]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.category = btn.dataset.category;
        if (state.mode === 'infinite') loadNextInfiniteQuestion();
      });
    });

    // Topic select all / none / collapse
    document.getElementById('btn-select-all-topics').addEventListener('click', () => {
      state.selectedTopics = new Set(ZDS.TOPICS.map((t) => t.id));
      renderFilters();
      if (state.mode === 'infinite') loadNextInfiniteQuestion();
    });
    document.getElementById('btn-deselect-all-topics').addEventListener('click', () => {
      state.selectedTopics.clear();
      renderFilters();
      if (state.mode === 'infinite') loadNextInfiniteQuestion();
    });
    document.getElementById('btn-toggle-filters').addEventListener('click', (e) => {
      const grid = document.getElementById('topics-grid');
      const hidden = grid.classList.toggle('hidden');
      e.currentTarget.textContent = hidden ? 'Zobrazit témata ▼' : 'Skrýt témata ▲';
      e.currentTarget.setAttribute('aria-expanded', String(!hidden));
    });

    // Tracker controls
    document.getElementById('btn-topic-stats').addEventListener('click', () => {
      document.getElementById('topic-stats-drawer').classList.toggle('hidden');
      renderTracker();
    });
    document.getElementById('btn-reset-stats').addEventListener('click', () => {
      if (confirm('Opravdu chcete vynulovat celý tracker odpovědí?')) {
        state.stats = defaultStats();
        saveStats();
        renderTracker();
      }
    });

    // Exam controls
    document.querySelectorAll('#exam-count-group .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#exam-count-group .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.exam.count = Number(btn.dataset.count);
      });
    });
    document.getElementById('btn-start-exam').addEventListener('click', startExam);
    document.getElementById('btn-exam-prev').addEventListener('click', () => {
      if (state.exam.currentIndex > 0) {
        state.exam.currentIndex--;
        renderExamCurrent();
      }
    });
    document.getElementById('btn-exam-next').addEventListener('click', () => {
      if (state.exam.currentIndex < state.exam.items.length - 1) {
        state.exam.currentIndex++;
        renderExamCurrent();
      } else {
        finishExam();
      }
    });
    document.getElementById('btn-finish-exam').addEventListener('click', finishExam);
    document.getElementById('btn-cancel-exam').addEventListener('click', () => {
      if (state.exam.timerId) clearInterval(state.exam.timerId);
      state.exam.active = false;
      document.getElementById('exam-running').classList.add('hidden');
      document.getElementById('exam-setup').classList.remove('hidden');
    });

    // Cheatsheet modal
    buildCheatsheet();
    document.getElementById('btn-cheatsheet').addEventListener('click', () => {
      document.getElementById('cheatsheet-modal').classList.remove('hidden');
    });
    document.getElementById('btn-close-cheatsheet').addEventListener('click', () => {
      document.getElementById('cheatsheet-modal').classList.add('hidden');
    });
    document.querySelectorAll('[data-close-modal="true"]').forEach((el) => {
      el.addEventListener('click', () => {
        document.getElementById('cheatsheet-modal').classList.add('hidden');
      });
    });

    // Enter shortcut in Infinite mode
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.getElementById('cheatsheet-modal').classList.add('hidden');
        return;
      }
      if (e.key === 'Enter' && state.mode === 'infinite' && state.currentInf) {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag === 'SELECT' || activeTag === 'BUTTON') return;
        if (!document.getElementById('cheatsheet-modal').classList.contains('hidden')) return;
        e.preventDefault();
        if (!state.currentInf.submitted) submitInfinite();
        else loadNextInfiniteQuestion();
      }
    });

    renderFilters();
    renderTracker();
    loadNextInfiniteQuestion();
  }

  function applyTheme(theme) {
    const isLight = theme === 'light';
    document.body.classList.toggle('theme-light', isLight);
    document.body.classList.toggle('theme-dark', !isLight);
    document.getElementById('btn-theme').textContent = isLight ? '🌙 Tmavý režim' : '☀️ Světlý režim';
  }

  function switchMode(mode) {
    state.mode = mode;
    document.getElementById('btn-mode-infinite').classList.toggle('active', mode === 'infinite');
    document.getElementById('btn-mode-exam').classList.toggle('active', mode === 'exam');
    document.getElementById('view-infinite').classList.toggle('hidden', mode !== 'infinite');
    document.getElementById('view-exam').classList.toggle('hidden', mode !== 'exam');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
