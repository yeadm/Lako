/* 모든 화면이 함께 쓰는 틀: 왼쪽 메뉴, 위쪽 검색줄, 하위 메뉴
   <body data-menu="메뉴" data-page="하위 메뉴"> 로 현재 위치를 표시합니다. */
(function () {
  const MENU = [
    { items: [{ id: 'dashboard', name: '대시보드', href: 'dashboard.html' }] },
    {
      title: '물류',
      items: [
        { id: 'fulfillment', name: '발주관리', href: 'stock-check.html', count: 13 },
        { id: 'inventory', name: '재고관리', href: 'inventory.html' },
        { id: 'orders', name: '주문배송', href: 'orders.html' },
        { id: 'cs', name: 'CS', href: 'cs.html', count: 12 },
      ],
    },
    {
      title: '회계',
      items: [{ id: 'accounting', name: '정산·회계', href: 'closing.html', count: 3 }],
    },
  ];

  const SUBMENU = {
    fulfillment: [
      { id: 'collect', name: '주문 수집', href: 'collect.html' },
      { id: 'matching', name: '상품 매칭', href: 'matching.html', count: 6 },
      { id: 'stock-check', name: '재고 검증', href: 'stock-check.html', count: 7 },
      { id: 'dispatch', name: '발주서 전송', href: 'dispatch.html' },
      { id: 'invoice', name: '송장 등록', href: 'invoice.html', count: 6 },
    ],
    inventory: [
      { id: 'inventory', name: '재고현황', href: 'inventory.html' },
      { id: 'inbound', name: '입고 일정', href: 'inbound.html' },
      { id: 'stock-ledger', name: '재고 수불부', href: 'stock-ledger.html' },
    ],
    orders: [{ id: 'orders', name: '주문배송 조회', href: 'orders.html' }],
    cs: [{ id: 'cs', name: '고객 문의', href: 'cs.html' }],
    accounting: [
      { id: 'voucher', name: '일반전표입력', href: 'voucher.html' },
      { id: 'account-ledger', name: '계정별원장', href: 'account-ledger.html' },
      { id: 'trial-balance', name: '합계잔액시산표', href: 'trial-balance.html' },
      { id: 'settlement', name: '판매처 정산', href: 'settlement.html' },
      { id: 'profit', name: '판매처별 손익', href: 'profit.html' },
      { id: 'closing', name: '월마감 관리', href: 'closing.html', count: 3 },
    ],
  };

  const USERS = {
    logistics: { initial: '김', name: '김담당', team: '발주팀 · 이천센터' },
    accounting: { initial: '이', name: '이회계', team: '회계팀' },
  };

  const LOGO_MARK = `<svg width="19" height="19" viewBox="4 4 40 40" fill="currentColor" aria-hidden="true"><path d="M9 5h7a3 3 0 0 1 3 3v21h21a3 3 0 0 1 3 3v7a4 4 0 0 1-4 4H10a5 5 0 0 1-5-5V9a4 4 0 0 1 4-4z"/><rect x="24" y="5" width="19" height="19" rx="4"/></svg>`;
  const LOGO_TEXT = `<svg width="48" height="21" viewBox="0 5 181 80" fill="currentColor" aria-hidden="true"><path d="M0 6h13v78h-13z"/><path fill-rule="evenodd" d="M32 34H71V84H32a11 11 0 0 1 -11 -11V45a11 11 0 0 1 11 -11zM36.5 47H55.5a2.5 2.5 0 0 1 2.5 2.5V68.5a2.5 2.5 0 0 1 -2.5 2.5H36.5a2.5 2.5 0 0 1 -2.5 -2.5V49.5a2.5 2.5 0 0 1 2.5 -2.5z"/><path d="M79 6h13v78h-13z"/><path d="M107 34L123 34L107.5 57.5L125.5 84L109 84L91 62L91 53.5z"/><path fill-rule="evenodd" d="M142 34H170a11 11 0 0 1 11 11V73a11 11 0 0 1 -11 11H142a11 11 0 0 1 -11 -11V45a11 11 0 0 1 11 -11zM146.5 47H165.5a2.5 2.5 0 0 1 2.5 2.5V68.5a2.5 2.5 0 0 1 -2.5 2.5H146.5a2.5 2.5 0 0 1 -2.5 -2.5V49.5a2.5 2.5 0 0 1 2.5 -2.5z"/></svg>`;

  const current = document.body.dataset.menu;
  const page = document.body.dataset.page;
  const user = current === 'accounting' ? USERS.accounting : USERS.logistics;

  const menuLink = (item) => `
    <a class="menu__link" href="${item.href}"${item.id === current ? ' aria-current="page"' : ''}>
      ${item.name}${item.count ? `<span class="menu__count">${item.count}</span>` : ''}
    </a>`;

  const menuGroup = (group) => `
    <div class="menu">
      ${group.title ? `<span class="menu__title">${group.title}</span>` : ''}
      ${group.items.map(menuLink).join('')}
    </div>`;

  document.querySelector('[data-sidebar]').innerHTML = `
    <div class="sidebar__top">
      <a class="logo" href="dashboard.html" aria-label="Lako 대시보드로">
        <span class="logo__mark">${LOGO_MARK}</span>
        <span class="logo__text">${LOGO_TEXT}</span>
      </a>
      <button class="sidebar__toggle" type="button"></button>
    </div>
    ${MENU.map(menuGroup).join('')}
    <div class="user">
      <span class="user__photo" aria-hidden="true">${user.initial}</span>
      <span class="user__info">
        <span class="user__name">${user.name}</span>
        <span class="user__team">${user.team}</span>
      </span>
    </div>`;

  /* 위쪽 검색줄 */
  const menu = MENU.flatMap((group) => group.items).find((item) => item.id === current);
  const pages = SUBMENU[current] || [];
  const now = pages.find((item) => item.id === page);

  document.querySelector('[data-topbar]').innerHTML = `
    <span class="breadcrumb">${now ? `${menu.name} <span class="breadcrumb__slash">/</span> <b>${now.name}</b>` : `<b>${menu.name}</b>`}</span>
    <div class="topbar__tools">
      ${current === 'accounting' ? '<span class="company">(주)예시문구 · 제 8기 2026</span>' : ''}
      <label class="search">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
        <input type="search" aria-label="통합 검색" placeholder="${current === 'accounting' ? '전표번호, 거래처 검색' : '주문번호, 상품 검색'}">
      </label>
      <button class="icon-button" type="button" aria-label="알림">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></svg>
      </button>
    </div>`;

  /* 하위 메뉴 */
  const subnav = document.querySelector('[data-subnav]');
  if (subnav) {
    subnav.setAttribute('aria-label', `${menu.name} 하위 메뉴`);
    subnav.innerHTML = pages.map((item) => `
      <a class="subnav__link" href="${item.href}"${item.id === page ? ' aria-current="page"' : ''}>
        ${item.name}${item.count ? `<span class="subnav__count">${item.count}</span>` : ''}
      </a>`).join('');
  }

  /* 메뉴 접기: 다른 화면으로 가도 접은 상태를 유지합니다. */
  const KEY = 'lako-menu-collapsed';
  const frame = document.querySelector('.frame');
  const toggle = document.querySelector('.sidebar__toggle');

  function setCollapsed(collapsed) {
    frame.classList.toggle('is-collapsed', collapsed);
    toggle.textContent = collapsed ? '»' : '«';
    toggle.setAttribute('aria-label', collapsed ? '메뉴 펼치기' : '메뉴 접기');
    toggle.setAttribute('aria-expanded', String(!collapsed));
    try { localStorage.setItem(KEY, collapsed ? '1' : ''); } catch (e) { /* 저장이 막힌 브라우저 */ }
  }

  let saved = false;
  try { saved = localStorage.getItem(KEY) === '1'; } catch (e) { /* 저장이 막힌 브라우저 */ }
  setCollapsed(saved);
  toggle.addEventListener('click', () => setCollapsed(!frame.classList.contains('is-collapsed')));
})();
