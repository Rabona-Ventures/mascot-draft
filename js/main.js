(() => {
  const { go, vizcacha: viz } = App;

  const on = (selector, handler) =>
    document.querySelectorAll(selector).forEach(el =>
      el.addEventListener('click', e => { e.preventDefault(); handler(el); }));

  on('[data-go]', el => go(el.dataset.go));
  on('[data-book]', () => { viz.popOut(); viz.showBook(); });
  on('[data-service]', () => { viz.popOut(); viz.startHealth(); });

  document.getElementById('restart').addEventListener('click', viz.start);
  viz.start();
})();
