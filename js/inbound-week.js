/* 입고 일정(주): 날짜별 입고, 제품 검색, 12월 달력, 주별 수량을 한 데이터로 그립니다. */
(function () {
  const TODAY = 23;
  const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'];
  const CENTERS = { i: '이천 물류센터', g: '김포 물류센터' };
  const STATUS = {
    plan: { name: '예정', badge: 'badge--blue', card: '' },
    done: { name: '완료', badge: '', card: 'inbound--done', time: '입고 완료' },
    late: { name: '지연', badge: 'badge--red', card: 'inbound--problem', time: '미입고' },
    part: { name: '부분 입고', badge: 'badge--red', card: 'inbound--problem', time: '일부 입고' },
  };

  /* 제품: 표시, 이름, 옵션, 코드, 재고(이천·김포) */
  const PRODUCTS = {
    NV: { mark: 'DP', name: '2027 데스크 플래너', option: '네이비', code: 'DP27-NV', i: 7, g: 12 },
    CR: { mark: 'DP', name: '2027 데스크 플래너', option: '크림', code: 'DP27-CR', i: 5, g: 4 },
    GP: { mark: 'GP', name: '젤펜 0.5', option: '블랙 10입', code: 'GP05-BK10', i: 11, g: 24 },
    SN: { mark: 'SN', name: '스프링 노트 A5', option: '모눈', code: 'SN-A5G', i: 9, g: 15 },
    HL: { mark: 'HL', name: '형광펜', option: '5색 세트', code: 'HL-5C', i: 2, g: 6 },
    ST: { mark: 'ST', name: '다이어리 스티커 팩', option: '겨울', code: 'ST-WT', i: 0, g: 0 },
    MT: { mark: 'MT', name: '마스킹테이프', option: '파스텔 5종', code: 'MT-PS5', i: 0, g: 0 },
    S3: { mark: 'SN', name: '스프링 노트 A5', option: '3권 세트', code: 'SN-A5S3', i: 0, g: 0 },
    BP: { mark: 'BP', name: '3색 볼펜', option: '파스텔', code: 'BP3-PS', i: 0, g: 0 },
  };

  /* 12월 입고: 날짜, 제품, 수량, 창고, 상태, 시간, 메모 */
  const INBOUNDS = [
    [2, 'GP', 120, 'i', 'done'], [3, 'SN', 40, 'g', 'done'], [4, 'SN', 80, 'i', 'done'], [9, 'NV', 60, 'i', 'done'],
    [10, 'GP', 80, 'g', 'done'], [11, 'MT', 50, 'i', 'done'], [15, 'HL', 30, 'i', 'done'],
    [17, 'CR', 40, 'i', 'part', '', '50개 중 10개 미입고'], [18, 'NV', 24, 'g', 'done'],
    [21, 'ST', 40, 'i', 'late', '', '12/26 입고로 변경'], [22, 'GP', 60, 'i', 'done'], [22, 'HL', 30, 'g', 'done'],
    [23, 'HL', 20, 'i', 'plan', '14:00', '재고 2개 남음'], [23, 'GP', 40, 'g', 'plan', '15:00', '재고 24개 남음'],
    [23, 'SN', 30, 'i', 'plan', '16:00', '재고 9개 남음'], [24, 'NV', 30, 'i', 'plan', '10:00', '기다리는 주문 5건'],
    [24, 'CR', 20, 'i', 'plan', '10:00', '기다리는 주문 3건'], [24, 'SN', 60, 'g', 'plan', '11:00', '재고 15개 남음'],
    [24, 'GP', 50, 'i', 'plan', '15:00', '재고 11개 남음'], [26, 'NV', 20, 'g', 'plan', '10:00', '기다리는 주문 2건'],
    [26, 'ST', 40, 'i', 'plan', '11:00', '12/21 입고에서 변경'], [29, 'S3', 100, 'i', 'plan', '09:30', '새 상품 첫 입고'],
    [29, 'CR', 30, 'g', 'plan', '13:00', '재고 4개 남음'], [30, 'BP', 200, 'i', 'plan', '14:00', '새 상품 첫 입고'],
    [30, 'ST', 30, 'g', 'plan', '11:00', '재고 없음'],
  ].map(([day, product, qty, center, status, time, memo]) => ({
    day, product, qty, center, status,
    time: time || STATUS[status].time,
    memo: memo || '검수 완료',
  })).sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));

  const TODOS = [
    { center: 'i', product: 'ST', title: '스티커 팩 40개', desc: '이천 · 12/21 미입고, 12/26 입고 예정', status: '지연' },
    { center: 'i', product: 'CR', title: '플래너 크림 10개', desc: '이천 · 12/17 50개 중 40개 입고', status: '부분 입고' },
    { center: 'all', product: 'MT', title: '마스킹테이프', desc: '재고 0개인데 입고 일정이 없어요', status: '일정 없음' },
  ];

  /* 12월 0일(11/30)이 월요일인 달력 */
  const NO_INBOUND = { 25: '성탄절 · 입고 없음', 31: '연말 재고 실사', 32: '새해 첫날 · 입고 없음' };
  const dayNumber = (day) => (day < 1 ? 30 : day > 31 ? day - 31 : day);
  const dayLabel = (day) => (day < 1 ? '11/30' : day > 31 ? `1/${day - 31}` : `12/${day}`);
  const isProblem = (item) => item.status === 'late' || item.status === 'part';
  const sum = (items) => items.reduce((total, item) => total + item.qty, 0);
  const plain = (text) => text.toLowerCase().replace(/[\s\-·]/g, '');
  const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const $ = (name) => document.querySelector(`[data-${name}]`);
  const state = { week: 3, center: 'all', status: 'all', word: '', open: new Set() };

  const inCenter = (item) => state.center === 'all' || item.center === state.center;
  const inStatus = (item) => state.status === 'all' || (state.status === 'bad' ? isProblem(item) : item.status === state.status);
  const inWord = (id) => {
    const p = PRODUCTS[id];
    return plain(p.name + p.option + p.code).includes(plain(state.word));
  };

  const badge = (status) => `<span class="badge ${STATUS[status].badge}">${STATUS[status].name}</span>`;

  function drawSummary(items) {
    const done = items.filter((i) => i.day >= 21 && i.day < TODAY && i.status === 'done');
    const left = items.filter((i) => i.day >= TODAY && i.day <= 26);
    const today = items.filter((i) => i.day === TODAY);
    const set = (name, value, unit) => { $(name).innerHTML = `${value}<small> ${unit}</small>`; };
    set('sum-week', done.length + left.length, `건 · ${sum(done) + sum(left)}개`);
    set('sum-done', done.length, `건 · ${sum(done)}개`);
    set('sum-problem', items.filter(isProblem).length, '건');
    set('sum-today', today.length, `건 · ${sum(today)}개`);
  }

  function drawWeek(items) {
    const first = state.week * 7;
    $('week-title').textContent = `${dayLabel(first)} ~ ${dayLabel(first + 5)}`;
    $('week').innerHTML = [0, 1, 2, 3, 4, 5].map((n) => {
      const day = first + n;
      const list = items.filter((i) => i.day === day && inStatus(i));
      const holiday = day === 25 || day === 32;
      const none = NO_INBOUND[day] || (state.status === 'all' ? '입고 없음' : '해당 없음');
      return `
        <div class="week__day ${day === TODAY ? 'is-today' : ''} ${holiday ? 'is-holiday' : ''}">
          <div class="week__head">
            <span class="week__date">${WEEKDAYS[n]}${day === TODAY ? ' · 오늘' : ''}<b>${dayNumber(day)}</b></span>
            <span class="week__sum">${list.length ? `${list.length}건 · ${sum(list)}개` : ''}</span>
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

  /* 제품 검색: 제품마다 다음 입고와 12월 일정을 보여줍니다. */
  function drawResults(items) {
    const nextOf = (id) => items.find((i) => i.product === id && i.status === 'plan');
    const order = (id) => { const n = nextOf(id); return n ? n.day * 100 + parseInt(n.time, 10) : 9999; };
    const ids = Object.keys(PRODUCTS).filter(inWord).sort((a, b) => order(a) - order(b));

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
    const near = { [TODAY]: '오늘', [TODAY + 1]: '내일' };
    const when = next ? `${near[next.day] || `12/${next.day} ${WEEKDAYS[next.day % 7]}`} ${next.time}` : '일정 없음';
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
                <td><b>12/${i.day} ${WEEKDAYS[i.day % 7]}</b> <small class="is-blue-dark">${near[i.day] || ''}</small></td>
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
              <span>이번 달 완료된 입고 ${done.length}건 · ${sum(done)}개</span>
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
    const first = state.week * 7;
    $('month-note').textContent = state.word ? '검색한 제품이 들어오는 날' : '점은 입고가 있는 날';
    $('month').innerHTML = WEEKDAYS.map((w) => `<span class="caption">${w}</span>`).join('')
      + Array.from({ length: 35 }, (_, day) => {
        const list = items.filter((i) => i.day === day);
        const dot = list.some(isProblem) ? 'problem' : list.some((i) => i.status === 'plan') ? 'plan' : list.length ? 'done' : '';
        const names = ['mini-calendar__day'];
        if (!state.word && day >= first && day < first + 7) names.push('is-week');
        if (day === TODAY) names.push('is-today');
        if (day < 1 || day > 31) names.push('muted');
        return `<span class="${names.join(' ')}" data-dot="${dot}">${dayNumber(day)}</span>`;
      }).join('');
  }

  function drawBars(items) {
    const weeks = [0, 1, 2, 3, 4].map((w) => {
      const list = items.filter((i) => i.status !== 'late' && Math.floor(i.day / 7) === w);
      const plan = sum(list.filter((i) => i.status === 'plan'));
      return { plan, done: sum(list) - plan, name: w === 3 ? '이번 주' : `${w + 1}주` };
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
    drawSummary(items);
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
  $('prev').addEventListener('click', () => { state.week = Math.max(0, state.week - 1); draw(); });
  $('next').addEventListener('click', () => { state.week = Math.min(4, state.week + 1); draw(); });
  $('this-week').addEventListener('click', () => { state.week = 3; draw(); });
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
