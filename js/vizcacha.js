window.App = window.App || {};

App.vizcacha = (() => {
  const { go, content, leads } = App;
  const burrow = document.getElementById('burrow');
  const bubble = document.getElementById('bubble');
  const body = document.getElementById('bubbleBody');
  // path: 'have' | 'thinking' | null; result: e.g. "Needs a look (1/5)"
  const state = { answers: {}, path: null, result: null, dismissed: false };

  // ---------- Burrow states ----------
  const isOut = () => burrow.classList.contains('out');

  function popOut() {
    if (isOut()) return;
    burrow.classList.remove('peek');
    burrow.classList.add('out', 'jump');
    setTimeout(() => burrow.classList.remove('jump'), 650);
    setTimeout(() => bubble.classList.add('show'), 250);
  }

  function hide() {
    bubble.classList.remove('show');
    setTimeout(() => {
      burrow.classList.remove('out');
      burrow.classList.add('peek');
    }, 150);
  }

  /** Say one last line, then go back into the burrow. */
  function sayAndHide(msg, ms = 2600) {
    render(msg, []);
    setTimeout(hide, ms);
  }

  function reset() {
    state.answers = {};
    state.path = null;
    state.result = null;
  }

  // ---------- Bubble rendering ----------
  /**
   * @param {string} msg   HTML message (keep it to one short sentence).
   * @param {{label:string, kind?:string, on:Function}[]} opts Buttons.
   * @param {string} [extra] HTML placed above the message.
   * @param {boolean} [row] Lay short answer buttons side by side.
   */
  function render(msg, opts, extra = '', row = false) {
    body.innerHTML = extra + '<div class="msg">' + msg + '</div><div class="opts' + (row ? ' row' : '') + '"></div>';
    const box = body.querySelector('.opts');
    opts.forEach(o => {
      const b = document.createElement('button');
      b.className = 'opt ' + (o.kind || '');
      b.textContent = o.label;
      b.onclick = o.on;
      box.appendChild(b);
    });
  }

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const progressBar = (i, n) =>
    '<div class="progress">' +
    Array.from({ length: n }, (_, k) => '<i class="' + (k <= i ? 'on' : '') + '"></i>').join('') +
    '</div>';

  /** Big sun meter: the score is readable at a glance. */
  const sunMeter = score =>
    '<div class="meter"><div class="suns">' +
    Array.from({ length: 5 }, (_, k) => '<span class="' + (k < score ? '' : 'off') + '">&#9728;&#65039;</span>').join('') +
    '</div><b>' + score + '/5</b></div>';

  /** Ask questions one by one as quick taps, then call onDone(points). */
  function askSeries(questions, i, pts, onDone) {
    if (i === questions.length) return onDone(pts);
    const q = questions[i];
    render(q.q, q.a.map(([label, p]) => ({
      label,
      on: () => {
        state.answers[q.k] = { q: q.q, a: label };
        askSeries(questions, i + 1, pts + p, onDone);
      }
    })), progressBar(i, questions.length), true);
  }

  // ---------- 1. Welcome ----------
  function welcome(first) {
    render(first ? "Hi, I'm the Vizcacha. Do you already have solar?" : 'Do you already have solar?', [
      { label: 'I have solar', kind: 'primary', on: () => { go('repairs', 'services'); startHealth(); } },
      { label: "I'm thinking about it", on: () => { go('solar'); startQuiz(); } }
    ]);
  }

  // ---------- 2a. Solar Health Check ----------
  function startHealth() {
    reset();
    state.path = 'have';
    askSeries(content.health, 0, 0, healthResult);
  }

  function healthResult(pts) {
    const score = Math.max(1, 5 - pts);
    const title = score >= 4 ? 'Looks healthy' : score >= 3 ? 'Worth a check' : 'Needs a look';
    state.result = title + ' (' + score + '/5)';
    render('<b>' + title + '</b>', [
      { label: 'Request service', kind: 'primary', on: () => contactForm('service') },
      { label: 'Call (415) 295-6140', on: () => sayAndHide('Opening your phone...') }
    ], sunMeter(score));
  }

  // ---------- 2b. Sunny rock quiz ----------
  function startQuiz() {
    reset();
    state.path = 'thinking';
    askSeries(content.quiz, 0, 0, quizResult);
  }

  function quizResult(pts) {
    const score = Math.max(1, Math.min(5, Math.round(pts / 8 * 5)));
    const fit = pts >= 3;
    const title = pts >= 6 ? 'Sunny rock!' : fit ? 'Could work' : 'Not a fit yet';
    state.result = title + ' (' + score + '/5)';
    render('<b>' + title + '</b>', fit ? [
      { label: 'Book a free 15-min call', kind: 'primary', on: () => contactForm('call') },
      { label: 'See my savings', on: () => { go('solar', 'calculator'); hide(); } }
    ] : [
      { label: 'Talk to us anyway', on: () => contactForm('call') }
    ], sunMeter(score));
  }

  // ---------- 3. Contact form: the answers travel with it ----------
  const FIELDS = [
    { k: 'firstName', label: 'First name', type: 'text', auto: 'given-name', check: v => v.length >= 1 || 'Enter your first name.' },
    { k: 'lastName', label: 'Last name', type: 'text', auto: 'family-name', check: v => v.length >= 1 || 'Enter your last name.' },
    { k: 'phone', label: 'Phone number', type: 'tel', auto: 'tel', check: v => v.replace(/\D/g, '').length >= 10 || 'Enter a 10-digit phone number.' },
    { k: 'email', label: 'Email', type: 'email', auto: 'email', check: v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || 'Enter a valid email.' }
  ];

  /** One line that tells the visitor their answers go along. */
  function answersNote() {
    if (!state.result) return '';
    return '<div class="carry">&#10003; Your check goes with it: <b>' + esc(state.result) + '</b></div>';
  }

  /** @param {'service'|'call'} kind */
  function contactForm(kind) {
    render(kind === 'service' ? 'Who should the team call?' : 'Who should we call?', [], answersNote());
    const form = document.createElement('form');
    form.className = 'lead';
    form.noValidate = true;
    form.innerHTML =
      '<div class="lead-row">' + FIELDS.slice(0, 2).map(fieldHtml).join('') + '</div>' +
      FIELDS.slice(2).map(fieldHtml).join('') +
      '<p class="lead-err" role="alert"></p>' +
      '<button class="opt primary" type="submit">Next</button>' +
      '<p class="lead-note">We only use this to contact you.</p>';
    body.querySelector('.opts').replaceWith(form);
    form.elements.firstName.focus();

    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = {};
      for (const f of FIELDS) {
        const input = form.elements[f.k];
        const v = input.value.trim();
        const ok = f.check(v);
        input.setAttribute('aria-invalid', ok !== true);
        if (ok !== true) { form.querySelector('.lead-err').textContent = ok; input.focus(); return; }
        data[f.k] = v;
      }
      pickCallTime(kind, data);
    });
  }

  const fieldHtml = f =>
    '<label>' + f.label + '<input name="' + f.k + '" type="' + f.type + '" autocomplete="' + f.auto + '"></label>';

  // ---------- 4. Pick a call time right here (no redirect, answers are kept) ----------
  /** Next business-day slots inside Maelo's hours (Mon–Fri 8am–6pm). */
  function callSlots(now = new Date()) {
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const days = [];
    const d = new Date(now);
    while (days.length < 2) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) days.push(new Date(d));
    }
    return days.flatMap(day => {
      const short = day.toDateString() === tomorrow.toDateString() ? 'Tomorrow' : day.toLocaleDateString('en-US', { weekday: 'short' });
      const full = day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      return [
        { label: short + ' 8–12', value: full + ', 8am–12pm' },
        { label: short + ' 12–6', value: full + ', 12pm–6pm' }
      ];
    });
  }

  function pickCallTime(kind, data) {
    const save = callTime => {
      leads.save({
        type: kind === 'service' ? 'Service request' : '15-min call',
        ...data,
        callTime,
        path: state.path === 'have' ? 'Has solar' : state.path === 'thinking' ? 'Thinking about solar' : 'Direct',
        result: state.result || '',
        answers: Object.values(state.answers).map(x => x.q + ' ' + x.a).join(' | ')
      });
      sayAndHide('Thanks, ' + esc(data.firstName) + '! We\'ll call you ' + (callTime === 'As soon as possible' ? 'soon' : callTime) + '.');
    };
    render('When can we call you?', [
      ...callSlots().map(s => ({ label: s.label, on: () => save(s.value) })),
      { label: 'As soon as possible', kind: 'link', on: () => save('As soon as possible') }
    ], '', true);
  }

  // ---------- Book buttons on the page: same form, no redirect ----------
  function book() {
    reset();
    contactForm('call');
  }

  // ---------- First visit / restart ----------
  function start() {
    reset();
    state.dismissed = false;
    go('repairs');
    hide();
    setTimeout(() => {
      if (!state.dismissed) { popOut(); welcome(true); }
    }, 2200);
  }

  // ---------- Events ----------
  burrow.addEventListener('click', () => {
    if (isOut()) return;
    popOut();
    welcome(false);
  });
  burrow.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); burrow.click(); }
  });
  document.getElementById('closeBubble').addEventListener('click', () => {
    state.dismissed = true;
    hide();
  });

  return { popOut, hide, render, isOut, start, book, startHealth, contactForm };
})();
