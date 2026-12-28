(() => {
  const cards = [...document.querySelectorAll('[data-full-image]')];
  const viewer = document.createElement('dialog');
  if (!cards.length || !viewer.showModal) return;
  viewer.className = 'board-viewer';
  viewer.setAttribute('aria-labelledby', 'viewer-title');
  viewer.innerHTML = `
    <div class="viewer-bar"><strong id="viewer-title"></strong><button type="button" class="viewer-close">閉じる</button></div>
    <div class="viewer-stage"><img alt=""></div>
    <div class="viewer-tools"><button type="button" class="viewer-zoom" aria-pressed="false">拡大</button><a class="viewer-deck" hidden></a><a class="viewer-details">作品詳細へ</a></div>`;
  document.body.append(viewer);
  const image = viewer.querySelector('img');
  const stage = viewer.querySelector('.viewer-stage');
  const zoom = viewer.querySelector('.viewer-zoom');
  const details = viewer.querySelector('.viewer-details');
  let current;
  let zoomed = false;
  let entrance;
  function zoomTo(on) {
    entrance?.cancel();
    zoomed = on;
    stage.classList.toggle('is-zoomed', on);
    if (on && image.naturalWidth) {
      const fit = Math.min(stage.clientWidth / image.naturalWidth, stage.clientHeight / image.naturalHeight);
      image.style.width = Math.ceil(image.naturalWidth * fit * 2.5) + 'px';
    } else image.style.removeProperty('width');
    zoom.setAttribute('aria-pressed', String(on));
    zoom.textContent = on ? '全体表示' : '拡大';
    stage.scrollTo(0, 0);
  }
  function show(card) {
    const thumb = card.querySelector('img').getBoundingClientRect();
    current = card;
    viewer.querySelector('#viewer-title').textContent = card.querySelector('strong').textContent + (card.dataset.credit ? '（' + card.dataset.credit + '）' : '');
    image.alt = card.dataset.imageAlt;
    image.src = card.dataset.fullImage;
    details.href = card.href;
    const deck = viewer.querySelector('.viewer-deck');
    deck.hidden = !card.dataset.deck;
    if (card.dataset.deck) {
      deck.href = card.dataset.deck;
      deck.textContent = '企画書 ' + card.dataset.pages + 'ページ';
    }
    if (!viewer.open) viewer.showModal();
    document.documentElement.classList.add('viewer-active');
    zoomTo(false);
    if (image.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const area = stage.getBoundingClientRect();
      const x = thumb.left + thumb.width / 2 - area.left - area.width / 2;
      const y = thumb.top + thumb.height / 2 - area.top - area.height / 2;
      const scale = Math.max(.16, Math.min(.72, thumb.width / Math.max(1,area.width)));
      entrance = image.animate([
        {transform:'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')', opacity:.65},
        {transform:'none', opacity:1}
      ], {duration:280,easing:'cubic-bezier(.18,.72,.22,1)'});
    }
  }
  function hide() {
    if (!viewer.open) return;
    entrance?.cancel();
    viewer.close();
    document.documentElement.classList.remove('viewer-active');
    current?.focus({preventScroll:true});
  }
  function dismiss() {
    if (history.state?.boardViewer === current?.dataset.fullImage) history.back();
    else hide();
  }
  document.addEventListener('click', event => {
    const card = event.target.closest('a[data-full-image]');
    if (!card || event.defaultPrevented || event.button || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation();
    try { history.pushState({...history.state, boardViewer:card.dataset.fullImage}, ''); } catch { /* Viewer still works without history. */ }
    show(card);
  }, true);
  viewer.querySelector('.viewer-close').addEventListener('click', dismiss);
  viewer.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  zoom.addEventListener('click', () => zoomTo(!zoomed));
  image.addEventListener('load', () => { if (zoomed) zoomTo(true); });
  window.addEventListener('resize', () => { if (viewer.open && zoomed) zoomTo(true); });
  window.addEventListener('popstate', () => {
    const card = cards.find(item => item.dataset.fullImage === history.state?.boardViewer);
    if (card) show(card);
    else hide();
  });
  details.addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const target = details.href;
    hide();
    history.replaceState(null, '');
    location.replace(target);
  });
})();
