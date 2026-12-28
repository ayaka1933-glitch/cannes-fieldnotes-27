(() => {
  const reader = document.querySelector('.deck-reader');
  const total = Number(reader.dataset.count);
  const image = reader.querySelector('.deck-slide img');
  const title = reader.querySelector('h1').textContent;
  const controls = reader.querySelector('.reader-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const number = controls.querySelector('output');
  let current = 1;
  function display() {
    const page = Number(location.hash.match(/^#p-(\d+)$/)?.[1]);
    current = Number.isInteger(page) && page >= 1 && page <= total ? page : 1;
    image.src = (reader.dataset.folder || 'decks') + '/' + reader.dataset.key + '/' + current + '.webp';
    image.alt = title + '、' + current + 'ページ目';
    const fullPage = reader.querySelector('[data-page-image]');
    if (fullPage) fullPage.href = image.src;
    number.textContent = current + ' / ' + total;
    previous.disabled = current === 1;
    next.disabled = current === total;
  }
  function turn(step) {
    const page = current + step;
    if (page < 1 || page > total) return;
    history.replaceState(null, '', '#p-' + page);
    display();
  }
  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-step]');
    if (button) turn(Number(button.dataset.step));
  });
  let start;
  image.addEventListener('touchstart', event => {
    const finger = event.touches[0];
    start = event.touches.length === 1 ? [finger.clientX, finger.clientY] : null;
  }, {passive:true});
  image.addEventListener('touchcancel', () => { start = null; });
  image.addEventListener('touchend', event => {
    if (!start || event.touches.length || window.visualViewport?.scale > 1) return;
    const dx = event.changedTouches[0].clientX - start[0];
    const dy = event.changedTouches[0].clientY - start[1];
    start = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1);
  }, {passive:true});
  window.addEventListener('hashchange', display);
  display();
  controls.hidden = total < 2;
})();
