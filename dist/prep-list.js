(() => {
  const tracks = [...document.querySelectorAll('.prep-track')];
  const storagePrefix = 'fieldnotes:prep:';
  const checked = new Set();
  const boxes = [...document.querySelectorAll('[data-prep-key]')];
  function updateSummaries() {
    for (const track of tracks) {
      const next = track.querySelector('input:not(:checked)');
      const summary = track.querySelector('.prep-next');
      summary.textContent = next ? next.nextElementSibling.textContent : 'この項目の準備はすべて完了';
    }
  }
  function restore() {
    for (const box of boxes) {
      const key = box.dataset.prepKey;
      try {
        box.checked = localStorage.getItem(storagePrefix + key) === '1';
      } catch {
        box.checked = checked.has(key);
      }
      box.disabled = false;
    }
    updateSummaries();
  }
  for (const box of boxes) {
    box.addEventListener('change', () => {
      const key = box.dataset.prepKey;
      if (box.checked) checked.add(key);
      else checked.delete(key);
      try {
        if (box.checked) localStorage.setItem(storagePrefix + key, '1');
        else localStorage.removeItem(storagePrefix + key);
      } catch {
        document.querySelector('.prep-hint').textContent = '保存が使えないため、チェックはこのページを開いている間だけ有効です。期日は練習用の目安です。';
      }
      updateSummaries();
    });
  }
  function openLinkedTrack() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('.prep-track')) target.open = true;
  }
  restore();
  openLinkedTrack();
  window.addEventListener('storage', restore);
  window.addEventListener('hashchange', openLinkedTrack);
})();
