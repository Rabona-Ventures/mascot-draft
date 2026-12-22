// Prototype stand-in for the backend: saves Vizcacha leads in this browser
// (localStorage) and shows them in a "team view" table. In Wix, save() becomes a
// backend call that inserts the same fields into a CMS collection (see README).
window.App = window.App || {};

App.leads = (() => {
  const KEY = 'maelo-vizcacha-leads';
  const COLUMNS = [
    ['createdAt', 'Date'], ['type', 'Type'], ['firstName', 'First name'], ['lastName', 'Last name'],
    ['phone', 'Phone'], ['email', 'Email'], ['callTime', 'Call time'], ['path', 'Path'],
    ['result', 'Result'], ['answers', 'Answers']
  ];

  const all = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

  function save(lead) {
    const row = { createdAt: new Date().toLocaleString('en-US'), page: location.hash || '/', ...lead };
    const list = all();
    list.unshift(row);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { }
    console.log('Vizcacha lead saved', row);
    return row;
  }

  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function open() {
    const list = all();
    const panel = document.getElementById('leadsPanel');
    panel.querySelector('.leads-count').textContent = list.length + (list.length === 1 ? ' lead' : ' leads');
    panel.querySelector('tbody').innerHTML = list.length
      ? list.map(r => '<tr>' + COLUMNS.map(([k]) => '<td>' + esc(r[k]) + '</td>').join('') + '</tr>').join('')
      : '<tr><td colspan="' + COLUMNS.length + '" class="leads-empty">No leads yet. Finish the Vizcacha form to add one.</td></tr>';
    panel.hidden = false;
  }

  function init() {
    const panel = document.getElementById('leadsPanel');
    panel.querySelector('thead').innerHTML = '<tr>' + COLUMNS.map(([, h]) => '<th>' + h + '</th>').join('') + '</tr>';
    document.getElementById('openLeads').addEventListener('click', open);
    panel.querySelector('.leads-close').addEventListener('click', () => { panel.hidden = true; });
    panel.querySelector('.leads-clear').addEventListener('click', () => { localStorage.removeItem(KEY); open(); });
    panel.addEventListener('click', e => { if (e.target === panel) panel.hidden = true; });
  }

  return { save, all, open, init, COLUMNS };
})();
