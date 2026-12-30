(() => {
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
