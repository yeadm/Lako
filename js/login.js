/* 로그인: 포트폴리오용이라 실제 인증 없이 대시보드로 이동합니다.
   '기억하기'를 켜면 회사 코드와 아이디만 이 브라우저에 저장합니다. (비밀번호는 저장하지 않음) */
(function () {
  const KEY = 'lako-login';
  const form = document.querySelector('.login__form');

  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) {
      form.company.value = saved.company;
      form.user.value = saved.user;
    }
  } catch (e) { /* 저장이 막힌 브라우저 */ }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      if (form.remember.checked) {
        localStorage.setItem(KEY, JSON.stringify({ company: form.company.value, user: form.user.value }));
      } else {
        localStorage.removeItem(KEY);
      }
    } catch (err) { /* 저장이 막힌 브라우저 */ }
    location.href = 'pages/dashboard.html';
  });
})();
