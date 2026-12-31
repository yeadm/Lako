/* 입고 일정(주): 날짜별 입고, 제품 검색, 이번 달 달력, 주별 수량을 한 데이터로 그립니다. */
(async function () {
  const $ = (name) => document.querySelector(`[data-${name}]`);

  const data = await inboundData;
  if (!data) {
    $('week').innerHTML = DATA_ERROR;
    document.querySelector('.overview').hidden = true;
    ['week', 'done', 'problem', 'today'].forEach((name) => { $(`sum-${name}`).textContent = '-'; });
    return;
  }
  const { centers: CENTERS, products: PRODUCTS, inbounds: INBOUNDS, todos: TODOS } = data;
  const STATUS = INBOUND_STATUS;
  const { today, addDays, iso, monday, WEEKDAYS, FORMAT } = Dates;
  const TODAY = iso(today);
  const THIS_WEEK = monday(today);

  /* 이번 달 달력에 들어가는 주 (월요일) */
  const MONTH_WEEKS = [];
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  for (let day = monday(new Date(today.getFullYear(), today.getMonth(), 1)); day <= monthEnd; day = addDays(day, 7)) MONTH_WEEKS.push(day);

  /* 화살표로 갈 수 있는 처음과 마지막 주: 이번 달과 입고가 있는 주 */
  const toDate = (text) => new Date(`${text}T00:00:00`);
  const dataWeeks = INBOUNDS.map((item) => monday(toDate(item.date)));
  const FIRST_WEEK = new Date(Math.min(...MONTH_WEEKS, ...dataWeeks));
  const LAST_WEEK = new Date(Math.max(...MONTH_WEEKS, ...dataWeeks));

  const plain = (text) => text.toLowerCase().replace(/[\s\-·]/g, '');
  const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const state = { week: THIS_WEEK, center: 'all', status: 'all', word: '', open: new Set() };

  const inCenter = (item) => state.center === 'all' || item.center === state.center;
  const inStatus = (item) => state.status === 'all' || (state.status === 'bad' ? isProblem(item) : item.status === state.status);
  const inWord = (id) => {
    const p = PRODUCTS[id];
    return plain(p.name + p.option + p.code).includes(plain(state.word));
  };

  const badge = (status) => `<span class="badge ${STATUS[status].badge}">${STATUS[status].name}</span>`;

  function drawWeek(items) {
    /* 일요일은 오늘이거나 입고가 있을 때만 보여줍니다. */
    const sunday = iso(addDays(state.week, 6));
    const days = Array.from({ length: sunday === TODAY || items.some((i) => i.date === sunday) ? 7 : 6 }, (_, n) => addDays(state.week, n));
    $('week-title').textContent = `${FORMAT.short(days[0])} ~ ${FORMAT.short(days[days.length - 1])}`;
    $('week').classList.toggle('week--7', days.length === 7);
    $('week').innerHTML = days.map((day) => {
      const list = items.filter((i) => i.date === iso(day) && inStatus(i));
      const isToday = iso(day) === TODAY;
      const holiday = Dates.holiday(day) || day.getDay() === 0;
      const none = closedNote(day) || (state.status === 'all' ? '입고 없음' : '해당 없음');
      return `
        <div class="week__day ${isToday ? 'is-today' : ''} ${holiday ? 'is-holiday' : ''}">
          <div class="week__head">
            <span class="week__date">${WEEKDAYS[day.getDay()]}${isToday ? ' · 오늘' : ''}<b>${day.getDate()}</b></span>
            <span class="week__sum">${list.length ? `${list.length}건 · ${sumQty(list)}개` : ''}</span>
          </div>
          ${list.map(inboundCard).join('') || `<div class="week__empty">${none}</div>`}
        </div>`;
    }).join('');
  }

  function inboundCard(item) {
    const p = PRODUCTS[item.product];
    return `
      <article class="inbound ${STATUS[item.status].card}">
        <div class="inbound__head"><b>${item.time}</b>${badge(item.status)}</div>
        <div class="inbound__name">${p.name}<small>${p.option}</small></div>
        <div class="inbound__count">${CENTERS[item.center]}<b>${item.qty}<small> 개</small></b></div>
        <div class="inbound__memo">${item.memo}</div>
      </article>`;
  }

  /* 제품 검색: 제품마다 다음 입고와 전체 일정을 보여줍니다. */
  function drawResults(items) {
    const nextOf = (id) => items.find((i) => i.product === id && i.status === 'plan');
    const order = (id) => { const n = nextOf(id); return n ? n.date + n.time : '9999'; };
    const ids = Object.keys(PRODUCTS).filter(inWord).sort((a, b) => order(a).localeCompare(order(b)));

    $('results-title').innerHTML = `‘${escape(state.word.trim())}’ 검색 결과 <small>제품 ${ids.length}개</small>`;
    $('results').innerHTML = ids.map((id) => resultCard(id, items.filter((i) => i.product === id), nextOf(id))).join('')
      || '<div class="results__none"><b>맞는 제품을 찾지 못했어요</b>제품 이름의 일부나 제품 코드로 다시 찾아보세요.</div>';
  }

  function resultCard(id, items, next) {
    const p = PRODUCTS[id];
    const stock = (state.center === 'g' ? 0 : p.i) + (state.center === 'i' ? 0 : p.g);
    const done = items.filter((i) => i.status === 'done');
    const open = state.open.has(id);
    const rows = items.filter(inStatus).filter((i) => i.status !== 'done' || open || state.status === 'done');
    const near = (date) => ({ [TODAY]: '오늘', [iso(addDays(today, 1))]: '내일' }[date] || '');
    const dayText = (date) => `${FORMAT.short(toDate(date))} ${WEEKDAYS[toDate(date).getDay()]}`;
    const when = next ? `${near(next.date) || dayText(next.date)} ${next.time}` : '일정 없음';
    const what = next ? `${next.qty}개 · ${CENTERS[next.center]}` : stock ? '재고로 판매 중이에요' : '재고도 없어 발주가 필요해요';
    const tone = next ? '' : stock ? 'result__next--stock' : 'result__next--none';
    const empty = state.status !== 'all' ? '이 상태의 입고가 없어요.' : '앞으로 잡힌 입고가 없어요.';

    return `
      <article class="result">
        <div class="result__product">
          <div class="media"><span class="initial">${p.mark}</span><b class="result__name">${p.name}<small>${p.option} · ${p.code}</small></b></div>
          <div class="result__next ${tone}"><span>다음 입고</span><b>${when}</b><span>${what}</span></div>
          <div class="result__stock"><span>지금 재고</span><span>${state.center === 'all' && stock ? `이천 ${p.i} · 김포 ${p.g}` : ''} <b class="${stock ? '' : 'is-danger'}">${stock}</b>개</span></div>
        </div>
        <div class="result__list">
          <table class="table">
            <colgroup><col style="width: 20%"><col style="width: 12%"><col style="width: 12%"><col style="width: 19%"><col style="width: 14%"><col style="width: 23%"></colgroup>
            <thead><tr><th scope="col">들어오는 날</th><th scope="col">시간</th><th class="num" scope="col">수량</th><th scope="col">창고</th><th scope="col">상태</th><th scope="col">메모</th></tr></thead>
            <tbody>${rows.map((i) => `
              <tr>
                <td><b>${dayText(i.date)}</b> <small class="is-blue-dark">${near(i.date)}</small></td>
                <td>${i.status === 'plan' ? i.time : '-'}</td>
                <td class="num"><b>${i.qty}</b></td>
                <td>${CENTERS[i.center]}</td>
                <td>${badge(i.status)}</td>
                <td><small class="${isProblem(i) ? 'is-danger' : 'dim'}">${i.memo}</small></td>
              </tr>`).join('')}</tbody>
          </table>
          ${rows.length ? '' : `<div class="result__empty">${empty}</div>`}
          ${done.length && state.status === 'all' ? `
            <div class="result__past">
              <span>완료된 입고 ${done.length}건 · ${sumQty(done)}개</span>
              <button class="text-button" type="button" data-toggle="${id}" aria-expanded="${open}">${open ? '접기' : '펼치기'}</button>
            </div>` : ''}
        </div>
      </article>`;
  }

  function drawTodos() {
    const list = TODOS.filter((t) => (t.center === 'all' || state.center === 'all' || t.center === state.center) && inWord(t.product));
    $('todo-count').textContent = list.length ? `${list.length}건` : '확인할 입고가 없어요';
    $('todos').innerHTML = list.map((t) => `
      <div class="todo"><span>${t.title}<small>${t.desc}</small></span><span class="badge badge--red">${t.status}</span></div>`).join('');
  }

  function drawMonth(items) {
    const last = addDays(state.week, 6);
    $('month-note').textContent = state.word ? '검색한 제품이 들어오는 날' : '점은 입고가 있는 날';
    $('month').innerHTML = [1, 2, 3, 4, 5, 6, 0].map((n) => WEEKDAYS[n]).map((w) => `<span class="caption">${w}</span>`).join('')
      + Array.from({ length: MONTH_WEEKS.length * 7 }, (_, n) => addDays(MONTH_WEEKS[0], n)).map((day) => {
        const list = items.filter((i) => i.date === iso(day));
        const dot = list.some(isProblem) ? 'problem' : list.some((i) => i.status === 'plan') ? 'plan' : list.length ? 'done' : '';
        const names = ['mini-calendar__day'];
        if (!state.word && day >= state.week && day <= last) names.push('is-week');
        if (iso(day) === TODAY) names.push('is-today');
        if (day.getMonth() !== today.getMonth()) names.push('muted');
        return `<span class="${names.join(' ')}" data-dot="${dot}">${day.getDate()}</span>`;
      }).join('');
  }

  function drawBars(items) {
    const weeks = MONTH_WEEKS.map((week, n) => {
      const list = items.filter((i) => i.status !== 'late' && i.date >= iso(week) && i.date <= iso(addDays(week, 6)));
      const plan = sumQty(list.filter((i) => i.status === 'plan'));
      return { plan, done: sumQty(list) - plan, name: iso(week) === iso(THIS_WEEK) ? '이번 주' : `${n + 1}주` };
    });
    const max = Math.max(1, ...weeks.map((w) => w.plan + w.done));
    const height = (qty) => `height: ${Math.round(qty / max * 105)}px`;
    $('bars').innerHTML = weeks.map((w) => `
      <div class="bars__item">
        <b>${w.plan + w.done}</b>
        <div class="bars__stack"><span class="bars__plan" style="${height(w.plan)}"></span><span class="bars__done" style="${height(w.done)}"></span></div>
        ${w.name}
      </div>`).join('');
  }

  function draw() {
    const items = INBOUNDS.filter(inCenter);
    const found = items.filter((i) => inWord(i.product));
    const searching = plain(state.word) !== '';

    document.querySelectorAll('[data-when="week"]').forEach((el) => { el.hidden = searching; });
    document.querySelectorAll('[data-when="search"]').forEach((el) => { el.hidden = !searching; });
    drawInboundSummary(items);
    drawWeek(items);
    if (searching) drawResults(items);
    drawTodos();
    drawMonth(found);
    drawBars(found);
  }

  const input = $('word');
  input.addEventListener('input', () => { state.word = input.value; draw(); });
  $('center').addEventListener('change', (e) => { state.center = e.target.value; draw(); });
  $('status').addEventListener('change', (e) => { state.status = e.target.value; draw(); });
  $('prev').addEventListener('click', () => { state.week = new Date(Math.max(FIRST_WEEK, addDays(state.week, -7))); draw(); });
  $('next').addEventListener('click', () => { state.week = new Date(Math.min(LAST_WEEK, addDays(state.week, 7))); draw(); });
  $('this-week').addEventListener('click', () => { state.week = THIS_WEEK; draw(); });
  $('clear').addEventListener('click', () => { state.word = input.value = ''; draw(); input.focus(); });
  $('share').addEventListener('click', async (e) => {
    await navigator.clipboard.writeText(location.href);
    e.target.textContent = '링크 복사됨';
  });
  $('results').addEventListener('click', (e) => {
    const id = e.target.dataset.toggle;
    if (!id) return;
    if (!state.open.delete(id)) state.open.add(id);
    draw();
    document.querySelector(`[data-toggle="${id}"]`).focus();
  });

  /* inbound-week.html?q=플래너 처럼 열면 검색한 상태로 시작합니다. */
  state.word = input.value = new URLSearchParams(location.search).get('q') || '';
  draw();
})();
