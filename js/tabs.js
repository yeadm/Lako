/* 목록 보기: 탭과 검색 조건으로 표의 줄을 걸러 냅니다.
   탭:    <button role="tab" data-filter="부족">   줄: <tr data-group="전체,부족">
   검색:  <form data-filter-form>  안의 검색어와 <select data-match> 의 값이 줄에 있는지 봅니다. */
document.querySelectorAll('.columns .panel').forEach((panel) => {
  const tablist = panel.querySelector('[role="tablist"]');
  const body = panel.querySelector('tbody');
  if (!body) return;

  const rows = [...body.rows];
  const tabs = tablist ? [...tablist.querySelectorAll('[role="tab"]')] : [];
  const form = document.querySelector('[data-filter-form]');
  let tab = null;       /* 탭을 누르기 전에는 처음 목록을 그대로 보여줍니다 */
  let words = [];

  const empty = document.createElement('tr');
  empty.innerHTML = `<td class="table__empty" colspan="${body.rows[0].cells.length}"></td>`;
  empty.hidden = true;
  body.append(empty);

  function show() {
    const inTab = rows.filter((row) => !tab || row.dataset.group.split(',').includes(tab));
    const found = inTab.filter((row) => words.every((word) => row.textContent.toLowerCase().includes(word)));
    rows.forEach((row) => { row.hidden = !found.includes(row); });
    empty.hidden = found.length > 0;
    empty.firstChild.textContent = inTab.length ? '검색 결과가 없습니다' : '예시 데이터가 없는 보기입니다';
  }

  function select(next) {
    tabs.forEach((t) => {
      t.setAttribute('aria-selected', String(t === next));
      t.tabIndex = t === next ? 0 : -1;
    });
    tab = next.dataset.filter;
    show();
  }

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });

  if (form && panel === document.querySelector('.columns .panel')) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = form.querySelector('input[type="search"]');
      const picked = [...form.querySelectorAll('[data-match]')].filter((s) => s.selectedIndex > 0).map((s) => s.value);
      words = [text ? text.value.trim() : '', ...picked].filter(Boolean).map((w) => w.toLowerCase());
      show();
    });
  }
});
