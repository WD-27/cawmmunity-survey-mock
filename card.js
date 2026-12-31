// Survey card, question dialogs and tally box (local mock only, nothing is sent anywhere).
// Question wording lives in questions.js; this file holds the behaviour and the shared labels.
(() => {
  const QS = window.MOCK_SURVEY_QUESTIONS || [];
  const FRONT = QS.find(q => q.front) || QS[0];
  if (!FRONT) return;
  let closed = false;                                 // card closed only until the page loads again
  const IN_BOX = 3;                                   // question rows shown in the left box
  const M = 'https://github.com/Xubu-Trad/cawmmunity.caw-decentralized-social/blob/4cf410c87dbffa1def5233d2b76cca84082c0922/sources/primary/manifesto-pinned.md#L';
  const KEY = id => 'mock-survey-answers-q' + id;     // this browser's answer: [{c, r, t}]
  const PENDING_KEY = 'mock-survey-pending';          // answer kept in this tab while signing in
  const T = {
    ja: {
      tag: '意見募集中', go: '答える →', close: '閉じる', count: n => n + '人が回答', none: 'まだ回答はありません',
      qCount: n => '意見募集 ' + n + ' / ' + QS.length, lines: '該当するマニフェストの行',
      why: 'どれがいい？ 理由も一言（未記入でも可）', ph: '例：こう思う理由をひとこと',
      post: 'ログインなしで投稿', anon: '（アンケート結果にのみ反映されます）', done: '回答済み', redo: '答えを直す',
      redoNote: '回答済みです。直すと前の答えと入れ替わります（人数は増えません）。',
      thanks: 'ありがとうございます', thanksBody: '集計に入りました。', thanksRedo: '答えを入れ替えました。人数は増えていません。',
      thanksWhy: 'あなたの理由は、左の「マニフェストアンケート集計」に並びます。', thanksNoWhy: '理由なしの答えは、人数にだけ入ります。',
      next: '次の質問へ →', results: '集計結果を見る →', list: '質問の一覧', allDone: '14問すべてに答えました。',
      lineLabel: (a, b, w) => (b ? a + '〜' + b : a) + '行目' + (w ? '・' + w : ''),
      tallyHead: 'マニフェストアンケート集計', people: n => n + '人', notVote: '多数決ではなく、理由を見て決めます。',
      sample: '05は見本の数字と意見を含みます（このPCで投稿した分も足しています）。', sampleTag: '見本',
      more: n => '意見を見る（' + n + '件）', allTally: n => n + '問すべての集計を見る',
      reasonsHead: 'みんなの意見', reasonsSub: n => '理由つきの答え ' + n + '件・新しい順',
      readMore: '続きを読む', readLess: 'たたむ', reasonsN: n => '理由 ' + n + '件', noReasons: 'まだ理由はありません',
      pick: '答えを1つ選んでください。', thread: 'ログインして投稿', threadSub: '（スレッドに書き込みします）',
      tagline: id => '#意見募集' + id, others: n => '他の' + n + '問にも答える →', once: '1つのブラウザから、1問につき1回答えられます（答え直しはできます）', games: 'ゲーム', back: '← 戻る', listHead: 'マニフェストアンケート', listSub: '答えたい質問を選んでください。'
    },
    en: {
      tag: 'Open question', go: 'Answer →', close: 'Close', count: n => n + ' answered', none: 'No answers yet',
      qCount: n => 'Open question ' + n + ' of ' + QS.length, lines: 'Manifesto lines',
      why: 'Which one, and why? One line is enough (optional).', ph: 'e.g. one line on why',
      post: 'Post without signing in', anon: '(shown in the survey results only)', done: 'Answered', redo: 'Change my answer',
      redoNote: 'You have answered. Changing it replaces your earlier answer (the count does not go up).',
      thanks: 'Thank you', thanksBody: 'Your answer is counted.', thanksRedo: 'Your answer was replaced. The count did not go up.',
      thanksWhy: 'Your reason will appear in the manifesto question results on the left.', thanksNoWhy: 'Answers without a reason count toward the numbers only.',
      next: 'Next question →', results: 'See the results →', list: 'All questions', allDone: 'You have answered all 14 questions.',
      lineLabel: (a, b, w) => 'Line' + (b ? 's ' + a + '-' + b : ' ' + a) + (w ? ' · ' + w : ''),
      tallyHead: 'Manifesto question results', people: n => String(n), notVote: 'Not a majority vote. Decisions follow the reasons given.',
      sample: 'Question 05 includes sample numbers and reasons (answers posted from this PC are added).', sampleTag: 'sample',
      more: n => 'See reasons (' + n + ')', allTally: n => 'See results for all ' + n,
      reasonsHead: 'Reasons', reasonsSub: n => n + ' answers with a reason · newest first',
      readMore: 'Read more', readLess: 'Show less', reasonsN: n => n + ' reasons', noReasons: 'No reasons yet',
      pick: 'Please choose an answer.', thread: 'Sign in and post', threadSub: '(writes in the thread)',
      tagline: id => '#OpenQuestion' + id, others: n => 'Answer the other ' + n + ' questions →', once: 'One answer per question from each browser (you can change it later).', games: 'Games', back: '← Back', listHead: 'Manifesto questions', listSub: 'Choose a question to answer.'
    }
  };
  const lang = () => (document.documentElement.lang || 'en').startsWith('ja') ? 'ja' : 'en';
  const L = pair => Array.isArray(pair) ? pair[lang() === 'ja' ? 0 : 1] : pair;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const byId = id => QS.find(q => q.id === id);
  const num = q => QS.indexOf(q) + 1;
  const short = q => L(q.short || q.q);
  const keys = q => q.opts.map(o => o.k);
  const mine = q => {
    try { const v = JSON.parse(localStorage.getItem(KEY(q.id))); return Array.isArray(v) ? v.filter(x => x && keys(q).includes(x.c)) : []; }
    catch { return []; }
  };
  const answered = q => mine(q).length > 0;
  const totals = q => { const s = {}; for (const k of keys(q)) s[k] = (q.sample[k] || 0); for (const x of mine(q)) s[x.c]++; return s; };
  const total = q => Object.values(totals(q)).reduce((a, b) => a + b, 0);
  // Reasons for one option, newest first: this browser's first, then the samples.
  const reasons = (q, k) => {
    const own = mine(q).filter(x => x.c === k && typeof x.r === 'string' && x.r.trim()).sort((p, r) => r.t - p.t).map(x => ({text: x.r.trim(), sample: false}));
    return own.concat((q.reasons[k] || []).map(s => ({text: L(s), sample: true})));
  };
  const reasonCount = q => keys(q).reduce((n, k) => n + reasons(q, k).length, 0);
  const save = (q, a) => {
    // One answer per question per browser: a new answer replaces the old one.
    localStorage.setItem(KEY(q.id), JSON.stringify([{c: a.c, r: a.r, t: Date.now()}]));
    refreshCounts(true);
  };
  const signedIn = () => !!document.querySelector('a[href^="/signout-with-chatgpt"]');
  const pending = () => {
    try { const v = JSON.parse(sessionStorage.getItem(PENDING_KEY)); const q = v && byId(v.q);
      return q && keys(q).includes(v.c) && Date.now() - v.t < 15 * 60e3 ? v : null; }
    catch { return null; }
  };

  // ---------- card above "Latest activity" (front-page question) ----------
  function buildCard() {
    const t = T[lang()], q = FRONT;
    const card = el('aside', 'mock-survey');
    card.dataset.lang = lang();
    card.setAttribute('aria-label', t.tag);
    const body = el('div', 'mock-survey-body');
    const top = el('p', 'mock-survey-q');
    top.append(el('span', 'mock-survey-tag', '🗳 ' + t.tag), el('strong', '', L(q.q)));
    const opts = el('p', 'mock-survey-opts');
    (q.card || q.opts.map(o => o.name)).forEach((c, i) => { if (i) opts.append(el('span', 'mock-survey-sep', '／')); opts.append(el('span', '', L(c))); });
    opts.append(el('span', 'mock-survey-count', t.count(total(q))));
    if (answered(q)) opts.append(el('span', 'mock-survey-done', '✓ ' + t.done));
    body.append(top, opts);
    const go = el('button', 'mock-survey-go', t.go); go.type = 'button';
    go.addEventListener('click', () => openQuestion(q));
    const x = el('button', 'mock-survey-x', '×');
    x.type = 'button'; x.title = t.close; x.setAttribute('aria-label', t.close);
    x.addEventListener('click', () => { closed = true; card.remove(); place(); document.querySelector('.mock-survey-pill')?.focus(); });
    card.append(body, go, x);
    return card;
  }

  function pill(head, show) {
    let p = document.querySelector('.mock-survey-pill');
    if (!show || !head) { if (p) p.remove(); return; }
    if (p && p.parentElement === head && p.dataset.lang === lang()) return;
    if (p) p.remove();
    p = el('button', 'mock-survey-pill', '🗳 ' + T[lang()].tag);
    p.type = 'button'; p.dataset.lang = lang();
    p.addEventListener('click', () => { closed = false; place(); document.querySelector('.mock-survey-go')?.focus(); });
    const h2 = head.querySelector('h2');
    h2 ? h2.after(p) : head.prepend(p);
  }

  // ---------- screens and going back ----------
  // Every dialog screen is reopened from a function, so "back" can rebuild the screen before it.
  // Outside click, Esc and the phone's back button go one screen back; × closes everything.
  const stack = [];
  let cur = null, fromInside = false, noPush = false, popping = false;
  function dialog(cls, label) {
    fromInside = !!document.querySelector('dialog.mock-q[open]');
    // The close event comes later, so mark the old screen as replaced rather than closed.
    document.querySelectorAll('dialog.mock-q').forEach(d => { d.dataset.swapped = '1'; if (d.open) d.close(); d.remove(); });
    const d = el('dialog', 'mock-q' + (cls ? ' ' + cls : ''));
    d.dataset.lang = lang();
    d.setAttribute('aria-label', label);
    d.addEventListener('close', () => {
      d.remove();
      if (d.dataset.swapped) return;
      // Closed for good: forget the screens and take back the history entry we added.
      stack.length = 0; cur = null;
      if (popping) { popping = false; return; }
      if (history.state && history.state.mockSurvey) { popping = true; history.back(); }
    });
    d.addEventListener('cancel', e => { e.preventDefault(); goBack(d); });
    d.addEventListener('click', e => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) goBack(d);
    });
    return d;
  }
  function goBack(d) {
    const prev = stack.pop();
    if (!prev) { d.close(); return; }
    noPush = true; try { prev(); } finally { noPush = false; }
  }
  function closeBtn(d) {
    const x = el('button', 'mock-q-x', '×'); x.type = 'button'; x.setAttribute('aria-label', T[lang()].close);
    x.addEventListener('click', () => d.close());
    return x;
  }
  function show(d, again) {
    if (!noPush) { if (fromInside && cur) stack.push(cur); else stack.length = 0; }
    cur = again || null;
    if (stack.length) {
      const b = el('button', 'mock-q-back', T[lang()].back); b.type = 'button';
      b.addEventListener('click', () => goBack(d));
      const top = d.querySelector('.mock-q-top');
      top ? top.prepend(b) : d.prepend(b);
    }
    document.body.append(d); d.showModal();
    if (!fromInside && !(history.state && history.state.mockSurvey)) history.pushState({mockSurvey: 1}, '');
  }
  addEventListener('popstate', () => {
    if (popping) { popping = false; return; }
    const d = document.querySelector('dialog.mock-q[open]');
    if (!d) return;
    if (stack.length) { goBack(d); history.pushState({mockSurvey: 1}, ''); }
    else { popping = true; d.close(); }
  });

  // Unsent choice and reason per question, kept while you move between screens or close the window.
  const DRAFT_KEY = 'mock-survey-drafts';
  const drafts = () => { try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || {}; } catch { return {}; } };
  const setDraft = (id, v) => { const all = drafts(); if (v) all[id] = v; else delete all[id]; sessionStorage.setItem(DRAFT_KEY, JSON.stringify(all)); };

  // ---------- manifesto lines ----------
  function sources(q) {
    const t = T[lang()];
    const src = el('details', 'mock-q-src');
    if (q.src) {
      src.append(el('summary', '', L(q.srcSum)));
      for (const g of q.src) {
        const grp = el('div', 'mock-q-src-group');
        grp.append(el('p', 'mock-q-src-label', L(g.label)));
        for (const [n, where, en, ja] of g.items) {
          const a = el('a', 'mock-q-src-line', t.lineLabel(n, 0, L(where))); a.href = M + n; a.target = '_blank'; a.rel = 'noopener';
          const row = el('div', 'mock-q-src-item'); row.append(a, el('p', 'mock-q-src-en', '“' + en + '”'));
          if (ja && lang() === 'ja') row.append(el('p', 'mock-q-src-ja', '訳：' + ja));
          grp.append(row);
        }
        src.append(grp);
      }
      return src;
    }
    src.append(el('summary', '', t.lines));
    const grp = el('div', 'mock-q-src-group');
    for (const [n, en, ja] of q.quotes) {
      const a = el('a', 'mock-q-src-line', t.lineLabel(n)); a.href = M + n; a.target = '_blank'; a.rel = 'noopener';
      const row = el('div', 'mock-q-src-item'); row.append(a, el('p', 'mock-q-src-en', '“' + en + '”'));
      if (ja && lang() === 'ja') row.append(el('p', 'mock-q-src-ja', '訳：' + ja));
      grp.append(row);
    }
    src.append(grp);
    return src;
  }

  // ---------- one question in a dialog (keeps the tab's sign-in) ----------
  function openQuestion(q) {
    const t = T[lang()];
    const d = dialog('', L(q.q));
    d.dataset.q = q.id;
    const top = el('div', 'mock-q-top');
    top.append(el('span', 'mock-q-count', t.qCount(num(q))), closeBtn(d));
    const h = el('h2', 'mock-q-title', L(q.q));
    const src = sources(q);
    const note = q.note ? el('p', 'mock-q-none', '※ ' + L(q.note)) : null;
    const ex = el('p', 'mock-q-ex', L(q.ex));
    const choices = el('div', 'mock-q-choices');
    choices.dataset.n = q.opts.length;
    for (const o of q.opts) {
      const lab = el('label', 'mock-q-opt');
      const r = el('input'); r.type = 'radio'; r.name = 'mock-q-pick'; r.value = o.k;
      lab.append(r, el('span', 'mock-q-opt-name', L(o.name)));
      if (q.rows && o.vals) q.rows.forEach((rw, i) => { const s = el('span', 'mock-q-row'); s.append(el('span', '', L(rw)), el('b', '', o.vals[i])); lab.append(s); });
      choices.append(lab);
    }
    const whyL = el('label', 'mock-q-why-label', t.why); whyL.htmlFor = 'mock-q-why';
    const why = el('textarea', 'mock-q-why'); why.id = 'mock-q-why'; why.rows = 3; why.placeholder = t.ph; why.maxLength = 400;
    const cnt = el('p', 'mock-q-len', '0 / 400');
    why.addEventListener('input', () => { cnt.textContent = why.value.length + ' / 400'; });
    const prev = mine(q)[0];
    const pend = pending();
    const fill = (pend && pend.q === q.id ? pend : null) || drafts()[q.id] || prev;
    const keep = () => { const p = choices.querySelector('input:checked'); setDraft(q.id, {c: p ? p.value : (fill && fill.c) || null, r: why.value}); };
    choices.addEventListener('change', keep); why.addEventListener('input', keep);
    if (fill) { if (fill.c) choices.querySelector('input[value=' + fill.c + ']').checked = true; why.value = fill.r || ''; cnt.textContent = why.value.length + ' / 400'; }
    const post = el('button', 'mock-q-post', prev ? t.redo : t.post); post.type = 'button';
    if (!prev) post.append(el('span', 'mock-q-post-sub', t.anon));
    const msg = el('p', 'mock-q-note', prev ? t.redoNote : ''); msg.setAttribute('aria-live', 'polite');
    const picked = () => {
      const p = d.querySelector('input[name=mock-q-pick]:checked');
      if (!p) { msg.textContent = t.pick; msg.classList.add('mock-q-warn'); return null; }
      return {q: q.id, c: p.value, r: why.value.trim().slice(0, 400), t: Date.now()};
    };
    post.addEventListener('click', () => {
      const a = picked(); if (!a) return;
      save(q, a); setDraft(q.id, null);
      openThanks(q, !!prev, !!a.r);
    });
    // Second way: post in the Journal thread under your own account.
    // Signed out, this is a real sign-in link: the site only starts a sign-in from a real click on one.
    const thread = signedIn() ? el('button', 'mock-q-thread', t.thread) : el('a', 'mock-q-thread', t.thread);
    if (thread.tagName === 'BUTTON') thread.type = 'button';
    else thread.href = '/signin-with-chatgpt?return_to=%2F%23journal';
    thread.append(el('span', 'mock-q-post-sub', t.threadSub));
    thread.addEventListener('click', e => {
      const a = picked(); if (!a) { e.preventDefault(); return; }
      if (thread.tagName === 'BUTTON') { setDraft(q.id, null); d.close(); openCompose(a); return; }
      sessionStorage.setItem(PENDING_KEY, JSON.stringify(a));
    });
    d.append(top, h);
    if (prev) d.append(el('p', 'mock-q-answered', '✓ ' + t.done));
    d.append(src);
    if (note) d.append(note);
    d.append(ex, choices, whyL, why, cnt, post, el('p', 'mock-q-once', t.once), thread, msg, el('div', 'mock-q-sep'), listLink());
    show(d, () => openQuestion(q));
  }

  // Thank-you screen. Nothing opens, nothing goes to the post list.
  function openThanks(q, redo, withWhy) {
    const t = T[lang()];
    const d = dialog('', t.thanks);
    const top = el('div', 'mock-q-top');
    top.append(el('span', 'mock-q-count', t.qCount(num(q))), closeBtn(d));
    const done = el('div', 'mock-q-done');
    done.append(el('p', 'mock-q-done-mark', '✓'), el('h2', 'mock-q-title', t.thanks), el('p', '', redo ? t.thanksRedo : t.thanksBody), el('p', 'mock-q-note', withWhy ? t.thanksWhy : t.thanksNoWhy));
    const nxt = nextOpen(q);
    const go = el('button', 'mock-q-post', nxt ? t.next : t.close); go.type = 'button';
    go.addEventListener('click', () => nxt ? openQuestion(nxt) : d.close());
    done.append(go);
    if (!nxt) done.append(el('p', 'mock-q-note', t.allDone));
    const links = el('div', 'mock-q-links');
    const res = el('button', 'mock-q-more', t.results); res.type = 'button';
    res.addEventListener('click', () => openResult(q));
    links.append(listLink(), res);
    d.append(top, done, links);
    show(d, () => openThanks(q, redo, withWhy));
    go.focus();
  }

  const nextOpen = q => { const i = QS.indexOf(q); return QS.slice(i + 1).concat(QS.slice(0, i)).find(x => !answered(x)) || null; };
  function listLink() {
    const t = T[lang()];
    const b = el('button', 'mock-q-more', t.others(QS.length - 1)); b.type = 'button';
    b.addEventListener('click', openList);
    return b;
  }

  // ---------- list of all questions ----------
  function openList() {
    const t = T[lang()];
    const d = dialog('mock-list', t.listHead);
    const top = el('div', 'mock-q-top');
    top.append(el('span', 'mock-q-count', t.listSub), closeBtn(d));
    const ul = el('ol', 'mock-list-items');
    for (const q of QS) {
      const li = el('li');
      const b = el('button', 'mock-list-item'); b.type = 'button';
      b.append(el('span', 'mock-list-num', q.id), el('span', 'mock-list-q', L(q.q)), el('span', 'mock-list-mark', answered(q) ? '✓ ' + t.done : ''));
      if (answered(q)) b.classList.add('mock-list-done');
      b.addEventListener('click', () => openQuestion(q));
      li.append(b); ul.append(li);
    }
    d.append(top, el('h2', 'mock-q-title', t.listHead), ul);
    show(d, openList);
  }

  // Opens the site's own "write a post" box with the answer filled in.
  // The answer is counted only when the post is actually published.
  function openCompose(a) {
    const t = T[lang()], q = byId(a.q), o = q.opts.find(x => x.k === a.c);
    const text = [L(q.q), L(o.line || [o.k + '（' + L(o.name) + '）', o.k + ' (' + L(o.name) + ')']), a.r, t.tagline(q.id)].filter(Boolean).join('\n');
    if (!/^#journal\/?$/.test(location.hash)) location.hash = '#journal';
    let tries = 0;
    const step = () => {
      const btn = document.querySelector('.live-heading .compose-slot button');
      if (!btn) { if (++tries < 40) setTimeout(step, 100); return; }
      btn.click();
      let waits = 0;
      const put = () => {
        const ta = document.querySelector('dialog[open] #ink, dialog[open] #lf-draft');
        if (!ta) { if (++waits < 40) setTimeout(put, 100); return; }
        ta.value = text;
        ta.dispatchEvent(new Event('input', {bubbles: true}));
        ta.focus(); ta.setSelectionRange(text.length, text.length);
        ta.closest('dialog').addEventListener('click', e => {
          const b = e.target.closest('button');
          if (b && /公開する|Publish/.test(b.textContent) && ta.value.includes(t.tagline(q.id))) save(q, a);
        }, true);
      };
      put();
    };
    step();
  }

  // After the sign-in comes back to this tab, open the post box with the saved answer.
  let pendingBusy = false;
  function resumePending() {
    if (pendingBusy || !signedIn() || document.querySelector('dialog[open]')) return;
    const a = pending();
    if (!a || !document.querySelector('.live-heading .compose-slot button')) return;
    pendingBusy = true;
    sessionStorage.removeItem(PENDING_KEY);
    openCompose(a);
    setTimeout(() => { pendingBusy = false; }, 1500);
  }

  // ---------- reasons ----------
  function reasonItem(r, t) {
    const li = el('li', 'mock-reason');
    const p = el('p', 'mock-reason-text', r.text);
    li.append(p);
    if (r.sample) { li.classList.add('mock-reason-is-sample'); li.append(el('span', 'mock-reason-sample', t.sampleTag)); }
    requestAnimationFrame(() => {
      if (p.scrollHeight <= p.clientHeight + 2) return;
      const b = el('button', 'mock-reason-more', t.readMore); b.type = 'button';
      b.addEventListener('click', () => { const open = li.classList.toggle('mock-reason-open'); b.textContent = open ? t.readLess : t.readMore; });
      li.append(b);
    });
    return li;
  }

  function openReasons(q) {
    const t = T[lang()];
    const d = dialog('mock-reasons', t.reasonsHead);
    const top = el('div', 'mock-q-top');
    top.append(el('span', 'mock-q-count', q.id + ' · ' + short(q)), closeBtn(d));
    const cols = el('div', 'mock-reasons-cols');
    cols.dataset.n = q.opts.length;
    for (const o of q.opts) {
      const list = reasons(q, o.k);
      const col = el('section', 'mock-reasons-col');
      const h = el('h3', 'mock-reasons-h'); h.append(el('span', '', L(o.name)), el('span', 'mock-tally-n', t.reasonsN(list.length)));
      const ul = el('ul', 'mock-reasons-list');
      if (!list.length) ul.append(el('li', 'mock-reason mock-reason-none', t.noReasons));
      for (const r of list) ul.append(reasonItem(r, t));
      col.append(h, ul);
      cols.append(col);
    }
    d.append(top, el('h2', 'mock-q-title', t.reasonsHead), el('p', 'mock-q-note', t.reasonsSub(reasonCount(q))), cols);
    show(d, () => openReasons(q));
  }

  // ---------- tally ----------
  function tallyRow(q, open) {
    const t = T[lang()];
    const row = el('details', 'mock-tally-row');
    row.dataset.q = q.id;
    row.open = !!open;
    const s = totals(q), n = total(q);
    const sum = el('summary');
    sum.append(el('span', 'mock-tally-q', q.id + ' ' + short(q)), el('span', 'mock-tally-n', n ? t.count(n) : t.none));
    row.append(sum);
    for (const o of q.opts) {
      const line = el('div', 'mock-tally-line');
      const lab = el('div', 'mock-tally-lab'); lab.append(el('span', '', L(o.name)), el('b', '', t.people(s[o.k])));
      const bar = el('div', 'mock-tally-bar'); const f = el('span'); f.style.width = (n ? Math.round(s[o.k] / n * 100) : 0) + '%';
      bar.append(f); line.append(lab, bar); row.append(line);
    }
    const rc = reasonCount(q);
    if (rc) { const b = el('button', 'mock-tally-more', t.more(rc)); b.type = 'button'; b.addEventListener('click', () => openReasons(q)); row.append(b); }
    return row;
  }

  // Rows for the left box: in question order from 01 (the rest are in the full list).
  const boxQuestions = () => QS.slice(0, IN_BOX);

  function buildTally(openIds) {
    const t = T[lang()];
    const box = el('section', 'mock-tally');
    box.dataset.lang = lang();
    box.setAttribute('aria-label', t.tallyHead);
    box.append(el('h2', 'mock-tally-head', t.tallyHead));
    for (const q of boxQuestions()) box.append(tallyRow(q, openIds.has(q.id)));
    const all = el('button', 'mock-tally-all', t.allTally(QS.length)); all.type = 'button';
    all.addEventListener('click', openAllTally);
    box.append(all, el('p', 'mock-tally-note', t.notVote), el('p', 'mock-tally-note mock-tally-sample', t.sample));
    return box;
  }

  // Result of one question, opened from the thank-you view.
  function openResult(q) {
    const t = T[lang()];
    const d = dialog('mock-all mock-result', t.tallyHead);
    const top = el('div', 'mock-q-top');
    top.append(el('span', 'mock-q-count', t.qCount(num(q))), closeBtn(d));
    const wrap = el('div', 'mock-all-rows');
    wrap.append(tallyRow(q, true));
    const nxt = nextOpen(q);
    const go = el('button', 'mock-q-post', nxt ? t.next : t.close); go.type = 'button';
    go.addEventListener('click', () => nxt ? openQuestion(nxt) : d.close());
    const all = el('button', 'mock-q-more', t.allTally(QS.length)); all.type = 'button';
    all.addEventListener('click', openAllTally);
    d.append(top, el('h2', 'mock-q-title', L(q.q)), wrap, el('p', 'mock-q-note', t.notVote), go, all);
    show(d, () => openResult(q));
  }

  function openAllTally() {
    const t = T[lang()];
    const d = dialog('mock-all', t.tallyHead);
    const top = el('div', 'mock-q-top');
    top.append(el('span', 'mock-q-count', t.notVote), closeBtn(d));
    const wrap = el('div', 'mock-all-rows');
    for (const q of QS) wrap.append(tallyRow(q, false));
    d.append(top, el('h2', 'mock-q-title', t.tallyHead), wrap);
    show(d, openAllTally);
  }

  function refreshCounts(force) {
    if (force) { document.querySelector('.mock-tally')?.remove(); document.querySelector('.mock-survey')?.remove(); }
    place();
  }

  let lastOpen = new Set();
  function placeTally(visible) {
    const aside = document.querySelector('.live-grid > details.about-journal');
    let box = document.querySelector('.mock-tally');
    if (box) lastOpen = new Set([...box.querySelectorAll('.mock-tally-row[open]')].map(r => r.dataset.q));
    if (!visible || !aside) { if (box) box.remove(); return; }
    const grid = aside.parentElement;
    if (box && box.previousElementSibling === aside && box.dataset.lang === lang() && !layoutDirty) return;
    if (box) box.remove();
    layoutDirty = false;
    // Ask the site's own grid how many columns it has, without our placement rules.
    grid.classList.remove('mock-two');
    const two = getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length > 1;
    grid.classList.toggle('mock-two', two);
    aside.after(buildTally(lastOpen));
  }
  let layoutDirty = false;
  addEventListener('resize', () => { layoutDirty = true; });

  // Mock only: the Hold'em tab is shown as "Games". The page behind it stays as it is.
  function renameGames() {
    const name = T[lang()].games;
    for (const a of document.querySelectorAll('a[href="#lantern"]')) {
      a.classList.add('mock-games');
      if (a.textContent !== name) a.textContent = name;
      if (a.getAttribute('aria-label') !== name) a.setAttribute('aria-label', name);
    }
  }

  function place() {
    renameGames();
    resumePending();
    const onLatest = /^#journal\/?$/.test(location.hash);
    const old = document.querySelector('.mock-survey');
    const head = document.querySelector('.live-heading');
    const visible = onLatest && head && head.offsetParent;
    placeTally(visible);
    pill(head, visible && closed);
    if (!visible || closed) { if (old) old.remove(); return; }
    if (old && old.nextElementSibling === head && old.dataset.lang === lang()) return;
    if (old) old.remove();
    head.before(buildCard());
  }

  let queued = false;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; place(); }); } };
  new MutationObserver(later).observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['lang']});
  addEventListener('hashchange', later);
  addEventListener('resize', later);
  later();

  // If the site settles its language while a question is open, reopen it in that language.
  new MutationObserver(() => {
    const d = document.querySelector('dialog.mock-q[open]');
    if (!d || !d.dataset.lang || d.dataset.lang === lang() || d.querySelector('.mock-q-done')) return;
    const q = d.dataset.q && byId(d.dataset.q);
    if (!cur) return;
    noPush = true; try { cur(); } finally { noPush = false; }
  }).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});

  // Old links to the separate question page land here with ?open=q05.
  const want = new URLSearchParams(location.search).get('open');
  if (want && /^q\d\d$/.test(want) && byId(want.slice(1))) {
    history.replaceState(null, '', location.pathname + location.hash);
    let n = 0;
    const wait = () => document.querySelector('.live-heading .compose-slot button') ? openQuestion(byId(want.slice(1))) : (++n < 60 && setTimeout(wait, 100));
    wait();
  }
})();
