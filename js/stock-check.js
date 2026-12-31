/* 재고 검증: 모자란 재고를 판매처별로 나눕니다.
   출고기한이 빠른 순서로 먼저 채우고, 담당자가 고친 판매처를 우선합니다. */
(async function () {
  const root = document.querySelector('[data-allocation]');
  const data = await loadData('allocation');   /* data/allocation.json */
  if (!data) { root.innerHTML = DATA_ERROR; return; }
  const { stock: STOCK, orders: ORDERS } = data;

  function allocate(first, amount) {
    let rest = STOCK;
    const result = ORDERS.map(() => 0);
    if (first !== null) {
      result[first] = Math.min(amount, ORDERS[first].qty, STOCK);
      rest -= result[first];
    }
    ORDERS.forEach((order, i) => {
      if (i === first) return;
      result[i] = Math.min(rest, order.qty);
      rest -= result[i];
    });
    return result;
  }

  const recommended = allocate(null, 0);

  root.innerHTML = `
    <div class="allocation__head">
      <h3>재고 배분</h3>
      <button class="link-button" type="button" data-reset hidden>추천대로 되돌리기</button>
      <span class="caption" data-basis>출고기한 빠른 순</span>
    </div>
    ${ORDERS.map((order, i) => `
      <div class="allocation">
        <div>
          <div>${order.name} <span class="muted">· ${Dates.fill(order.meta)}</span></div>
          <div class="allocation__state">
            <span data-hold></span>
            <button class="link-button" type="button" data-first="${i}" aria-label="${order.name} 주문 먼저 보내기">먼저 보내기</button>
          </div>
        </div>
        <label class="allocation__amount"><input type="text" inputmode="numeric" data-amount="${i}" aria-label="${order.name} 출고 수량">출고</label>
      </div>`).join('')}`;

  const rows = [...root.querySelectorAll('.allocation')];
  const reset = root.querySelector('[data-reset]');
  const basis = root.querySelector('[data-basis]');

  function draw(first, amount, typing) {
    const result = allocate(first, amount);
    rows.forEach((row, i) => {
      const hold = ORDERS[i].qty - result[i];
      const input = row.querySelector('[data-amount]');
      if (!(typing && i === first && input.value === '')) input.value = result[i];
      row.querySelector('[data-hold]').textContent = hold ? `${hold} 보류` : '모두 출고';
      row.querySelector('[data-first]').hidden = !hold;
      row.querySelector('.allocation__amount').classList.toggle('is-zero', !result[i]);
    });
    const changed = result.some((v, i) => v !== recommended[i]);
    reset.hidden = !changed;
    basis.hidden = changed;
  }

  root.addEventListener('click', (e) => {
    const { first } = e.target.dataset;
    if (first !== undefined) draw(Number(first), ORDERS[first].qty);
    else if (e.target === reset) draw(null, 0);
  });
  root.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/[^0-9]/g, '');
    draw(Number(e.target.dataset.amount), Number(e.target.value), true);
  });
  root.addEventListener('focusout', (e) => {
    if (e.target.matches('[data-amount]') && e.target.value === '') draw(Number(e.target.dataset.amount), 0);
  });

  draw(null, 0);
})();
