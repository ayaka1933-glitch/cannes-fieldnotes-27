(() => {
  const slot = document.querySelector('#proposal');
  const viewer = slot.querySelector('.pitch-pages');
  const stage = viewer.querySelector('.pitch-stage');
  const slides = [...stage.querySelectorAll('figure')];
  const thumbs = viewer.querySelector('.pitch-thumbs');
  const counter = viewer.querySelector('output');
  const expand = viewer.querySelector('.pitch-expand');
  const original = viewer.querySelector('.pitch-original');
  const dialog = document.querySelector('.pitch-dialog');
  let index = 0;

  // Fit all thumbnails in one desktop row or two mobile rows.
  thumbs.style.setProperty('--total', slides.length);
  thumbs.style.setProperty('--per-row', Math.ceil(slides.length / 2));

  // Account for wrapped titles and differing thumbnail sizes without resizing on page turns.
  if ('ResizeObserver' in window) {
    const fit = new ResizeObserver(() => {
      if (dialog.open || !slot.contains(viewer)) return;
      const top = stage.getBoundingClientRect().top + window.scrollY;
      const reserved = Math.ceil(top + thumbs.getBoundingClientRect().height + 12);
      viewer.style.setProperty('--pitch-reserved', reserved + 'px');
    });
    fit.observe(document.querySelector('.pitch-title'));
    fit.observe(document.querySelector('.pitch-meta'));
    fit.observe(viewer.querySelector('.pitch-tools'));
    fit.observe(thumbs);
  }

  // Keep the original figures and full-size links as the no-script version.
  const selectors = slides.map((slide, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', (i + 1) + '枚目を表示');
    const preview = new Image();
    preview.alt = '';
    preview.src = slide.querySelector('img').src;
    button.append(preview);
    button.addEventListener('click', () => show(i));
    thumbs.append(button);
    const link = slide.querySelector('a');
    link.setAttribute('aria-label', '次のスライドを表示');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index + 1);
    });
    return button;
  });

  function show(n, updateURL = true) {
    index = (n + slides.length) % slides.length;
    const stageFocused = stage.contains(document.activeElement);
    slides.forEach((slide, i) => {
      slide.hidden = i !== index;
      selectors[i].setAttribute('aria-current', String(i === index));
    });
    original.href = slides[index].querySelector('a').href;
    counter.textContent = slides[index].querySelector('figcaption').textContent;
    if (stageFocused) slides[index].querySelector('a').focus({preventScroll:true});
    if (updateURL) history.replaceState(history.state, '', '#' + slides[index].id);
  }

  function fromHash() {
    const target = slides.findIndex(slide => '#' + slide.id === location.hash);
    if (target < 0 && location.hash && selectors[index].hasAttribute('aria-current')) return;
    show(Math.max(0, target), false);
    if (target >= 0 && !dialog.open) slot.scrollIntoView({block:'start', behavior:'instant'});
  }

  for (const button of viewer.querySelectorAll('button[data-step]')) {
    button.addEventListener('click', () => show(index + Number(button.dataset.step)));
  }
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const rect = stage.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight) return;
    event.preventDefault();
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
  });

  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchcancel', () => { start = null; });
  stage.addEventListener('touchend', event => {
    if (!start || event.touches.length || window.visualViewport?.scale > 1) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (event.cancelable) event.preventDefault();
      show(index + (dx < 0 ? 1 : -1));
    }
  }, {passive:false});

  expand.addEventListener('click', () => {
    if (dialog.open) return dialog.close();
    slot.style.height = viewer.offsetHeight + 'px';
    dialog.append(viewer);
    expand.textContent = '閉じる';
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    slot.append(viewer);
    slot.style.removeProperty('height');
    expand.textContent = '拡大';
    expand.focus({preventScroll:true});
  });
  viewer.classList.add('interactive');
  viewer.querySelector('.pitch-buttons').hidden = thumbs.hidden = false;
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
