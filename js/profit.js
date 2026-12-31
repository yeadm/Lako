/* 판매처별 손익: 표에서 판매처를 누르면 오른쪽에 손익 구성을 보여줍니다. */
(function () {
  const CHANNELS = [
    { name: '29CM', mark: '29', sales: 2730000, cost: 2050000, fee: 410000, shipping: 330000,
      note: '매출 대비 택배비가 12.1%로 평균 5.4%의 두 배가 넘습니다. 택배비를 평균 수준으로 낮추면 122,580원 이익으로 전환됩니다.' },
    { name: '텐바이텐', mark: '텐', sales: 12470000, cost: 8980000, fee: 1870000, shipping: 690000,
      note: '수수료율이 15.0%로 평균보다 높습니다. 미반영 수수료 86,400원을 처리하면 손익은 843,600원으로 줄어듭니다.' },
    { name: '쿠팡', mark: '쿠', sales: 60900000, cost: 45680000, fee: 6580000, shipping: 3650000,
      note: '매출은 가장 크지만 상품 원가와 수수료 비중이 평균보다 높습니다. 매출 비중 48.7%, 손익 비중 31.8%입니다.' },
    { name: '스마트스토어', mark: '스', sales: 41250000, cost: 29290000, fee: 2310000, shipping: 1730000,
      note: '수수료율이 낮아 손익이 가장 큽니다. 매출 비중 33.0%, 손익 비중 50.5%입니다.' },
    { name: '자사몰', mark: '자', sales: 7650000, cost: 5200000, fee: 230000, shipping: 310000,
      note: '손익률이 가장 높습니다. 수수료율이 3.0%로 판매처 중 가장 낮습니다.' },
  ];
  const COSTS = [['상품 원가', 'cost'], ['수수료', 'fee'], ['택배비', 'shipping']];

  const total = (key) => CHANNELS.reduce((sum, channel) => sum + channel[key], 0);
  const profitOf = (c) => c.sales - c.cost - c.fee - c.shipping;
  const won = (value) => (value < 0 ? '−' : '') + Math.abs(value).toLocaleString('en-US');
  const rate = (value, base) => `${value < 0 ? '−' : ''}${(Math.abs(value) / base * 100).toFixed(1)}%`;

  const aside = document.querySelector('[data-profit]');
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
