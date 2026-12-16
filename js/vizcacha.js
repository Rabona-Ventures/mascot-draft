window.App = window.App || {};

App.vizcacha = (() => {
  const { go, content } = App;
  const burrow = document.getElementById('burrow');
  const bubble = document.getElementById('bubble');
  const body = document.getElementById('bubbleBody');
  const state = { answers: {}, path: null, dismissed: false };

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

  function goHome(msg) {
    if (msg) {
      render(msg, []);
      setTimeout(hide, 1800);
    } else {
      hide();
    }
  }

  // ---------- Bubble rendering ----------
  /**
   * @param {string} msg   HTML message.
   * @param {{label:string, kind?:string, on:Function}[]} opts Buttons.
   * @param {string} [extra] HTML placed above the message.
   */
  function render(msg, opts, extra = '') {
    body.innerHTML = extra + '<div class="msg">' + msg + '</div><div class="opts"></div>';
    const box = body.querySelector('.opts');
    opts.forEach(o => {
      const b = document.createElement('button');
      b.className = 'opt ' + (o.kind || '');
      b.textContent = o.label;
      b.onclick = o.on;
      box.appendChild(b);
    });
  }

  const progressBar = (i, n) =>
    '<div class="progress">' +
    Array.from({ length: n }, (_, k) => '<i class="' + (k <= i ? 'on' : '') + '"></i>').join('') +
    '</div>';

  /** Ask a list of questions one by one, accumulating points, then call onDone(points). */
  function askSeries(questions, i, pts, onDone) {
    if (i === questions.length) return onDone(pts);
    const q = questions[i];
    render(q.q, q.a.map(([label, p]) => ({
      label,
      on: () => {
        state.answers[q.k] = label;
        askSeries(questions, i + 1, pts + p, onDone);
      }
    })), progressBar(i, questions.length));
  }

  // ---------- 1. Welcome ----------
  function welcome(again) {
    render(again
      ? 'Hi again! Do you already have solar, or are you thinking about it?'
      : "Hi, I'm the Vizcacha, Maelo's lookout. Do you already have solar, or are you thinking about it?", [
      { label: 'I have solar', kind: 'primary', on: () => { state.path = 'have'; go('repairs', 'services'); startHealthIntro(); } },
      { label: "I'm thinking about it", on: () => { state.path = 'thinking'; go('solar'); startQuizIntro(); } },
      { label: 'Just looking', kind: 'link', on: () => goHome("No problem. I'll be in my burrow if you need me.") }
    ]);
  }

  // ---------- 2a. Solar Health Check ----------
  function startHealthIntro() {
    render("Let's run a quick Solar Health Check. Three questions, 20 seconds.", [
      { label: 'Start the check', kind: 'primary', on: startHealth },
      { label: 'Maybe later', kind: 'link', on: () => goHome('Okay! Tap my burrow anytime.') }
    ]);
  }

  function startHealth() {
    state.answers = {};
    state.path = 'have';
    askSeries(content.health, 0, 0, healthResult);
  }

  function healthResult(pts) {
    const score = Math.max(1, 5 - pts);
    const suns = '<div class="suns">' +
      Array.from({ length: 5 }, (_, k) => '<span class="' + (k < score ? '' : 'off') + '">&#9728;&#65039;</span>').join('') +
      '</div>';
    const orphan = state.answers.installer === 'No, they closed';
    const msg = score >= 4
      ? 'Your system looks healthy: <b>' + score + ' out of 5 suns</b>. Want a pro to confirm anyway?'
      : (orphan ? "Orphaned system? Happens a lot. Let's take a look. " : "Something's off. ") +
      'You got <b>' + score + ' out of 5 suns</b>.';
    render(msg, [
      { label: 'Request service', kind: 'primary', on: () => showSummary('service') },
      { label: 'Call (415) 295-6140', on: () => goHome('Calling the team... (in the real site this opens your phone).') }
    ], suns);
  }

  // ---------- 2b. Sunny rock quiz ----------
  function startQuizIntro() {
    render("Is your home a sunny rock? Four quick questions and I'll tell you honestly. If solar won't save you money, I'll tell you.", [
      { label: "Let's find out", kind: 'primary', on: startQuiz },
      { label: 'Maybe later', kind: 'link', on: () => goHome('Okay! Tap my burrow anytime.') }
    ]);
  }

  function startQuiz() {
    state.answers = {};
    askSeries(content.quiz, 0, 0, quizResult);
  }

  function quizResult(pts) {
    let title, msg;
    if (pts >= 6) {
      title = '&#9728;&#65039; Sunny rock!';
      msg = 'Your home looks like a great fit. Let an advisor confirm your savings in a free 15-minute call.';
    } else if (pts >= 3) {
      title = '&#9925; Partly shady';
      msg = 'Solar could work, but it depends on the details. A 15-minute call will tell you for sure.';
    } else {
      title = '&#127761; Not yet';
      msg = "Honestly, solar may not save you money right now. If anything changes, I'll be right here.";
    }
    render('<b>' + title + '</b><br>' + msg, pts >= 3 ? [
      { label: 'Book a free 15-minute call', kind: 'primary', on: () => showSummary('call') },
      { label: 'Try the savings calculator', on: () => { go('solar', 'calculator'); goHome(); } }
    ] : [
      { label: 'Read the 2026 Homeowner Guide', on: () => goHome('Good call. Knowledge first!') },
      { label: 'Talk to someone anyway', kind: 'link', on: () => showSummary('call') }
    ]);
  }

  // ---------- 3. Hand-off with context ----------
  function showSummary(kind) {
    const lines = Object.entries(state.answers)
      .map(([k, v]) => '<div><b>' + (content.answerLabels[k] || k) + ':</b> ' + v + '</div>')
      .join('');
    render(kind === 'service'
      ? "I'll pass your answers to the team so you don't have to repeat them:"
      : "Pick a time and I'll attach your answers to the booking:", [
      { label: kind === 'service' ? 'Send service request' : 'Choose a time', kind: 'primary', on: () => done(kind) },
      { label: 'Back', kind: 'link', on: () => welcome(true) }
    ]);
    body.querySelector('.msg').insertAdjacentHTML('afterend',
      '<div class="summary">' + (lines || '<div>No answers yet</div>') + '</div>');
  }

  function showBook() {
    render('Booking a free 15-minute call? Answer 4 quick questions first and your advisor will come prepared.', [
      { label: 'Sure, quick questions', kind: 'primary', on: startQuiz },
      { label: 'Skip, just book', on: () => done('call') }
    ]);
  }

  function done(kind) {
    confetti();
    render(kind === 'service'
      ? 'Request sent! The team will call you today. Have a photo of your inverter handy.'
      : "You're booked! (In the real site this opens the Google Calendar booking.)", []);
    setTimeout(hide, 3800);
  }

  function confetti() {
    const r = burrow.getBoundingClientRect();
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('div');
      s.className = 'confetti';
      s.textContent = i % 2 ? '☀️' : '✨';
      s.style.left = (r.left + 30 + Math.random() * 110) + 'px';
      s.style.top = (r.top + 60 + Math.random() * 40) + 'px';
      s.style.animationDelay = (Math.random() * .3) + 's';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1900);
    }
  }

  // ---------- First visit / restart ----------
  function start() {
    state.answers = {};
    state.dismissed = false;
    go('repairs');
    hide();
    setTimeout(() => {
      if (!state.dismissed) { popOut(); welcome(false); }
    }, 2200);
  }

  // ---------- Events ----------
  burrow.addEventListener('click', () => {
    if (isOut()) return;
    popOut();
    welcome(true);
  });
  burrow.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); burrow.click(); }
  });
  document.getElementById('closeBubble').addEventListener('click', () => {
    state.dismissed = true;
    hide();
  });

  return { popOut, hide, render, isOut, start, showBook, startHealth };
})();
