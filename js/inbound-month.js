/* 입고 일정(월): 이천 물류센터의 입고를 달력으로 그립니다. */
(async function () {
  const root = document.querySelector('[data-month]');
  const data = await inboundData;
  if (!data) { root.innerHTML = DATA_ERROR; return; }

  const { products: PRODUCTS, centers: CENTERS } = data;
  const { today, addDays, iso, FORMAT } = Dates;
  const ITEMS = data.inbounds.filter((item) => item.center === 'i');
  const NEXT = Dates.workday(1);   /* 자세히 보여줄 다음 입고일 */
  const MARK = { plan: ['', ''], done: ['delivery--done', '✓ '], late: ['delivery--problem', '지연 '], part: ['delivery--problem', '부분 '] };
  let month = 0;

  const itemsOn = (date) => ITEMS.filter((item) => item.date === iso(date));

  function dayCell(date, shown, tall) {
    const items = itemsOn(date);
    const isToday = iso(date) === iso(today);
    const isNext = iso(date) === iso(NEXT);
    const other = date.getMonth() !== shown.getMonth();
    const holiday = Dates.holiday(date);
    const red = date.getDay() === 0 || holiday;
    const note = items.length || other ? holiday : closedNote(date);
    const names = ['calendar__day', tall && 'calendar__day--tall', other && 'calendar__day--other', isNext && 'calendar__day--picked'];
    const number = ['calendar__num', isToday ? 'calendar__num--today' : other ? 'muted' : red && 'is-danger'];
    return `
      <div class="${names.filter(Boolean).join(' ')}">
        <span class="calendar__date"><span class="${number.filter(Boolean).join(' ')}">${date.getDate()}</span>${items.length && (isToday || isNext) ? `<span class="dim small">${items.length}건 · <b class="bold ink">${sumQty(items)}</b></span>` : ''}</span>
        ${note ? `<span class="${holiday ? 'is-danger small' : 'calendar__memo'}">${note}</span>` : ''}
        ${items.map((item) => `<span class="delivery ${MARK[item.status][0]}"><span>${MARK[item.status][1]}${PRODUCTS[item.product].short}</span><b class="bold">${item.qty}</b></span>`).join('')}
      </div>`;
  }

  function nextDetail() {
    const items = itemsOn(NEXT);
    const label = FORMAT.near(NEXT) === '내일' ? '내일 ' : '';
    return `
      <div class="day-detail">
        <div class="row-between">
          <span class="day-detail__title">${label}${FORMAT.full(NEXT)} <small>입고 ${items.length}건 · ${sumQty(items)}개</small></span>
          <span class="btn-row">
            <button class="btn btn--small btn--primary" type="button">입고 검수 준비</button>
          </span>
        </div>
        <div class="day-detail__list">
          ${items.map((item) => `
            <div class="arrival">
              <b class="arrival__time">${item.time}</b>
              <div class="arrival__info"><span class="arrival__name">${PRODUCTS[item.product].name} · ${PRODUCTS[item.product].option}</span><span class="caption caption--dark">${CENTERS[item.center]} · 도크 ${item.dock} · ${item.memo}</span></div>
              <b class="arrival__count">${item.qty}</b>
            </div>`).join('')}
        </div>
      </div>`;
  }

  function draw() {
    const first = new Date(today.getFullYear(), today.getMonth() + month, 1);
    const end = new Date(first.getFullYear(), first.getMonth() + 1, 0);
    /* 월말에는 다음 입고일이 있는 주까지 이어서 보여줍니다. */
    const last = month === 0 && NEXT > end ? NEXT : end;
    const weeks = [];
    for (let day = Dates.monday(first); day <= last; day = addDays(day, 7)) weeks.push(day);

    document.querySelector('[data-month-title]').textContent = `${FORMAT.year(first)} ${FORMAT.month(first)}`;
    root.innerHTML = weeks.map((start) => {
      const days = [0, 1, 2, 3, 4, 5, 6].map((n) => addDays(start, n));
      const tall = days[6] >= today;
      return `<div class="calendar__week">${days.map((day) => dayCell(day, first, tall)).join('')}</div>${days.some((day) => iso(day) === iso(NEXT)) ? nextDetail() : ''}`;
    }).join('');
  }

  document.querySelector('[data-prev]').addEventListener('click', () => { month -= 1; draw(); });
  document.querySelector('[data-next]').addEventListener('click', () => { month += 1; draw(); });
  draw();
})();
