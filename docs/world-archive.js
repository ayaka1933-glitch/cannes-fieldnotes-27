(() => {
  const years = [...document.querySelectorAll('.world-year')];
  const nav = document.querySelector('.world-years');
  function chooseYear() {
    const active = years.find(section => '#' + section.id === location.hash) || document.getElementById('y2026');
    for (const section of years) section.hidden = section !== active;
    for (const link of nav.querySelectorAll('a')) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }
  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    chooseYear();
  });
  chooseYear();
  window.addEventListener('popstate', chooseYear);
  window.addEventListener('hashchange', chooseYear);
})();
