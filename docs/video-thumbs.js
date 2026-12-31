// Keep the direct video link usable when YouTube serves a placeholder or blocks the image.
for (const image of document.querySelectorAll('img[data-fallback]')) {
  function checkThumbnail() {
    if (image.naturalWidth >= 300) return;
    image.removeEventListener('error', checkThumbnail);
    image.removeEventListener('load', checkThumbnail);
    image.src = image.dataset.fallback;
  }
  image.addEventListener('error', checkThumbnail);
  image.addEventListener('load', checkThumbnail);
  if (image.complete) checkThumbnail();
}
