(() => {
  const library = document.querySelector('.works');
  const opener = library.querySelector('#open-filters');
  const panel = library.querySelector('#filter-panel');
  const form = panel.querySelector('form');
  const apply = form.querySelector('.filter-apply');
  const chips = library.querySelector('.active-filters');
  const more = library.querySelector('#ml-more');
  const total = library.querySelector('#ml-count');
  const groups = [...library.querySelectorAll('.collection-year')];
  const cards = [...library.querySelectorAll('.ml-card, .collection-card')];
  const flags = [...form.querySelectorAll('input[type=checkbox]')];
  const fields = ['q', 'year', 'rank', ...flags.map(el => el.name)];
  const pageSize = more ? 24 : cards.length;
  const normalize = s => s.normalize('NFKC').toLowerCase().trim();
  const titles = cards.map(card => normalize(card.textContent));
  const labels = new Map(groups.map(group => [group, group.querySelector('h2 span')]));
  let applied;
  let limit;

  function matches(filters) {
    const terms = normalize(filters.get('q') || '').split(/\s+/).filter(Boolean);
    return cards.filter(({dataset}, i) =>
      (!filters.get('year') || dataset.year === filters.get('year')) &&
      (!filters.get('rank') || dataset.rank === filters.get('rank')) &&
      flags.every(({name}) => !filters.has(name) || dataset[name] === '1') &&
      terms.every(term => titles[i].includes(term))
    );
  }

  // Treat dialog edits as a draft until the user applies them.
  function setForm(filters) {
    for (const key of fields) {
      const field = form.elements.namedItem(key);
      if (field.type === 'checkbox') field.checked = filters.has(key);
      else field.value = filters.get(key) || '';
    }
  }

  function readForm() {
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form)) {
      if (value.trim()) params.set(key, value.trim());
    }
    return params;
  }

  function updatePreview() {
    apply.textContent = matches(readForm()).length + '件を表示';
  }

  function renderChips() {
    chips.replaceChildren();
    chips.hidden = !applied.size;
    for (const [key, value] of applied) {
      const field = form.elements.namedItem(key);
      const label = field.type === 'checkbox' ? field.parentElement.textContent
        : field.tagName === 'SELECT' ? field.selectedOptions[0].textContent : value;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label + ' ×';
      button.setAttribute('aria-label', label + 'の絞り込みを解除');
      button.addEventListener('click', () => {
        applied.delete(key);
        setForm(applied);
        limit = pageSize;
        render();
        save();
        (chips.firstElementChild || opener).focus({preventScroll:true});
      });
      chips.append(button);
    }
  }

  function render() {
    const results = matches(applied);
    const visible = new Set(results.slice(0, limit));
    for (const card of cards) card.hidden = !visible.has(card);
    for (const group of groups) {
      const count = group.querySelectorAll('.collection-card:not([hidden])').length;
      group.hidden = count === 0;
      labels.get(group).textContent = count + '作品';
    }
    total.value = results.length + '件';
    library.querySelector('.library-empty').hidden = results.length > 0;
    if (more) {
      more.hidden = results.length <= limit;
      more.textContent = '次の' + Math.min(pageSize, Math.max(0, results.length - limit)) + '件を表示';
    }
    renderChips();
  }

  function save() {
    const url = new URL(location.href);
    for (const name of [...fields, 'limit']) url.searchParams.delete(name);
    for (const [key, value] of applied) url.searchParams.set(key, value);
    if (limit > pageSize) url.searchParams.set('limit', limit);
    if (url.hash.startsWith('#decks-')) url.hash = library.id;
    history.replaceState(history.state, '', url);
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    setForm(params);
    applied = readForm();
    limit = Math.min(cards.length, Math.max(pageSize, parseInt(params.get('limit'), 10) || 0));
    render();
  }

  opener.hidden = false;
  opener.addEventListener('click', () => {
    setForm(applied);
    updatePreview();
    panel.showModal();
  });
  panel.querySelector('.filter-close').addEventListener('click', () => panel.close());
  panel.addEventListener('click', event => {
    if (event.target === panel) panel.close();
  });
  form.addEventListener('input', updatePreview);
  form.querySelector('.filter-clear').addEventListener('click', () => {
    form.reset();
    updatePreview();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    applied = readForm();
    limit = pageSize;
    panel.close();
    render();
    save();
    library.scrollIntoView({block:'start', behavior:'instant'});
  });
  more?.addEventListener('click', () => {
    const firstNew = matches(applied)[limit];
    limit += pageSize;
    render();
    save();
    firstNew?.focus({preventScroll:true});
  });
  restore();
  window.addEventListener('popstate', restore);
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
})();
