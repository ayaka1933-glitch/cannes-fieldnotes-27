(() => {
  const checks = [...document.querySelectorAll('[data-task]')];
  const progress = document.getElementById('check-progress');
  const range = document.getElementById('week-range');
  const storageNote = document.getElementById('check-storage');
  let monday;
  function weekStart() {
    const day = new Date().toLocaleDateString('sv-SE', {timeZone:'Asia/Tokyo'});
    const start = new Date(day + 'T12:00:00Z');
    start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
    return start.toISOString().slice(0, 10);
  }
  function key(task) {
    const period = ['english', 'brief'].includes(task) ? monday : 'preparation';
    return 'fieldnotes.weekly.v1.' + period + '.' + task;
  }
  function report() {
    const done = checks.filter(box => box.checked).length;
    progress.value = done + ' / ' + checks.length + ' 完了';
    document.getElementById('check-meter').value = done;
  }
  function storageUnavailable() {
    storageNote.textContent = 'このブラウザではチェックを保存できません。';
  }
  function restore() {
    monday = weekStart();
    const start = new Date(monday + 'T12:00:00Z');
    const format = date => (date.getUTCMonth() + 1) + '/' + date.getUTCDate();
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 6);
    range.textContent = format(start) + ' – ' + format(end);
    try {
      for (const box of checks) box.checked = localStorage.getItem(key(box.dataset.task)) === '1';
    } catch { storageUnavailable(); }
    report();
  }
  for (const box of checks) box.addEventListener('change', () => {
    const checked = box.checked;
    if (monday !== weekStart()) restore();
    box.checked = checked;
    try {
      if (checked) localStorage.setItem(key(box.dataset.task), '1');
      else localStorage.removeItem(key(box.dataset.task));
    } catch { storageUnavailable(); }
    report();
  });
  restore();
  window.addEventListener('pageshow', restore);
  window.addEventListener('storage', restore);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) restore(); });
  function rollover() {
    if (weekStart() !== monday) restore();
    const nowInJapan = Date.now() + 9 * 3600000;
    window.setTimeout(rollover, 86400000 - nowInJapan % 86400000 + 200);
  }
  rollover();

  for (const lane of document.querySelectorAll('.case-lane')) {
    const track = lane.querySelector('.exhibit-track');
    const pager = lane.querySelector('.lane-paging');
    const [previous, next] = pager.querySelectorAll('button');
    const count = pager.querySelector('output');
    const year = lane.querySelector('select');
    let cards = [];
    let frame = 0;

    function starts() {
      const inset = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const left = track.getBoundingClientRect().left + inset;
      return cards.map(card => card.getBoundingClientRect().left - left + track.scrollLeft);
    }
    function sync() {
      frame = 0;
      const offsets = starts();
      const end = track.scrollWidth - track.clientWidth;
      const first = offsets.findIndex((start, index) => start + cards[index].offsetWidth > track.scrollLeft + 2);
      const right = track.getBoundingClientRect().right;
      let last = Math.max(0, first);
      while (last + 1 < cards.length && cards[last + 1].getBoundingClientRect().right <= right + 2) last++;
      const from = Math.max(1, first + 1);
      count.value = (last + 1 > from ? from + '–' + (last + 1) : from) + ' / ' + cards.length;
      previous.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= end - 2;
    }
    function refresh() {
      if (year) for (const card of track.children) card.hidden = Boolean(year.value) && card.dataset.year !== year.value;
      cards = [...track.children].filter(card => !card.hidden);
      track.scrollLeft = 0;
      sync();
    }
    function move(step) {
      const points = starts();
      const left = track.scrollLeft;
      const target = step > 0 ? points.find(x => x > left + 3) : points.reverse().find(x => x < left - 3);
      track.scrollTo({left:target ?? (step > 0 ? track.scrollWidth : 0), behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    track.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const step = event.key === 'ArrowRight' ? 1 : -1;
      const card = event.target.closest('.deck-card');
      if (card) cards[cards.indexOf(card) + step]?.querySelector('a')?.focus();
      else move(step);
    });
    function queueSync() {
      if (!frame) frame = requestAnimationFrame(sync);
    }
    track.addEventListener('scroll', queueSync, {passive:true});
    window.addEventListener('resize', queueSync);
    window.addEventListener('pageshow', sync);
    year?.addEventListener('change', refresh);
    pager.hidden = false;
    refresh();
  }
})();
