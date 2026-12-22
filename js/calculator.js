// Solar savings calculator (ported from calculator-draft) + Vizcacha tip on the bill field.
(() => {
  const viz = App.vizcacha;

  /* ---------- Math ----------
   * Maelo's formula:  S(n) = B × 12 × p × ((1 + r)^n − 1) / r
   *   B = monthly electric bill, p = savings % (decimal),
   *   r = yearly inflation of the electric rate (decimal), n = years.
   */
  const growth = (r, n) => r === 0 ? n : (Math.pow(1 + r, n) - 1) / r;

  function calc(bill, a, years) {
    const p = a.save / 100, r = a.rate / 100;
    const out = bill * 12 * growth(r, years);   // paid to the utility without Maelo, n years
    const total = out * p;                      // S(n): savings
    return { total, out, w: out - total };
  }

  function parseBill(t) {
    const s = String(t).trim().replace(/^\$/, '');
    if (!s) return { err: 'Enter your monthly bill to see an estimate.' };
    if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(s)) return { err: 'Use numbers only, for example 300.' };
    const n = +s.replace(/,/g, '');
    if (n <= 0) return { err: 'Enter an amount above $0.' };
    if (n > 5000) return { err: 'Enter an amount up to $5,000.' };
    return { n };
  }

  /* ---------- State ---------- */
  const $ = id => document.getElementById('sc-' + id);
  const KEY = 'maelo-calc-v2'; // new key so old saved 20% settings don't come back
  const fmt = n => '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
  const SITE = { save: 75, rate: 4 };
  const BASE = { save: 75, rate: 4 };
  const KNOBS = [
    ['save', 'First-year savings', 0, 80, 1],
    ['rate', 'Electricity inflation per year (r)', 0, 12, .5]
  ];
  const fresh = () => ({ bill: '300', years: 10, a: { ...BASE } });

  let S = fresh();
  try {
    const o = JSON.parse(localStorage.getItem(KEY));
    if (o && o.a && KNOBS.every(k => Number.isFinite(o.a[k[0]])) && [5, 10, 25].includes(o.years)) {
      S = { bill: String(o.bill), years: o.years, a: o.a };
    }
  } catch { }

  $('years').innerHTML = [5, 10, 25].map(y => `<button type="button" data-y="${y}">${y} years</button>`).join('');
  $('knobs').innerHTML = KNOBS.map(([k, label, min, max, step]) =>
    `<div class="sv-row"><label for="sc-k-${k}">${label}</label><output id="sc-o-${k}" for="sc-k-${k}"></output></div>` +
    `<input type="range" id="sc-k-${k}" min="${min}" max="${max}" step="${step}">`).join('');

  /* ---------- Render ---------- */
  function draw() {
    const p = parseBill(S.bill), a = S.a, bill = $('bill');
    $('err').textContent = p.err || '';
    bill.setAttribute('aria-invalid', !!p.err);
    if (document.activeElement !== bill) bill.value = S.bill;
    if (p.n) $('slide').value = p.n;
    $('years').querySelectorAll('[data-y]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.y === S.years));
    KNOBS.forEach(([k]) => { $('k-' + k).value = a[k]; $('o-' + k).textContent = a[k] + '%'; });
    $('disc').textContent = `This is an estimate, not a quote. It assumes ${a.save}% savings and electricity going up ${a.rate}% a year.`;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { }

    $('cols').style.visibility = p.err ? 'hidden' : '';
    if (p.err) {
      $('lead').textContent = 'You could save';
      $('total').textContent = '$—';
      ['after', 'month', 'site'].forEach(i => $(i).textContent = '');
      return;
    }

    const r = calc(p.n, a, S.years);
    const { out, w } = r;
    const max = Math.max(out, w);

    $('lead').textContent = r.total < 0 ? 'You would pay' : 'You could save';
    $('total').textContent = fmt(r.total);
    $('after').textContent = r.total < 0 ? `more in ${S.years} years` : `in ${S.years} years`;
    $('v0').textContent = fmt(out);
    $('v1').textContent = fmt(w);
    $('c0').style.height = out / max * 100 + '%';
    $('c1').style.height = w / max * 100 + '%';

    const g = (out - w) / max * 100;
    $('gap').hidden = g <= 0;
    $('gap').style.height = Math.max(0, g) + '%';
    $('gap').textContent = g >= 11 ? 'You save ' + fmt(r.total) : '';

    $('month').textContent = `That is ${fmt(p.n * a.save / 100)} less every month in the first year.`;
    $('site').textContent = `The current website shows about ${fmt(calc(p.n, SITE, S.years).total)} for this bill (75% savings, worked out from its results).`;
  }

  function real() {
    const t = ['r0', 'r1', 'r2'].map(i => $(i).value.trim().replace(/^\$/, '').replace(/,/g, ''));
    if (t.some(x => !x)) { $('real').textContent = ''; return; }
    const v = t.map(x => /^\d+(\.\d+)?$/.test(x) ? +x : NaN), d = v[0] - v[1] - v[2];
    $('real').textContent = !v.every(Number.isFinite) || !v[0]
      ? 'Use numbers only, with a first bill above $0.'
      : d < 0 ? `This customer pays ${fmt(d)} more a month.`
        : `Real savings: ${fmt(d)} a month (${(d / v[0] * 100).toFixed(1)}%).`;
  }

  /* ---------- Events ---------- */
  $('bill').addEventListener('input', e => { S.bill = e.target.value; draw(); });
  $('slide').addEventListener('input', e => { S.bill = $('bill').value = e.target.value; draw(); });
  $('years').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) { S.years = +b.dataset.y; draw(); }
  });
  KNOBS.forEach(([k]) => $('k-' + k).addEventListener('input', e => { S.a[k] = +e.target.value; draw(); }));
  $('reset').addEventListener('click', () => { S = fresh(); draw(); });
  ['r0', 'r1', 'r2'].forEach(i => $(i).addEventListener('input', real));

  /* ---------- Vizcacha tip: user sits on the bill field without typing ---------- */
  const IDLE_TIP_MS = 6000;
  const billInput = $('bill');
  let idle;
  billInput.addEventListener('focus', () => {
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (document.activeElement !== billInput || viz.isOut()) return;
      viz.popOut();
      viz.render('It\'s the "Total Amount Due" on page 1 of your PG&amp;E bill.', [
        { label: 'Got it', kind: 'primary', on: () => { viz.hide(); billInput.focus(); } }
      ]);
    }, IDLE_TIP_MS);
  });
  billInput.addEventListener('input', () => clearTimeout(idle));
  billInput.addEventListener('blur', () => clearTimeout(idle));

  draw();
})();
