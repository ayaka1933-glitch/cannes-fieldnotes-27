function openBoard(id) {
  const board = document.getElementById(id);
  for (let el = board; el; el = el.parentElement) {
    if (el.tagName === 'DETAILS') el.open = true;
  }
}
const picker = document.querySelector('.lens-picker');
const workSelect = picker.querySelector('select');
const readings = document.querySelectorAll('[data-reading]');
const prompt = document.getElementById('pair-prompt');
const firstPrompt = prompt.textContent;
function showReading() {
  prompt.textContent = workSelect.value === 'fi' ? firstPrompt
    : '韓国の薬包と' + workSelect.selectedOptions[0].textContent + 'を見比べてください。誰が何をし、その結果が誰に届くかを一文ずつ書いてみましょう。';
  for (const reading of readings) {
    reading.hidden = reading.dataset.reading !== workSelect.value;
  }
}
workSelect.addEventListener('change', showReading);
showReading();
picker.hidden = false;

const views = [...document.querySelectorAll('[data-work-view]')];
const modes = [...document.querySelectorAll('[data-mode]')];
function chooseView(id) {
  const target = document.getElementById(id);
  const active = target?.closest('[data-work-view]') || document.getElementById('work-library');
  const wasHidden = active.hidden;
  for (const view of views) view.hidden = view !== active;
  for (const mode of modes) {
    if (mode.dataset.mode === active.id) mode.setAttribute('aria-current', 'true');
    else mode.removeAttribute('aria-current');
  }
  if (wasHidden && target) target.scrollIntoView({block: 'start'});
}
function followHash() {
  const id = location.hash.slice(1);
  openBoard(id);
  chooseView(id);
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    chooseView(link.hash.slice(1));
    openBoard(link.hash.slice(1));
  }
});
followHash();
window.addEventListener('hashchange', followHash);

const noteArea = document.querySelector('.lesson-note');
const note = document.getElementById('work-sentence');
const noteStatus = document.getElementById('note-status');
const noteKey = 'fieldnotes:winners:korea-sentence';
const localHint = 'このブラウザーに自動保存';
const unavailable = '保存が使えないため、必要なら一文をコピーしてください。';
try {
  note.value = localStorage.getItem(noteKey) || '';
  noteStatus.textContent = note.value ? 'このブラウザーに保存済み' : localHint;
} catch {
  noteStatus.textContent = unavailable;
}
note.addEventListener('input', () => {
  try {
    if (note.value) localStorage.setItem(noteKey, note.value);
    else localStorage.removeItem(noteKey);
    noteStatus.textContent = note.value ? 'このブラウザーに保存済み' : localHint;
  } catch {
    noteStatus.textContent = unavailable;
  }
});
noteArea.hidden = false;
