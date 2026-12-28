(() => {
  const nav = document.querySelector('.plan-switch');
  const links = [...nav.querySelectorAll('a')];
  const panels = [...nav.parentElement.children].filter(el => el !== nav);
  const defaultPanel = 'weekly-list';
  function viewFor(el) {
    if (el?.closest('#prep-english')) return 'prep-english';
    if (el?.closest('#prep')) return 'prep';
    if (el?.closest('#calendar')) return 'calendar';
    return 'weekly-list';
  }
  function selectView(scroll) {
    const target = document.getElementById(location.hash.slice(1));
    const active = target && panels.some(el => el.contains(target)) ? viewFor(target) : defaultPanel;
    for (const panel of panels) panel.hidden = viewFor(panel) !== active;
    for (const link of links) {
      if (link.hash === '#' + active) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
    if (target?.matches('details')) target.open = true;
    if (scroll && target) {
      const visibleTarget = target.closest('.session-slots') ? document.getElementById('calendar') : target;
      visibleTarget.scrollIntoView({block:'start'});
    }
  }
  selectView(Boolean(location.hash));
  window.addEventListener('hashchange', () => selectView(true));
  const note = document.querySelector('#prep-people .prep-note');
  if (navigator.clipboard?.writeText && note) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-template';
    button.textContent = '打診文をコピー';
    const status = document.createElement('span');
    status.setAttribute('role','status');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(note.querySelector('p').textContent);
        status.textContent = 'コピーしました';
      } catch { status.textContent = '本文を選択してコピーできます'; }
    });
    note.append(button,status);
  }
})();
