(() => {
  const cover = document.querySelector('.summit');
  const poster = cover?.querySelector('.summit-poster');
  if (!poster || !window.matchMedia || !window.requestAnimationFrame) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sections = document.querySelectorAll('.home-section');
  let observer;
  let frame = 0;
  const pin = cover.querySelector('.stage-pin');
  let previousProgress;
  const clamp = n => Math.min(1, Math.max(0, n));
  const phase = (progress, start, end) => {
    const t = clamp((progress - start) / (end - start));
    return t * t * (3 - 2 * t);
  };

  function paintCover() {
    frame = 0;
    const bounds = cover.getBoundingClientRect();
    const travel = bounds.height - pin.offsetHeight;
    if (travel <= 0) return;
    const progress = clamp(-bounds.top / travel);
    if (progress === previousProgress) return;
    previousProgress = progress;
    const set = (key, value) => cover.style.setProperty(key, value);
    const clock = phase(progress, .05, .92);
    set('--lift-one', (-105 * phase(progress, .02, .76)).toFixed(2) + '%');
    set('--lift-two', (105 * phase(progress, .09, .86)).toFixed(2) + '%');
    set('--lift-three', (-105 * phase(progress, .18, .98)).toFixed(2) + '%');
    set('--clock-phase', clock.toFixed(3));
    set('--hero-title', (1 - phase(progress, .04, .44)).toFixed(3));
    set('--hero-shade', (1 - clock).toFixed(3));
    set('--title-drift', (-42 * phase(progress, 0, .58)).toFixed(1) + 'px');
    set('--cover-passed', progress.toFixed(3));
  }

  function schedulePaint() {
    if (!frame) frame = window.requestAnimationFrame(paintCover);
  }

  function refresh() {
    previousProgress = undefined;
    schedulePaint();
  }

  function configure() {
    observer?.disconnect();
    window.removeEventListener('scroll', schedulePaint);
    window.removeEventListener('resize', refresh);
    window.removeEventListener('pageshow', refresh);
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    cover.classList.toggle('has-stage', !reduced.matches);
    if (reduced.matches) {
      for (const key of ['--lift-one','--lift-two','--lift-three','--clock-phase','--hero-title','--hero-shade','--title-drift','--cover-passed']) {
        cover.style.removeProperty(key);
      }
      for (const section of sections) section.classList.remove('motion-arrival');
      return;
    }
    refresh();
    window.addEventListener('scroll', schedulePaint, {passive:true});
    window.addEventListener('resize', refresh);
    window.addEventListener('pageshow', refresh);
    if (!window.IntersectionObserver) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('motion-arrival');
        observer.unobserve(entry.target);
      }
    }, {rootMargin:'0px 0px -5% 0px', threshold:0});
    for (const section of sections) observer.observe(section);
  }

  configure();
  if (reduced.addEventListener) reduced.addEventListener('change', configure);
  else reduced.addListener?.(configure);
})();
