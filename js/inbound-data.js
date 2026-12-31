/* 입고 일정 화면들이 함께 쓰는 데이터: 월, 주, 재고 예상
   data/inbound.json
     products: 표시, 이름, 짧은 이름, 옵션, 코드, 재고(i 이천, g 김포)
     inbounds: 날짜, 제품, 수량, 창고, 상태, 시간, 메모, 도크
       day는 오늘에서 센 영업일입니다. 0 오늘, 1 다음 영업일, -1 지난 영업일
       언제 열어도 이번 달과 앞뒤 달이 차 있도록 약 두 달 전부터 두 달 뒤까지 있습니다 */
const INBOUND_STATUS = {
  plan: { name: '예정', badge: 'badge--blue', card: '' },
  done: { name: '완료', badge: '', card: 'inbound--done', time: '입고 완료' },
  late: { name: '지연', badge: 'badge--red', card: 'inbound--problem', time: '미입고' },
  part: { name: '부분 입고', badge: 'badge--red', card: 'inbound--problem', time: '일부 입고' },
};
const isProblem = (item) => item.status === 'late' || item.status === 'part';
const sumQty = (items) => items.reduce((total, item) => total + item.qty, 0);

/* 입고가 없는 날에 적는 말: 공휴일과 그 달의 마지막 영업일(재고 실사) */
function closedNote(date) {
  const holiday = Dates.holiday(date);
  if (holiday) return `${holiday} · 입고 없음`;
  if (!Dates.isWorkday(date)) return '';
  for (let next = Dates.addDays(date, 1); next.getMonth() === date.getMonth(); next = Dates.addDays(next, 1)) {
    if (Dates.isWorkday(next)) return '';
  }
  return date.getMonth() === 11 ? '연말 재고 실사' : '월말 재고 실사';
}

/* 요약 카드 */
function drawInboundSummary(items) {
  const today = Dates.iso(Dates.today);
  const first = Dates.iso(Dates.monday(Dates.today));
  const last = Dates.iso(Dates.addDays(Dates.monday(Dates.today), 6));
  const done = items.filter((i) => i.date >= first && i.date < today && i.status === 'done');
  const left = items.filter((i) => i.date >= today && i.date <= last);
  const now = items.filter((i) => i.date === today);
  const set = (name, value, unit) => { document.querySelector(`[data-sum-${name}]`).innerHTML = `${value}<small> ${unit}</small>`; };
  set('week', done.length + left.length, `건 · ${sumQty(done) + sumQty(left)}개`);
  set('done', done.length, `건 · ${sumQty(done)}개`);
  set('problem', items.filter(isProblem).length, '건');
  set('today', now.length, `건 · ${sumQty(now)}개`);
}

/* 실제 날짜를 넣은 데이터. 월 달력과 주 화면도 이것을 기다렸다가 그립니다. */
const inboundData = loadData('inbound').then((data) => {
  if (!data) return null;
  const inbounds = data.inbounds.map((item) => ({
    ...item,
    date: Dates.iso(Dates.workday(item.day)),
    time: item.time || INBOUND_STATUS[item.status].time,
    memo: Dates.fill(item.memo || '검수 완료'),
  })).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  const todos = data.todos.map((todo) => ({ ...todo, desc: Dates.fill(todo.desc) }));

  drawInboundSummary(inbounds.filter((item) => item.center === 'i'));
  return { ...data, inbounds, todos };
});
