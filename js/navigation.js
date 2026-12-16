// Single-page navigation between the "repairs" and "solar" views.
window.App = window.App || {};

/**
 * Show a view and optionally scroll to (and flash) an element inside it.
 * @param {string} view     View name: the element id without the "view-" prefix.
 * @param {string} [focusId] Id of an element to scroll to and highlight.
 */
App.go = function go(view, focusId) {
  document.querySelectorAll('.view').forEach(v =>
    v.classList.toggle('active', v.id === 'view-' + view));
  document.querySelectorAll('nav a[data-go]').forEach(a =>
    a.classList.toggle('active', a.dataset.go === view));

  const target = focusId ? document.getElementById(focusId) : null;
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.remove('flash');
    void target.offsetWidth; // restart the animation
    target.classList.add('flash');
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};
