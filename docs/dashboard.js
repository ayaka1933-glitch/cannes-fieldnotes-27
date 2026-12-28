(() => {
  const clock = document.querySelector('.festival-clock');
  const {start, eventStart, eventEnd} = clock.dataset;
  const byId = id => document.getElementById(id);
  function updateCountdown() {
    const today = new Date().toLocaleDateString('sv-SE', {timeZone:'Asia/Tokyo'});
    const days = Math.round((Date.parse(eventStart) - Date.parse(today)) / 86400000);
    byId('count-label').textContent = days > 0 ? '大会週まで、あと' : '2027年の大会週';
    byId('count-value').textContent = days > 0 ? String(days) : today <= eventEnd ? '開催中' : '終了';
    byId('count-unit').textContent = days > 0 ? '日' : '';
    clock.classList.toggle('is-event', days <= 0);
    const totalDays = Math.round((Date.parse(eventStart) - Date.parse(start)) / 86400000);
    const elapsed = Math.max(0, Math.min(1, 1 - days / totalDays));
    const rail = document.querySelector('.time-rail');
    rail.style.setProperty('--elapsed', elapsed);
    rail.setAttribute('aria-valuenow', String(Math.round(elapsed * 100)));
    rail.setAttribute('aria-valuetext', days > 0 ? '6月21日まであと' + days + '日' : '大会週に到達');
  }
  function tick() {
    updateCountdown();
    const now = Date.now();
    const japanTime = now + 9 * 3600000;
    window.setTimeout(tick, 86400000 - japanTime % 86400000 + 100);
  }
  tick();
  window.addEventListener('pageshow', updateCountdown);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) updateCountdown(); });
})();
