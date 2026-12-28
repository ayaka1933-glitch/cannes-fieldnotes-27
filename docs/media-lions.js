(() => {
  const form = document.querySelector('.ml-filters');
  if (form) {
    const cards = [...document.querySelectorAll('.ml-card')];
    const fields = form.elements;
    const more = document.getElementById('ml-more');
    const count = document.getElementById('ml-count');
    const empty = document.getElementById('ml-empty');
    const normalize = value => value.normalize('NFKC').toLocaleLowerCase().trim();
    const text = cards.map(card => normalize(card.textContent));
    const pageSize = 24;
    let limit = pageSize;
    function display() {
      const terms = normalize(fields.q.value).split(/\s+/).filter(Boolean);
      let matched = 0;
      for (const [i, card] of cards.entries()) {
        const match = (!fields.year.value || card.dataset.year === fields.year.value)
          && (!fields.rank.value || card.dataset.rank === fields.rank.value)
          && (!fields.board.checked || card.dataset.board === '1')
          && (!fields.video.checked || card.dataset.video === '1')
          && (!fields.youtube.checked || card.dataset.youtube === '1')
          && (!fields.note.checked || card.dataset.note === '1')
          && terms.every(term => text[i].includes(term));
        if (match) matched += 1;
        card.hidden = !match || matched > limit;
      }
      count.value = matched + '件';
      empty.hidden = matched > 0;
      more.hidden = matched <= limit;
      more.textContent = '次の' + Math.min(pageSize, Math.max(0, matched - limit)) + '件を表示';
    }
    function save() {
      const url = new URL(location.href);
      for (const key of ['year', 'rank', 'q', 'board', 'video', 'youtube', 'note', 'limit']) url.searchParams.delete(key);
      for (const [key, val] of new FormData(form)) if (val) url.searchParams.set(key, val);
      if (limit > pageSize) url.searchParams.set('limit', String(limit));
      history.replaceState(null, '', url);
    }
    function restore() {
      const params = new URLSearchParams(location.search);
      for (const key of ['year', 'rank', 'q']) fields[key].value = params.get(key) || '';
      for (const key of ['board', 'video', 'youtube', 'note']) fields[key].checked = params.has(key);
      limit = Math.min(cards.length, Math.max(pageSize, Number(params.get('limit')) || 0));
      display();
    }
    function changed() { limit = pageSize; display(); save(); }
    form.addEventListener('input', changed);
    form.addEventListener('submit', event => { event.preventDefault(); changed(); });
    more.addEventListener('click', () => {
      const wasHidden = new Set(cards.filter(card => card.hidden));
      limit += pageSize;
      display(); save();
      const firstNew = cards.find(card => wasHidden.has(card) && !card.hidden);
      firstNew?.focus({preventScroll:true});
    });
    restore(); form.hidden = false;
    window.addEventListener('popstate', restore);
    return;
  }
  const poster = document.querySelector('.ml-film-poster img');
  if (poster) {
    const checkPoster = () => { poster.hidden = poster.naturalWidth < 300; };
    poster.addEventListener('error', checkPoster);
    poster.addEventListener('load', checkPoster);
    if (poster.complete) checkPoster();
    const highResolution = new Image();
    highResolution.onload = () => {
      if (highResolution.naturalWidth >= 640) poster.src = highResolution.src;
    };
    highResolution.src = poster.dataset.large;
  }
  const back = document.querySelector('[data-library-back]');
  if (back && document.referrer) {
    const ref = new URL(document.referrer), library = new URL(back.href);
    if (ref.origin === library.origin && ref.pathname === library.pathname) {
      library.search = ref.search; back.href = library.href;
    }
  }
  const triggers = [...document.querySelectorAll('.ml-zoom')];
  if (!triggers.length || typeof HTMLDialogElement === 'undefined') return;
  const viewer = document.createElement('dialog');
  viewer.className = 'ml-viewer';
  viewer.setAttribute('aria-label', '作品画像の拡大表示');
  viewer.innerHTML = '<div><a target="_blank" rel="noopener">元画像を開く ↗</a><button type="button">閉じる ×</button></div><img>';
  document.body.append(viewer);
  const image = viewer.querySelector('img'), original = viewer.querySelector('a');
  let current;
  for (const trigger of triggers) trigger.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    current = trigger;
    const preview = trigger.querySelector('img');
    image.alt = preview.alt; image.src = preview.src; original.href = trigger.href;
    viewer.showModal();
    const full = new Image();
    full.onload = () => { if (current === trigger && viewer.open) image.src = full.src; };
    full.src = trigger.href;
  });
  viewer.querySelector('button').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
})();
