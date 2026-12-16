(() => {
  const viz = App.vizcacha;
  const bill = document.getElementById('bill');
  const out = document.getElementById('calcOut');
  const IDLE_TIP_MS = 6000;
  const SAVINGS_TARGET = 0.2; // 20%+

  let idle;
  bill.addEventListener('focus', () => {
    clearTimeout(idle);
    idle = setTimeout(() => {
      if (bill.value || viz.isOut()) return;
      viz.popOut();
      viz.render('Tip: your monthly total is on page 1 of your PG&amp;E statement, under "Total Amount Due".', [
        { label: 'Got it', kind: 'primary', on: () => { viz.hide(); bill.focus(); } }
      ]);
    }, IDLE_TIP_MS);
  });
  bill.addEventListener('input', () => clearTimeout(idle));

  document.getElementById('calcBtn').addEventListener('click', () => {
    const v = +bill.value;
    out.textContent = v > 0
      ? 'Rough estimate: about $' + Math.round(v * SAVINGS_TARGET * 12).toLocaleString() +
      ' or more saved per year (20%+ target). An advisor confirms the real number.'
      : 'Enter your monthly bill first.';
  });
})();
