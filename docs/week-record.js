(() => {
  const prefix = 'fieldnotes:passed:';
  const summary = document.getElementById('training-record');
  const weeks = summary
    ? JSON.parse(document.getElementById('home-periods').textContent).filter(p => p.id.startsWith('week-')).map(p => p.id)
    : [...document.querySelectorAll('.weekrow')].map(el => el.id);

  function restore() {
    try {
      const passed = new Set(weeks.filter(id => localStorage.getItem(prefix + id) === '1'));
      for (const box of document.querySelectorAll('[data-pass]')) {
        box.checked = passed.has(box.dataset.pass);
        box.parentElement.hidden = false;
      }
      if (summary) {
        document.getElementById('week-progress').value = passed.size;
        document.getElementById('week-total').textContent = passed.size + ' / ' + weeks.length + ' 週';
        summary.hidden = false;
      }
    } catch {
      for (const label of document.querySelectorAll('.week-check')) label.hidden = true;
      if (summary) summary.hidden = true;
    }
  }
  document.addEventListener('change', event => {
    const box = event.target.closest('[data-pass]');
    if (!box) return;
    try {
      if (box.checked) localStorage.setItem(prefix + box.dataset.pass, '1');
      else localStorage.removeItem(prefix + box.dataset.pass);
    } catch {
      box.checked = !box.checked;
      box.parentElement.title = 'このブラウザーでは記録を保存できません';
      return;
    }
    restore();
  });
  restore();
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', restore);
})();
