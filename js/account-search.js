/* 일반전표입력: 계정과목 찾기 창
   F2 또는 계정과목 칸으로 열고, 위아래 화살표로 고른 뒤 Enter로 넣습니다. */
(function () {
  const ACCOUNTS = [
    ['101', '현금', '자산'], ['103', '보통예금', '자산'], ['108', '외상매출금', '자산'], ['146', '상품', '자산'], ['212', '비품', '자산'],
    ['251', '외상매입금', '부채'], ['253', '미지급금', '부채'], ['255', '부가세예수금', '부채'],
    ['331', '자본금', '자본'], ['375', '이월이익잉여금', '자본'],
    ['401', '상품매출', '매출'], ['451', '상품매출원가', '매출원가'], ['531', '지급수수료', '제조원가'],
    ['801', '급여', '판매관리비'], ['811', '복리후생비', '판매관리비'], ['819', '임차료', '판매관리비'], ['824', '운반비', '판매관리비'], ['831', '지급수수료', '판매관리비'],
    ['909', '수수료수익', '영업외수익'],
  ].map(([code, name, type]) => ({ code, name, type }));

  const modal = document.querySelector('[data-account-modal]');
  const input = modal.querySelector('input');
  const list = modal.querySelector('.modal__list');
  const count = modal.querySelector('.modal__count');
  const field = document.querySelector('[data-account-value]');
  let found = [];
  let selected = '';
  let opener = null;

  function draw() {
    list.innerHTML = found.length
      ? found.map((a) => `<div class="account-row" role="option" aria-selected="${a.code === selected}" data-code="${a.code}"><span>${a.code}</span><span>${a.name}</span><span>${a.type}</span></div>`).join('')
      : '<div class="modal__empty">검색 결과가 없습니다</div>';
    count.textContent = `${found.length}건`;
    const row = list.querySelector('[aria-selected="true"]');
    if (row) row.scrollIntoView({ block: 'nearest' });
  }

  function search(keep) {
    const word = input.value.replace(/\s/g, '');
    found = ACCOUNTS.filter((a) => a.code.startsWith(word) || a.name.includes(word));
    if (!found.some((a) => a.code === keep)) keep = found.length ? found[0].code : '';
    selected = keep;
    draw();
  }

  function open() {
    if (!modal.hidden) return;
    opener = document.activeElement;
    modal.hidden = false;
    input.value = '';
    search(field.value.split(' ')[0]);
    input.focus();
  }

  function close() {
    modal.hidden = true;
    if (opener) opener.focus();
  }

  function apply() {
    const account = found.find((a) => a.code === selected);
    if (!account) return;
    field.value = `${account.code} ${account.name}`;
    close();
  }

  function move(step) {
    const next = found[found.findIndex((a) => a.code === selected) + step];
    if (next) { selected = next.code; draw(); }
  }

  document.querySelectorAll('[data-account-open]').forEach((el) => el.addEventListener('click', open));
  field.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); open(); } });
  modal.querySelectorAll('[data-account-close]').forEach((el) => el.addEventListener('click', close));
  modal.querySelector('[data-account-apply]').addEventListener('click', apply);
  modal.addEventListener('mousedown', (e) => { if (e.target === modal) close(); });

  input.addEventListener('input', () => search(''));
  list.addEventListener('click', (e) => {
    const row = e.target.closest('[data-code]');
    if (!row) return;
    selected = row.dataset.code;
    list.querySelectorAll('[data-code]').forEach((r) => r.setAttribute('aria-selected', String(r === row)));
  });
  list.addEventListener('dblclick', apply);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'F2') { e.preventDefault(); open(); return; }
    if (modal.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'Enter' && e.target === input && !e.isComposing) { e.preventDefault(); apply(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Tab') {
      const items = [...modal.querySelectorAll('button, input')];
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      if (e.target === edge) { e.preventDefault(); (e.shiftKey ? items[items.length - 1] : items[0]).focus(); }
    }
  });
})();
