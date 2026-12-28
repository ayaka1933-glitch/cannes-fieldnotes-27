(() => {
  const rail = document.getElementById('prep-slides');
  const cards = [...rail.children];
  const controls = document.querySelector('.carousel-nav');
  const [back, next] = controls.querySelectorAll('button');
  const position = document.getElementById('slide-position');
  const offset = card => card.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft;
  function current() {
    return cards.reduce((best, card) => Math.abs(offset(card) - rail.scrollLeft) < Math.abs(offset(best) - rail.scrollLeft) ? card : best, cards[0]);
  }
  function sync() {
    if (!rail.clientWidth) return;
    const limit = rail.scrollWidth - rail.clientWidth;
    controls.hidden = limit <= 2;
    const featured = limit > 2 && rail.scrollLeft >= limit - 2 ? cards[cards.length - 1] : current();
    for (const card of cards) card.classList.toggle('is-featured', card === featured);
    back.disabled = rail.scrollLeft < 2;
    next.disabled = rail.scrollLeft >= limit - 2;
    const visible = cards.filter(card => offset(card) < rail.scrollLeft + rail.clientWidth - card.clientWidth * .5 && offset(card) + card.clientWidth > rail.scrollLeft + card.clientWidth * .5);
    const start = cards.indexOf(visible[0] || current()) + 1;
    const end = cards.indexOf(visible[visible.length - 1] || current()) + 1;
    position.textContent = (start === end ? start : start + '–' + end) + ' / ' + cards.length;
  }
  function move(direction) {
    const target = direction > 0
      ? cards.find(card => offset(card) > rail.scrollLeft + 2)
      : [...cards].reverse().find(card => offset(card) < rail.scrollLeft - 2);
    if (!target) return;
    rail.scrollTo({left:offset(target), behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  for (const button of [back,next]) button.addEventListener('click', () => move(Number(button.dataset.slide)));
  rail.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      if (event.target === rail) move(event.key === 'ArrowRight' ? 1 : -1);
      else {
        const index = cards.indexOf(event.target.closest('.quick-action'));
        cards[Math.max(0,Math.min(cards.length - 1,index + (event.key === 'ArrowRight' ? 1 : -1)))].focus();
      }
    }
  });
  rail.addEventListener('scroll', sync, {passive:true});
  window.addEventListener('resize',sync);
  sync();
})();
