(() => {
  const weeks = [...document.querySelectorAll('.weekrow')];
  if (!weeks.length) return;
  const now = new Date();
  const day = now.toLocaleDateString('sv-SE', {timeZone:'Asia/Tokyo'});
  const current = weeks.find(w => w.dataset.start <= day && day <= w.dataset.end);
  const shortcut = document.querySelector('.current-week');
  if (current) {
    shortcut.href = '#' + current.id;
    shortcut.textContent = '今週の練習を見る';
    current.classList.add('is-current');
    if (!location.hash) current.open = true;
  } else if (day >= '2027-06-21') {
    shortcut.href = '#competition';
    shortcut.textContent = '本戦の会期を見る';
  }
  function openTarget(){
    const id = location.hash.slice(1);
    const w = weeks.find(w => w.id === id);
    if (w) w.open = true;
  }
  shortcut.addEventListener('click', () => {
    const w = weeks.find(w => '#' + w.id === shortcut.hash);
    if (w) w.open = true;
  });
  openTarget();
  window.addEventListener('hashchange', openTarget);
})();