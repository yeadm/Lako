/* 여러 화면이 함께 쓰는 입력 동작: 기간 선택, 하나만 고르는 버튼, 체크한 줄 세기 */

/* 기간 선택: 목록에서 고르면 날짜가 채워지고, 날짜를 고치면 '사용자 지정'이 됩니다. */
document.querySelectorAll('[data-period]').forEach((select) => {
  const TODAY = '2026-12-23';   /* 예시 데이터의 오늘 */
  const [from, to] = select.nextElementSibling.querySelectorAll('input[type="date"]');

  const before = (days) => {
    const date = new Date(`${TODAY}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - days);
    return date.toISOString().slice(0, 10);
  };
  const setRange = (start, end) => {
    from.value = start;
    to.value = end;
    from.max = end;
    to.min = start;
  };

  select.addEventListener('change', () => {
    const value = select.value;
    if (value === 'c') return;
    if (value === '1') setRange(before(1), before(1));
    else setRange(before(Math.max(0, Number(value) - 1)), TODAY);
  });
  [from, to].forEach((input) => input.addEventListener('change', () => {
    select.value = 'c';
    from.max = to.value;
    to.min = from.value;
  }));
});

/* 하나만 고르는 버튼 */
document.querySelectorAll('[role="radiogroup"]').forEach((group) => {
  const options = [...group.querySelectorAll('[role="radio"]')];
  options.forEach((option) => option.addEventListener('click', () => {
    options.forEach((o) => o.setAttribute('aria-checked', String(o === option)));
  }));
});

/* 체크한 줄 세기: 검은 줄에 개수와 수량을 보여줍니다. */
document.querySelectorAll('.bulk').forEach((bulk) => {
  const boxes = [...bulk.parentElement.querySelectorAll('tbody input[type="checkbox"]')];
  const all = bulk.parentElement.querySelector('[data-check-all]');
  const count = bulk.querySelector('[data-count]');
  const sum = bulk.querySelector('[data-sum]');
  const clear = bulk.querySelector('[data-clear]');

  function update() {
    const checked = boxes.filter((box) => box.checked);
    count.textContent = checked.length;
    if (sum) sum.textContent = checked.reduce((total, box) => total + Number(box.closest('tr').dataset.qty), 0);
    if (all) {
      all.checked = checked.length === boxes.length;
      all.indeterminate = checked.length > 0 && !all.checked;
    }
  }
  const checkAll = (on) => { boxes.forEach((box) => { box.checked = on; }); update(); };

  boxes.forEach((box) => box.addEventListener('change', update));
  if (all) all.addEventListener('change', () => checkAll(all.checked));
  if (clear) clear.addEventListener('click', () => checkAll(false));
  update();
});
