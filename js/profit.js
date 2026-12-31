/* 판매처별 손익: 표에서 판매처를 누르면 오른쪽에 손익 구성을 보여줍니다. */
(async function () {
  const aside = document.querySelector('[data-profit]');
  const CHANNELS = await loadData('profit');   /* data/profit.json, 표의 줄 순서와 같습니다 */
  if (!CHANNELS) { aside.innerHTML = DATA_ERROR; return; }

  const COSTS = [['상품 원가', 'cost'], ['수수료', 'fee'], ['택배비', 'shipping']];
  const total = (key) => CHANNELS.reduce((sum, channel) => sum + channel[key], 0);
  const profitOf = (c) => c.sales - c.cost - c.fee - c.shipping;
  const won = (value) => (value < 0 ? '−' : '') + Math.abs(value).toLocaleString('en-US');
  const rate = (value, base) => `${value < 0 ? '−' : ''}${(Math.abs(value) / base * 100).toFixed(1)}%`;

  const rows = [...document.querySelectorAll('tr[data-index]')];
  const average = rate(CHANNELS.reduce((sum, c) => sum + profitOf(c), 0), total('sales'));

  function show(index) {
    const c = CHANNELS[index];
    const profit = profitOf(c);
    const loss = profit < 0;

    rows.forEach((row, i) => row.classList.toggle('is-selected', i === index));
    aside.innerHTML = `
      <div class="media">
        <span class="initial initial--large" aria-hidden="true">${c.mark}</span>
        <div><h2>${c.name}</h2><p class="aside__desc">손익률 ${rate(profit, c.sales)} · 전체 평균 ${average}</p></div>
      </div>
      <div class="stack stack--10">
        <h3>손익 구성</h3>
        <div class="line"><span class="dim">매출</span><b class="bold num">${won(c.sales)}</b></div>
        ${COSTS.map(([label, key]) => `<div class="line"><span class="dim">${label}</span><b class="bold num">−${won(c[key])}</b></div>`).join('')}
        <div class="profit__total"><h3>손익</h3><b class="${loss ? 'is-danger' : ''}">${won(profit)}원</b></div>
      </div>
      <div class="stack stack--8">
        <h3>매출 대비 비용</h3>
        ${COSTS.map(([label, key]) => `<div class="fact"><span>${label}</span><b class="${loss && key === 'shipping' ? 'is-danger' : ''}">${rate(c[key], c.sales)}<small>평균 ${rate(total(key), total('sales'))}</small></b></div>`).join('')}
      </div>
      <div class="notice"><b>${loss ? '손실 원인' : '손익 분석'}</b><p>${c.note}</p></div>
      <div class="btn-row"><a class="btn" href="../orders/orders.html">출고 내역</a><a class="btn btn--primary" href="settlement.html">정산 내역</a></div>`;
  }

  rows.forEach((row, i) => {
    row.addEventListener('click', () => show(i));
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); }
    });
  });
  show(0);
})();
