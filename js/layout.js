/* 모든 화면이 함께 쓰는 틀: 왼쪽 메뉴, 위쪽 검색줄, 하위 메뉴
   <body data-menu="메뉴" data-page="하위 메뉴"> 로 현재 위치를 표시합니다. */
(function () {
  /* 화면마다 폴더 깊이가 달라서, 이 파일의 위치를 기준으로 경로를 잡습니다. */
  const ROOT = new URL('../', document.currentScript.src).href;
  const PAGES = `${ROOT}pages/`;

  const MENU = [
    { items: [{ id: 'dashboard', name: '대시보드', href: 'dashboard.html' }] },
    {
      title: '물류',
      items: [
        { id: 'fulfillment', name: '발주관리', href: 'fulfillment/stock-check.html', count: 13 },
        { id: 'inventory', name: '재고관리', href: 'inventory/inventory.html' },
        { id: 'orders', name: '주문배송', href: 'orders/orders.html' },
        { id: 'cs', name: 'CS', href: 'cs/cs.html', count: 12 },
      ],
    },
    {
      title: '회계',
      items: [{ id: 'accounting', name: '정산·회계', href: 'accounting/closing.html', count: 3 }],
    },
  ];

  const SUBMENU = {
    fulfillment: [
      { id: 'collect', name: '주문 수집', href: 'fulfillment/collect.html' },
      { id: 'matching', name: '상품 매칭', href: 'fulfillment/matching.html', count: 6 },
      { id: 'stock-check', name: '재고 검증', href: 'fulfillment/stock-check.html', count: 7 },
      { id: 'dispatch', name: '발주서 전송', href: 'fulfillment/dispatch.html' },
      { id: 'invoice', name: '송장 등록', href: 'fulfillment/invoice.html', count: 6 },
    ],
    inventory: [
      { id: 'inventory', name: '재고현황', href: 'inventory/inventory.html' },
      { id: 'inbound', name: '입고 일정', href: 'inventory/inbound.html' },
      { id: 'stock-ledger', name: '재고 수불부', href: 'inventory/stock-ledger.html' },
    ],
    orders: [{ id: 'orders', name: '주문배송 조회', href: 'orders/orders.html' }],
    cs: [{ id: 'cs', name: '고객 문의', href: 'cs/cs.html' }],
    accounting: [
      { id: 'voucher', name: '일반전표입력', href: 'accounting/voucher.html' },
      { id: 'account-ledger', name: '계정별원장', href: 'accounting/account-ledger.html' },
      { id: 'trial-balance', name: '합계잔액시산표', href: 'accounting/trial-balance.html' },
      { id: 'settlement', name: '판매처 정산', href: 'accounting/settlement.html' },
      { id: 'profit', name: '판매처별 손익', href: 'accounting/profit.html' },
      { id: 'closing', name: '월마감 관리', href: 'accounting/closing.html', count: 3 },
    ],
  };

  const YEAR = Dates.inMonth(-1, 1).getFullYear();   /* 마감 중인 회계연도, 2019년이 제 1기 */

  const USERS = {
    logistics: { initial: '김', name: '김담당', team: '발주팀 · 이천센터' },
    accounting: { initial: '이', name: '이회계', team: '회계팀' },
  };

  const current = document.body.dataset.menu;
  const page = document.body.dataset.page;
  const user = current === 'accounting' ? USERS.accounting : USERS.logistics;

  const menuLink = (item) => `
    <a class="menu__link" href="${PAGES}${item.href}"${item.id === current ? ' aria-current="page"' : ''}>
      ${item.name}${item.count ? `<span class="menu__count">${item.count}</span>` : ''}
    </a>`;

  const menuGroup = (group) => `
    <div class="menu">
      ${group.title ? `<span class="menu__title">${group.title}</span>` : ''}
      ${group.items.map(menuLink).join('')}
    </div>`;

  document.querySelector('[data-sidebar]').innerHTML = `
    <div class="sidebar__top">
      <a class="logo" href="${PAGES}dashboard.html" aria-label="Lako 대시보드로">
        <span class="logo__mark"><img src="${ROOT}assets/logo-symbol-lime.svg" width="19" height="19" alt=""></span>
        <span class="logo__text"><img src="${ROOT}assets/logo-text.svg" width="48" height="21" alt=""></span>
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
      ${current === 'accounting' ? `<span class="company">(주)예시문구 · 제 ${YEAR - 2018}기 ${YEAR}</span>` : ''}
      <label class="search">
        <img src="${ROOT}assets/icons/search.svg" width="15" height="15" alt="">
        <input type="search" aria-label="통합 검색" placeholder="${current === 'accounting' ? '전표번호, 거래처 검색' : '주문번호, 상품 검색'}">
      </label>
      <button class="icon-button" type="button" aria-label="알림">
        <img src="${ROOT}assets/icons/bell.svg" width="17" height="17" alt="">
      </button>
    </div>`;

  /* 하위 메뉴 */
  const subnav = document.querySelector('[data-subnav]');
  if (subnav) {
    subnav.setAttribute('aria-label', `${menu.name} 하위 메뉴`);
    subnav.innerHTML = pages.map((item) => `
      <a class="subnav__link" href="${PAGES}${item.href}"${item.id === page ? ' aria-current="page"' : ''}>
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
