/* 날짜: 예시 데이터를 접속한 날에 맞춰 보여줍니다.

   HTML에서는  <span data-date="{0:full}">12월 23일 수요일</span>  처럼 씁니다.
   안의 글자는 js가 실행되기 전에 보이는 예시이고, 실행되면 오늘에 맞는 날짜로 바뀝니다.

   {언제}  또는  {언제:모양}
     언제   0 오늘, -1 어제, +7 7일 뒤
            w+1 다음 영업일, w-1 지난 영업일 (일요일과 공휴일은 건너뜁니다)
            m-1/5 지난달 5일, m-1/end 지난달 말일 (오늘보다 뒤면 오늘로 맞춥니다)
            y 마감 중인 회계연도의 1월 1일
     모양   FORMAT 참고. 적지 않으면 12/23 */
const Dates = (function () {
  const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

  /* 해마다 같은 공휴일 */
  const HOLIDAYS = {
    '01-01': '새해 첫날', '03-01': '삼일절', '05-01': '노동절', '05-05': '어린이날', '06-06': '현충일',
    '07-17': '제헌절', '08-15': '광복절', '10-03': '개천절', '10-09': '한글날', '12-25': '성탄절',
  };
  /* 해마다 바뀌는 공휴일. 2029년부터는 여기에 이어서 적습니다. */
  const MOVING_HOLIDAYS = {
    '2027-02-06': '설날 연휴', '2027-02-07': '설날', '2027-02-08': '설날 연휴', '2027-02-09': '대체공휴일',
    '2027-05-03': '대체공휴일', '2027-05-13': '부처님오신날', '2027-07-19': '대체공휴일', '2027-08-16': '대체공휴일',
    '2027-09-14': '추석 연휴', '2027-09-15': '추석', '2027-09-16': '추석 연휴',
    '2027-10-04': '대체공휴일', '2027-10-11': '대체공휴일', '2027-12-27': '대체공휴일',
    '2028-01-26': '설날 연휴', '2028-01-27': '설날', '2028-01-28': '설날 연휴', '2028-05-02': '부처님오신날',
    '2028-10-02': '추석 연휴', '2028-10-03': '추석', '2028-10-04': '추석 연휴', '2028-10-05': '대체공휴일',
  };

  /* 보는 사람의 현지 날짜를 씁니다. toISOString은 UTC라서 한국의 아침에 하루 전이 됩니다. */
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const two = (number) => String(number).padStart(2, '0');
  const iso = (date) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  const daysFromToday = (date) => Math.round((date - today) / 86400000);
  const monday = (date) => addDays(date, -((date.getDay() + 6) % 7));
  const holiday = (date) => MOVING_HOLIDAYS[iso(date)] || HOLIDAYS[iso(date).slice(5)] || '';
  const isWorkday = (date) => date.getDay() !== 0 && !holiday(date);

  function workday(count) {
    const step = Math.sign(count);
    let date = today;
    for (let left = Math.abs(count); left > 0;) {
      date = addDays(date, step);
      if (isWorkday(date)) left -= 1;
    }
    return date;
  }

  function inMonth(offset, day) {
    const first = new Date(today.getFullYear(), today.getMonth() + offset, 1);
    const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
    const date = day === 'end' ? last : addDays(first, Number(day) - 1);
    return date > today ? today : date;
  }

  function find(when) {
    if (when === 'y') return new Date(inMonth(-1, 1).getFullYear(), 0, 1);
    if (when[0] === 'w') return workday(Number(when.slice(1)));
    if (when[0] === 'm') return inMonth(...when.slice(1).split('/').map((v) => (v === 'end' ? v : Number(v))));
    return addDays(today, Number(when));
  }

  const FORMAT = {
    short: (d) => `${d.getMonth() + 1}/${d.getDate()}`,                       /* 12/23 */
    short2: (d) => `${two(d.getMonth() + 1)}/${two(d.getDate())}`,            /* 전표 날짜 11/05 */
    long: (d) => `${d.getMonth() + 1}월 ${d.getDate()}일`,                    /* 12월 23일 */
    full: (d) => `${FORMAT.long(d)} ${WEEKDAYS[d.getDay()]}요일`,             /* 12월 23일 수요일 */
    day: (d) => `${d.getDate()}일`,                                           /* 23일 */
    month: (d) => `${d.getMonth() + 1}월`,                                    /* 12월 */
    year: (d) => `${d.getFullYear()}년`,                                      /* 2026년 */
    near: (d) => ({ '-1': '어제', 0: '오늘', 1: '내일' }[daysFromToday(d)] || FORMAT.short(d)),
    left: (d) => String(daysFromToday(d)),                                    /* D-1의 1 */
    order: (d) => two(d.getMonth() + 1) + two(d.getDate()),                   /* 주문번호 앞자리 1223 */
    iso,                                                                      /* 날짜 입력칸 2026-12-23 */
  };

  const fill = (text) => text.replace(/\{([^{}:]+)(?::(\w+))?\}/g, (_, when, format) => FORMAT[format || 'short'](find(when)));

  document.querySelectorAll('[data-date]').forEach((el) => {
    const text = fill(el.dataset.date);
    if (el.matches('input')) el.value = text;
    else el.textContent = text;
  });
  document.querySelectorAll('[data-date-label]').forEach((el) => el.setAttribute('aria-label', fill(el.dataset.dateLabel)));

  return { today, WEEKDAYS, FORMAT, iso, addDays, monday, holiday, isWorkday, workday, inMonth, fill };
})();
