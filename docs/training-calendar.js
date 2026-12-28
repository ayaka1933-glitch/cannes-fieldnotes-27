(() => {
  const calendar = document.getElementById('calendar');
  const periods = Array.from(calendar?.querySelectorAll('.session-slots [data-start]') || []);
  if (!calendar || !periods.length) return;

  const picker = calendar.querySelector('select');
  const rows = calendar.querySelector('.calendar-weeks');
  const heading = calendar.querySelector('#calendar-selection');
  const dateLine = calendar.querySelector('.calendar-period');
  const menu = calendar.querySelector('.calendar-menu');
  const steps = [...calendar.querySelectorAll('[data-month-step]')];
  const months = [];
  const localDay = new Date().toLocaleDateString('sv-SE', {timeZone:'Asia/Tokyo'});
  const fromISO = iso => new Date(iso + 'T12:00:00Z');
  const toISO = date => date.toISOString().slice(0, 10);
  const shortDate = iso => (Number(iso.slice(5, 7)) + '/' + Number(iso.slice(8)));
  const getTitle = period => period.querySelector('.slot-title').textContent;
  const briefFor = p => document.querySelector('#weekly-list a[href="world-archive.html#y' + p.dataset.year + '"]');
  const periodFor = iso => periods.find(p => p.dataset.start <= iso && iso <= p.dataset.end);
  const rangeText = p => shortDate(p.dataset.start) + ' – ' + shortDate(p.dataset.end);

  const firstMonth = periods[0].dataset.start.slice(0, 7);
  const lastMonth = periods[periods.length - 1].dataset.end.slice(0, 7);
  for (let date = fromISO(firstMonth + '-01'); toISO(date).slice(0, 7) <= lastMonth; date.setUTCMonth(date.getUTCMonth() + 1)) {
    const month = toISO(date).slice(0, 7);
    months.push(month);
    picker.add(new Option(date.getUTCFullYear() + '年' + (date.getUTCMonth() + 1) + '月', month));
  }

  function showPeriod(period) {
    const year = period.dataset.year;
    const event = period.id === 'competition';
    dateLine.textContent = rangeText(period) + (event ? '' : '　' + getTitle(period));
    menu.replaceChildren();
    function addLink(url, label) {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = label;
      menu.append(link);
    }
    function describe(text) {
      const message = document.createElement('p');
      message.textContent = text;
      menu.append(message);
    }
    if (event) {
      heading.textContent = getTitle(period);
      describe('メディア部門の実施日は主催者の案内で確認してください。');
      addLink('https://www.canneslions.com/', '大会公式サイト');
    } else if (year) {
      const brief = briefFor(period);
      heading.textContent = period.querySelector('.scheduled-brief').textContent;
      describe(brief.querySelector('b').textContent);
      addLink(brief.getAttribute('href'), year === '2019' ? '課題の出典を見る' : '課題と提出作品を見る');
      addLink(period.dataset.source, ({
        '2026':'大会公式の発表', '2025':'練習資料（Drive）', '2024':'練習資料（Drive）',
        '2023':'依頼主のレポート', '2021':'日本代表のレポート', '2019':'取材記事（韓国語）'
      })[year]);
    } else {
      heading.textContent = '課題未定';
      describe('24時間の模擬戦を予定しています。');
    }
    for (const button of rows.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.period === period.id));
    }
  }

  function dayNumber(iso, month) {
    const day = document.createElement('span');
    day.className = 'calendar-day';
    const sameMonth = iso.startsWith(month);
    day.textContent = sameMonth ? Number(iso.slice(8)) : shortDate(iso);
    if (!sameMonth) day.classList.add('adjacent-month');
    if (iso === localDay) day.setAttribute('aria-current', 'date');
    return day;
  }

  function drawMonth(month) {
    picker.value = month;
    steps[0].disabled = month === firstMonth;
    steps[1].disabled = month === lastMonth;
    const cursor = fromISO(month + '-01');
    cursor.setUTCDate(1 - (cursor.getUTCDay() + 6) % 7);
    rows.replaceChildren();
    do {
      const row = document.createElement('div');
      row.className = 'calendar-week';
      let column = 0;
      while (column < 7) {
        const iso = toISO(cursor);
        const period = periodFor(iso);
        if (!period) {
          row.append(dayNumber(iso, month));
          cursor.setUTCDate(cursor.getUTCDate() + 1);
          column++;
          continue;
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'calendar-session';
        if (period.id === 'competition') button.classList.add('calendar-event');
        button.dataset.period = period.id;
        button.setAttribute('aria-controls', 'calendar-selection');
        button.setAttribute('aria-label', rangeText(period) + '、' + getTitle(period) + (period.id === 'competition' ? '' : '、' + period.querySelector('.scheduled-brief').textContent));
        const numbers = document.createElement('span');
        numbers.className = 'calendar-numbers';
        const start = column;
        while (column < 7 && toISO(cursor) <= period.dataset.end) {
          numbers.append(dayNumber(toISO(cursor), month));
          cursor.setUTCDate(cursor.getUTCDate() + 1);
          column++;
        }
        button.style.gridColumn = (start + 1) + ' / span ' + (column - start);
        const title = document.createElement('span');
        title.className = 'calendar-task';
        title.textContent = period.id === 'competition' ? getTitle(period) :
          getTitle(period).replace('（仮）', '') + ' ' + (period.dataset.year || '未定');
        button.append(numbers, title);
        row.append(button);
      }
      rows.append(row);
    } while (toISO(cursor).slice(0, 7) === month);
    const current = localDay.startsWith(month) && periodFor(localDay);
    const finalPeriod = periods[periods.length - 1];
    const afterEnd = month === lastMonth && localDay > finalPeriod.dataset.end;
    const next = periods.find(p => p.dataset.start.startsWith(month) && p.dataset.start >= localDay);
    const initial = current || next || (afterEnd && finalPeriod) || periods.find(p => p.dataset.start.slice(0, 7) <= month && p.dataset.end.slice(0, 7) >= month);
    showPeriod(initial);
  }

  rows.addEventListener('click', event => {
    const button = event.target.closest('button[data-period]');
    if (!button) return;
    showPeriod(document.getElementById(button.dataset.period));
    if (window.matchMedia('(max-width: 800px)').matches) heading.focus();
  });
  picker.addEventListener('change', () => drawMonth(picker.value));
  for (const step of steps) {
    step.addEventListener('click', () => drawMonth(months[months.indexOf(picker.value) + Number(step.dataset.monthStep)]));
  }
  calendar.querySelector('.calendar-return').addEventListener('click', event => {
    event.preventDefault();
    rows.querySelector('[aria-pressed="true"]').focus();
  });
  const thisMonth = localDay.slice(0, 7);
  drawMonth(months.includes(thisMonth) ? thisMonth : thisMonth < firstMonth ? firstMonth : lastMonth);
  function followPeriod() {
    const selected = periods.find(period => '#' + period.id === location.hash);
    if (!selected) return;
    drawMonth(selected.dataset.start.slice(0, 7));
    showPeriod(selected);
  }
  followPeriod();
  window.addEventListener('hashchange', followPeriod);
})();
