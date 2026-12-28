// Keep the publisher image visible until a usable video thumbnail has loaded.
for (const image of document.querySelectorAll('img[data-yt-id]')) {
  const id = image.dataset.ytId;
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) continue;
  const thumb = new Image();
  thumb.referrerPolicy = 'no-referrer';
  thumb.onload = () => {
    if (thumb.naturalWidth < 300) return;
    image.referrerPolicy = 'no-referrer';
    image.src = thumb.src;
    image.closest('.ogpic').querySelector('.preview-credit').textContent = 'YouTube サムネイル';
  };
  thumb.src = 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
}

for (const link of document.querySelectorAll('[data-report-player]')) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const id = link.dataset.reportPlayer;
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.title = link.querySelector('strong').textContent;
    frame.className = 'report-player';
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1';
    link.replaceWith(frame);
    frame.focus();
  });
}
