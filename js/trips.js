// 커플 여행 플랜: 여행지 정보·지도, 항공편, 숙소, 가볼 곳, 일정표, 준비물
// app.js의 공용 도구(ctx)를 받아서 화면·폼·액션을 만들어 돌려줍니다.

const TRIP_EMOJIS = ['✈️', '🏝️', '🗼', '🌸', '⛰️', '🏯', '🌊', '🎡', '🍜', '🚗', '🚄', '⛄'];
const PLACE_CATS = [
  { id: 'sight', label: '관광', emoji: '📸' },
  { id: 'food', label: '맛집', emoji: '🍽️' },
  { id: 'cafe', label: '카페', emoji: '☕' },
  { id: 'shop', label: '쇼핑', emoji: '🛍️' },
  { id: 'play', label: '체험', emoji: '🎢' },
  { id: 'etc', label: '기타', emoji: '📍' },
];
const placeCat = (id) => PLACE_CATS.find((c) => c.id === id) || PLACE_CATS[5];
const FLIGHT_DIRS = [
  { id: 'out', label: '🛫 가는 편' },
  { id: 'back', label: '🛬 오는 편' },
  { id: 'etc', label: '✈️ 기타' },
];
const CHECK_DOMESTIC = ['신분증', '충전기·보조배터리', '세면도구·화장품', '상비약', '갈아입을 옷·잠옷', '숙소 예약 확인'];
const CHECK_ABROAD = ['여권 (남은 기간 6개월 이상)', '항공권·e티켓', '환전·트래블카드', '유심/eSIM·로밍', '여행자 보험', '멀티 어댑터', '충전기·보조배터리', '상비약', '숙소 예약 확인'];

// 국내는 무료 지명 검색이 부정확해서 주요 여행지 좌표를 직접 둡니다.
const KR_PLACES = [
  ['제주', 33.4996, 126.5312], ['서귀포', 33.2541, 126.56], ['부산', 35.1796, 129.0756], ['해운대', 35.1587, 129.1604],
  ['강릉', 37.7519, 128.8761], ['속초', 38.207, 128.5918], ['양양', 38.0754, 128.619], ['경주', 35.8562, 129.2247],
  ['여수', 34.7604, 127.6622], ['순천', 34.9507, 127.4872], ['전주', 35.8242, 127.148], ['군산', 35.9676, 126.7369],
  ['서울', 37.5665, 126.978], ['인천', 37.4563, 126.7052], ['대구', 35.8714, 128.6014], ['대전', 36.3504, 127.3845],
  ['광주', 35.1595, 126.8526], ['울산', 35.5384, 129.3114], ['통영', 34.8544, 128.4332], ['거제', 34.8806, 128.6211],
  ['남해', 34.8377, 127.8924], ['가평', 37.8315, 127.5105], ['춘천', 37.8813, 127.7298], ['평창', 37.3705, 128.3903],
  ['포항', 36.019, 129.3435], ['안동', 36.5684, 128.7294], ['목포', 34.8118, 126.3922], ['담양', 35.3211, 126.9882],
  ['울릉', 37.4844, 130.9057], ['단양', 36.9845, 128.3655], ['태안', 36.7456, 126.298], ['보령', 36.3335, 126.6128],
  ['수원', 37.2636, 127.0286], ['파주', 37.76, 126.78], ['영월', 37.1838, 128.4617], ['삼척', 37.4499, 129.1652],
];

const CURRENCY = {
  JP: 'JPY', CN: 'CNY', TW: 'TWD', HK: 'HKD', MO: 'MOP', TH: 'THB', VN: 'VND', PH: 'PHP', SG: 'SGD', MY: 'MYR', ID: 'IDR',
  US: 'USD', GU: 'USD', MP: 'USD', CA: 'CAD', AU: 'AUD', NZ: 'NZD', GB: 'GBP', CH: 'CHF', CZ: 'CZK', HU: 'HUF', TR: 'TRY',
  AE: 'AED', MN: 'MNT', KH: 'USD', LA: 'LAK', IN: 'INR', MV: 'USD', MX: 'MXN', NO: 'NOK', SE: 'SEK', DK: 'DKK', PL: 'PLN',
  FR: 'EUR', DE: 'EUR', IT: 'EUR', ES: 'EUR', NL: 'EUR', AT: 'EUR', PT: 'EUR', GR: 'EUR', BE: 'EUR', IE: 'EUR', FI: 'EUR', HR: 'EUR', MT: 'EUR',
};
const FX_UNIT = { JPY: 100, VND: 1000, IDR: 1000, LAK: 1000, MNT: 1000, HUF: 100 };

const WEATHER = (c) =>
  c === 0 ? ['☀️', '맑음'] : c <= 2 ? ['🌤️', '구름 조금'] : c === 3 ? ['☁️', '흐림'] : c <= 48 ? ['🌫️', '안개'] : c <= 57 ? ['🌦️', '이슬비']
  : c <= 67 ? ['🌧️', '비'] : c <= 77 ? ['🌨️', '눈'] : c <= 82 ? ['🌧️', '소나기'] : c <= 86 ? ['🌨️', '눈'] : ['⛈️', '뇌우'];

// http(s) 주소만 링크로 씁니다 (javascript: 같은 건 막기)
export function normUrl(s) {
  s = (s || '').trim();
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) { if (/\s/.test(s) || !s.includes('.')) return ''; s = 'https://' + s; }
  try { const u = new URL(s); return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : ''; } catch { return ''; }
}

function tzOffsetMin(tz, d = new Date()) {
  try {
    const s = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(d).find((p) => p.type === 'timeZoneName')?.value || '';
    const m = s.match(/GMT([+-])(\d{1,2}):?(\d{2})?/);
    return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0)) : 0;
  } catch { return null; }
}

export function createTrips(ctx) {
  const { S, esc, icon, $, $$, openSheet, toast, confirmDialog, saveRec, removeRec, rerender, go, uid, haptic, live,
    pad, toKey, parseKey, todayKey, addDays, diffDays, fmtDot, fmtMD, fmtFull, dLabel, WEEK, memoryForm, floatHearts } = ctx;

  /* ───── 공용 ───── */
  const getTrip = (id) => S.trips.find((t) => t.id === id && !t.deleted);
  const nights = (t) => (t.startDate && t.endDate ? Math.max(0, diffDays(parseKey(t.startDate), parseKey(t.endDate))) : 0);
  const lenText = (t) => { const n = nights(t); return n > 0 ? `${n}박 ${n + 1}일` : '당일치기'; };
  const tripStatus = (t) => {
    const today = todayKey();
    if (!t.startDate) return { label: '날짜 미정', cls: 'gray' };
    if (today < t.startDate) return { label: dLabel(t.startDate), cls: 'plan' };
    if (today <= (t.endDate || t.startDate)) return { label: `여행 ${diffDays(parseKey(t.startDate), new Date()) + 1}일차`, cls: 'on' };
    return { label: '다녀왔어요', cls: 'gray' };
  };
  const dateRange = (t) => (t.startDate ? `${fmtDot(t.startDate)}${t.endDate && t.endDate !== t.startDate ? ' ~ ' + fmtDot(t.endDate).slice(5) : ''}` : '날짜 미정');
  const dtText = (v) => { if (!v) return ''; const [d, tm] = v.split('T'); return `${fmtMD(d)}${tm ? ' ' + tm.slice(0, 5) : ''}`; };
  const timeOf = (v) => (v && v.includes('T') ? v.split('T')[1].slice(0, 5) : '');
  const a = (href, label, cls = 'tlink') => { const u = normUrl(href); return u ? `<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener">${label}</a>` : ''; };
  const mapLinks = (q, region) => {
    if (!q) return '';
    const e = encodeURIComponent(q);
    return region === 'domestic'
      ? `<a class="tlink" href="https://map.naver.com/p/search/${e}" target="_blank" rel="noopener">🟢 네이버지도</a><a class="tlink" href="https://map.kakao.com/link/search/${e}" target="_blank" rel="noopener">🟡 카카오맵</a>`
      : `<a class="tlink" href="https://www.google.com/maps/search/?api=1&query=${e}" target="_blank" rel="noopener">🗺️ 구글지도</a>`;
  };
  const sortedTrips = () => {
    const t = todayKey();
    const all = live('trips');
    const up = all.filter((x) => !x.endDate || (x.endDate || x.startDate) >= t || !x.startDate).sort((p, q) => (p.startDate || '9999').localeCompare(q.startDate || '9999'));
    const past = all.filter((x) => !up.includes(x)).sort((p, q) => q.startDate.localeCompare(p.startDate));
    return { up, past };
  };
  async function mutate(id, fn, msg) {
    const t = getTrip(id);
    if (!t) return;
    fn(t);
    await saveRec('trips', t);
    if (msg) toast(msg);
    rerender();
  }

  /* ───── 위치 찾기 ───── */
  async function geoSearch(q, region) {
    q = q.trim();
    if (!q) return [];
    const out = [];
    if (region === 'domestic') {
      const key = q.replace(/\s/g, '');
      for (const [n, lat, lon] of KR_PLACES) if (key.includes(n) || (key.length >= 2 && n.startsWith(key))) out.push({ name: n, lat, lon, cc: 'KR', country: '대한민국', admin: '', tz: 'Asia/Seoul' });
    }
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=ko`);
      const d = await r.json();
      for (const x of d.results || []) {
        if (x.country_code === 'KP') continue;
        if (region === 'domestic' ? x.country_code !== 'KR' : x.country_code === 'KR') continue;
        if (out.some((o) => o.name === x.name && o.admin === (x.admin1 || ''))) continue;
        out.push({ name: x.name, lat: x.latitude, lon: x.longitude, cc: x.country_code, country: x.country || '', admin: x.admin1 || '', tz: x.timezone || '' });
      }
    } catch {}
    return out.slice(0, 5);
  }
  const geoLabel = (g) => [g.name, g.admin, g.country].filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i).join(', ');

  /* ───── 여행지 정보 (날씨·환율·시차), 화면 다시 그려도 다시 안 받게 저장 ───── */
  const cache = new Map();
  async function cached(key, ms, fn) {
    const hit = cache.get(key);
    if (hit && Date.now() - hit.t < ms) return hit.v;
    try {
      const ls = JSON.parse(localStorage.getItem('c:' + key) || 'null');
      if (ls && Date.now() - ls.t < ms) { cache.set(key, ls); return ls.v; }
    } catch {}
    const v = await fn();
    const rec = { t: Date.now(), v };
    cache.set(key, rec);
    try { localStorage.setItem('c:' + key, JSON.stringify(rec)); } catch {}
    return v;
  }
  const getWeather = (g) => cached(`wx:${g.lat.toFixed(2)},${g.lon.toFixed(2)}`, 3 * 3600e3, async () => {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${g.lat}&longitude=${g.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&current=temperature_2m,weather_code&timezone=auto&forecast_days=16`);
    if (!r.ok) throw new Error('weather');
    return r.json();
  });
  const getFx = (cur) => cached('fx:' + cur, 6 * 3600e3, async () => {
    const r = await fetch(`https://open.er-api.com/v6/latest/${cur}`);
    const d = await r.json();
    if (!d.rates?.KRW) throw new Error('fx');
    return d.rates.KRW;
  });

  async function fillInfo(root, t) {
    const g = t.geo;
    const wxEl = $('[data-ti=wx]', root), fxEl = $('[data-ti=fx]', root), tzEl = $('[data-ti=tz]', root);
    if (tzEl && g?.tz) {
      const diff = tzOffsetMin(g.tz) - tzOffsetMin('Asia/Seoul');
      const now = new Date().toLocaleTimeString('ko-KR', { timeZone: g.tz, hour: 'numeric', minute: '2-digit' });
      const h = Math.abs(diff) / 60;
      tzEl.innerHTML = `<b>${now}</b><small>${diff === 0 ? '한국과 같은 시간' : `한국보다 ${Number.isInteger(h) ? h : h.toFixed(1)}시간 ${diff > 0 ? '빨라요' : '느려요'}`}</small>`;
    }
    if (fxEl) {
      const cur = CURRENCY[g?.cc];
      if (!cur) fxEl.closest('.ti')?.remove();
      else {
        try {
          const rate = await getFx(cur);
          const unit = FX_UNIT[cur] || 1;
          let name = cur;
          try { name = new Intl.DisplayNames('ko', { type: 'currency' }).of(cur); } catch {}
          fxEl.innerHTML = `<b>${unit.toLocaleString()} ${cur} ≈ ${Math.round(rate * unit).toLocaleString()}원</b><small>${esc(name)} · 매일 갱신</small>`;
        } catch { fxEl.innerHTML = '<small>환율을 불러오지 못했어요</small>'; }
      }
    }
    if (wxEl && g) {
      try {
        const d = await getWeather(g);
        const days = d.daily.time.map((k, i) => ({ k, code: d.daily.weather_code[i], hi: d.daily.temperature_2m_max[i], lo: d.daily.temperature_2m_min[i], rain: d.daily.precipitation_probability_max?.[i] }));
        const inTrip = t.startDate ? days.filter((x) => x.k >= t.startDate && x.k <= (t.endDate || t.startDate)) : [];
        const cur = d.current ? WEATHER(d.current.weather_code) : null;
        const row = (x) => { const [em, txt] = WEATHER(x.code); return `<div class="wx-day"><small>${fmtMD(x.k).replace(/^\d+월 /, '')}</small><span class="em">${em}</span><b>${Math.round(x.hi)}°</b><small>${Math.round(x.lo)}°${x.rain != null ? ` · ☔${x.rain}%` : ''}</small><i class="sr">${txt}</i></div>`; };
        wxEl.innerHTML = `
          ${cur ? `<div class="wx-now">${cur[0]} 지금 ${esc(g.name)} <b>${Math.round(d.current.temperature_2m)}°</b> · ${cur[1]}</div>` : ''}
          ${inTrip.length ? `<div class="wx-label">여행 기간 예보</div><div class="wx-days">${inTrip.map(row).join('')}</div>`
            : `<div class="wx-note">${t.startDate && t.startDate > todayKey() ? '여행 16일 전부터 그날그날 날씨 예보가 여기 떠요 🌤️' : ''}</div>`}`;
      } catch { wxEl.innerHTML = '<small class="muted">날씨를 불러오지 못했어요 (인터넷 확인)</small>'; }
    }
  }

  /* ───── 목록 화면 ───── */
  const tripCard = (t) => {
    const st = tripStatus(t);
    const ck = t.checklist || [];
    return `
    <button class="card trip-card" data-act="go" data-to="trip/${t.id}">
      <div class="tc-em">${esc(t.emoji || '✈️')}</div>
      <div class="tc-body">
        <div class="tc-top"><b>${esc(t.title)}</b><span class="chip ${st.cls}">${st.label}</span></div>
        <div class="tc-meta">${t.destination ? `${icon('pin', 12)} ${esc(t.destination)} · ` : ''}${dateRange(t)}${t.startDate ? ' · ' + lenText(t) : ''}</div>
        <div class="tc-count"><span>✈️ ${(t.flights || []).length}</span><span>🏨 ${(t.stays || []).length}</span><span>📍 ${(t.places || []).length}</span><span>✅ ${ck.filter((c) => c.done).length}/${ck.length}</span></div>
      </div>
    </button>`;
  };
  function viewTrips() {
    const { up, past } = sortedTrips();
    return `
    <header class="topbar"><button class="icon-btn" data-act="back" aria-label="뒤로">${icon('left')}</button><h1 style="font-size:20px">우리 여행 ✈️</h1><button class="icon-btn" data-act="trip-new" aria-label="새 여행">${icon('plus', 20)}</button></header>
    ${up.length ? up.map(tripCard).join('') : `<div class="card empty"><span class="big">🧳</span>다음 여행은 어디로 갈까요?<br>항공·숙소·가볼 곳을 한곳에 모아둬요<br><button class="btn" data-act="trip-new">${icon('plus', 18)} 여행 계획 세우기</button></div>`}
    ${past.length ? `<div class="set-title" style="margin-top:22px">다녀온 여행</div>${past.map(tripCard).join('')}` : ''}`;
  }

  /* ───── 상세 화면 ───── */
  const TABS = [['over', '한눈에'], ['plan', '일정표'], ['flight', '항공'], ['stay', '숙소'], ['place', '가볼 곳'], ['check', '준비물']];

  const flightCard = (t, f) => `
    <div class="card tcard">
      <div class="th"><span class="chip">${(FLIGHT_DIRS.find((d) => d.id === f.dir) || FLIGHT_DIRS[2]).label}</span><b>${esc([f.airline, f.flightNo].filter(Boolean).join(' ') || '항공편')}</b>
        <button class="icon-btn sm" data-act="trip-item" data-kind="flight" data-id="${t.id}" data-iid="${f.id}" aria-label="수정">${icon('edit', 15)}</button></div>
      <div class="route">
        <div><b>${esc(f.from || '출발')}</b><small>${timeOf(f.depart) || '--:--'}</small></div>
        <div class="line"><span>✈</span></div>
        <div><b>${esc(f.to || '도착')}</b><small>${timeOf(f.arrive) || '--:--'}</small></div>
      </div>
      ${f.depart ? `<div class="tmeta">📅 ${dtText(f.depart)}${f.arrive ? ' → ' + dtText(f.arrive) : ''}</div>` : ''}
      ${f.bookingRef ? `<div class="tmeta">🎫 예약번호 <b class="mono">${esc(f.bookingRef)}</b> <button class="copy" data-act="trip-copy" data-v="${esc(f.bookingRef)}">복사</button></div>` : ''}
      ${f.memo ? `<div class="tmemo">${esc(f.memo)}</div>` : ''}
      <div class="tlinks">${a(f.link, '🔗 예약 확인')}${f.flightNo ? a(`https://www.flightradar24.com/data/flights/${encodeURIComponent(f.flightNo.replace(/\s/g, '').toLowerCase())}`, '📡 실시간 운항') : ''}</div>
    </div>`;
  const stayCard = (t, s) => {
    const n = s.checkIn && s.checkOut ? diffDays(parseKey(s.checkIn), parseKey(s.checkOut)) : 0;
    return `
    <div class="card tcard">
      <div class="th"><span class="chip">🏨 숙소</span><b>${esc(s.name)}</b>
        <button class="icon-btn sm" data-act="trip-item" data-kind="stay" data-id="${t.id}" data-iid="${s.id}" aria-label="수정">${icon('edit', 15)}</button></div>
      ${s.checkIn ? `<div class="tmeta">🛏️ ${fmtMD(s.checkIn)}${s.checkInTime ? ' ' + esc(s.checkInTime) : ''} 체크인${s.checkOut ? ` → ${fmtMD(s.checkOut)}${s.checkOutTime ? ' ' + esc(s.checkOutTime) : ''} 체크아웃` : ''}${n > 0 ? ` · ${n}박` : ''}</div>` : ''}
      ${s.address ? `<div class="tmeta">${icon('pin', 13)} ${esc(s.address)}</div>` : ''}
      ${s.phone ? `<div class="tmeta">📞 <a href="tel:${esc(s.phone.replace(/[^\d+]/g, ''))}">${esc(s.phone)}</a></div>` : ''}
      ${s.bookingRef ? `<div class="tmeta">🎫 예약번호 <b class="mono">${esc(s.bookingRef)}</b> <button class="copy" data-act="trip-copy" data-v="${esc(s.bookingRef)}">복사</button></div>` : ''}
      ${s.memo ? `<div class="tmemo">${esc(s.memo)}</div>` : ''}
      <div class="tlinks">${a(s.link, '🏠 공식 홈페이지')}${a(s.bookingLink, '🧾 예약 페이지')}${mapLinks(s.address || s.name, t.region)}</div>
    </div>`;
  };
  const placeCard = (t, p) => `
    <div class="card tcard place ${p.visited ? 'visited' : ''}">
      <div class="th">
        <button class="check ${p.visited ? 'on' : ''}" data-act="trip-visited" data-id="${t.id}" data-iid="${p.id}" aria-label="다녀왔어요">${icon('check', 14)}</button>
        <b>${placeCat(p.category).emoji} ${esc(p.name)}</b>
        ${p.day ? `<span class="chip gray">${p.day}일차</span>` : ''}
        <button class="icon-btn sm" data-act="trip-item" data-kind="place" data-id="${t.id}" data-iid="${p.id}" aria-label="수정">${icon('edit', 15)}</button></div>
      ${p.address ? `<div class="tmeta">${icon('pin', 13)} ${esc(p.address)}</div>` : ''}
      ${p.memo ? `<div class="tmemo">${esc(p.memo)}</div>` : ''}
      <div class="tlinks">${a(p.link, '🔗 공식 사이트')}${a(p.mapLink, '📌 지도 링크')}${p.mapLink ? '' : mapLinks(p.address || `${t.destination || ''} ${p.name}`.trim(), t.region)}</div>
    </div>`;
  const addBtn = (t, kind, label) => `<button class="btn ghost block add-item" data-act="trip-add" data-kind="${kind}" data-id="${t.id}">${icon('plus', 18)} ${label}</button>`;
  const sortFlights = (t) => (t.flights || []).slice().sort((p, q) => (p.depart || '9999').localeCompare(q.depart || '9999'));
  const sortStays = (t) => (t.stays || []).slice().sort((p, q) => (p.checkIn || '9999').localeCompare(q.checkIn || '9999'));

  function overview(t) {
    const g = t.geo;
    const q = g ? (t.region === 'domestic' ? t.destination || g.name : `${g.name} ${g.country}`) : t.destination;
    const ck = t.checklist || [];
    const fl = sortFlights(t), stays = sortStays(t), places = t.places || [];
    const next = fl.find((f) => f.dir === 'out') || fl[0];
    return `
    ${q ? `<section class="card tmap">
      ${navigator.onLine ? `<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=${t.region === 'domestic' ? 11 : 10}&output=embed" title="여행지 지도"></iframe>` : '<div class="map-off">📴 인터넷이 연결되면 지도가 보여요</div>'}
      <div class="tlinks">${mapLinks(q, t.region)}</div>
    </section>` : ''}
    ${g ? `<section class="tinfo">
      ${t.region === 'abroad' && g.tz ? `<div class="card ti"><div class="tl">🕐 현지 시각</div><div data-ti="tz"></div></div>` : ''}
      ${t.region === 'abroad' && CURRENCY[g.cc] ? `<div class="card ti"><div class="tl">💱 환율</div><div data-ti="fx"><small>불러오는 중…</small></div></div>` : ''}
      <div class="card ti wide"><div class="tl">🌤️ 날씨</div><div data-ti="wx"><small>불러오는 중…</small></div></div>
    </section>` : t.destination ? `<div class="card tnote">📍 '${esc(t.destination)}' 위치를 못 찾아서 날씨·시차는 안 보여요. 여행 수정에서 위치를 골라주세요.</div>` : ''}
    <section class="card tsum">
      <button data-act="trip-tab" data-tab="flight"><span>✈️</span><b>${fl.length ? esc(next.flightNo || next.airline || '항공편') : '항공편 없음'}</b><small>${next?.depart ? dtText(next.depart) + ' 출발' : fl.length ? `${fl.length}건` : '추가해주세요'}</small></button>
      <button data-act="trip-tab" data-tab="stay"><span>🏨</span><b>${stays.length ? esc(stays[0].name) : '숙소 없음'}</b><small>${stays.length > 1 ? `외 ${stays.length - 1}곳` : stays[0]?.checkIn ? fmtMD(stays[0].checkIn) + ' 체크인' : stays.length ? '' : '추가해주세요'}</small></button>
      <button data-act="trip-tab" data-tab="place"><span>📍</span><b>가볼 곳 ${places.length}곳</b><small>${places.filter((p) => p.visited).length}곳 다녀옴</small></button>
      <button data-act="trip-tab" data-tab="check"><span>🧳</span><b>준비물 ${ck.filter((c) => c.done).length}/${ck.length}</b><small>${ck.length && ck.every((c) => c.done) ? '준비 끝! 🎉' : '챙길 것 확인'}</small></button>
    </section>
    ${t.memo ? `<div class="card tmemo big">${esc(t.memo)}</div>` : ''}
    ${t.endDate && t.endDate < todayKey() ? `<button class="btn block" style="margin-top:14px" data-act="trip-memory" data-id="${t.id}">${icon('camera', 18)} 이 여행 추억으로 남기기</button>` : ''}`;
  }

  function dayPlan(t) {
    if (!t.startDate) return `<div class="card empty">여행 날짜를 정하면 날짜별 일정표가 만들어져요 📅<br><button class="btn" data-act="trip-edit" data-id="${t.id}">날짜 정하기</button></div>`;
    const n = nights(t) + 1;
    const unassigned = (t.places || []).filter((p) => !p.day || p.day > n);
    let html = '';
    for (let i = 0; i < n; i++) {
      const k = toKey(addDays(parseKey(t.startDate), i));
      // 시간순 정렬 (체크인·아웃 시간이 없으면 보통 시간으로 가정)
      const items = [];
      for (const f of sortFlights(t)) if (f.depart?.startsWith(k)) items.push([timeOf(f.depart), `<div class="pi"><span class="tm">${timeOf(f.depart)}</span>✈️ ${esc(f.flightNo || f.airline || '항공편')} ${esc(f.from || '')} → ${esc(f.to || '')}</div>`]);
      for (const s of t.stays || []) {
        if (s.checkOut === k) items.push([s.checkOutTime || '11:00', `<div class="pi"><span class="tm">${esc(s.checkOutTime || '')}</span>🧳 ${esc(s.name)} 체크아웃</div>`]);
        if (s.checkIn === k) items.push([s.checkInTime || '15:00', `<div class="pi"><span class="tm">${esc(s.checkInTime || '')}</span>🏨 ${esc(s.name)} 체크인</div>`]);
      }
      for (const p of (t.places || []).filter((p) => p.day === i + 1)) items.push(['99', `<button class="pi ${p.visited ? 'done' : ''}" data-act="trip-item" data-kind="place" data-id="${t.id}" data-iid="${p.id}"><span class="tm"></span>${placeCat(p.category).emoji} ${esc(p.name)}</button>`]);
      items.sort((x, y) => x[0].localeCompare(y[0]));
      const sleep = (t.stays || []).find((s) => s.checkIn && s.checkIn <= k && (!s.checkOut || s.checkOut > k));
      html += `
      <div class="card dayc ${k === todayKey() ? 'today' : ''}">
        <div class="dh"><b>${i + 1}일차</b><small>${fmtMD(k)}</small></div>
        ${items.map((x) => x[1]).join('') || '<div class="pi empty">아직 일정이 없어요</div>'}
        ${sleep && i < n - 1 ? `<div class="sleep">🌙 ${esc(sleep.name)}에서 자요</div>` : ''}
        <button class="add-mini" data-act="trip-add" data-kind="place" data-id="${t.id}" data-day="${i + 1}">+ ${i + 1}일차에 가볼 곳</button>
      </div>`;
    }
    if (unassigned.length) html += `<div class="card dayc"><div class="dh"><b>날짜 미정</b></div>${unassigned.map((p) => `<button class="pi" data-act="trip-item" data-kind="place" data-id="${t.id}" data-iid="${p.id}"><span class="tm"></span>${placeCat(p.category).emoji} ${esc(p.name)}</button>`).join('')}</div>`;
    return html;
  }

  function checklist(t) {
    const ck = t.checklist || [];
    return `
    <form class="quick-add" data-form="trip-check" data-id="${t.id}">
      <input name="text" placeholder="챙길 것 추가하기" maxlength="60" autocomplete="off" enterkeyhint="done">
      <button type="submit" aria-label="추가">${icon('plus', 20)}</button>
    </form>
    <div class="card ck-list">
      ${ck.map((c) => `
      <div class="ck ${c.done ? 'done' : ''}">
        <button class="check ${c.done ? 'on' : ''}" data-act="trip-check" data-id="${t.id}" data-iid="${c.id}">${icon('check', 14)}</button>
        <span>${esc(c.text)}</span>
        <button class="x" data-act="trip-check-del" data-id="${t.id}" data-iid="${c.id}" aria-label="삭제">${icon('close', 14)}</button>
      </div>`).join('') || '<div class="empty" style="padding:20px">챙길 것을 적어두면 둘 다 같이 체크할 수 있어요</div>'}
    </div>`;
  }

  function viewTrip(id) {
    const t = getTrip(id);
    if (!t) return `<header class="topbar"><button class="icon-btn" data-act="back">${icon('left')}</button></header><div class="empty"><span class="big">🧳</span>여행을 찾을 수 없어요</div>`;
    if (S.tripId !== id) { S.tripId = id; S.tripTab = 'over'; }
    const tab = S.tripTab || 'over';
    const st = tripStatus(t);
    let body = '';
    if (tab === 'over') body = overview(t);
    else if (tab === 'plan') body = dayPlan(t);
    else if (tab === 'flight') body = sortFlights(t).map((f) => flightCard(t, f)).join('') + addBtn(t, 'flight', '항공편 추가');
    else if (tab === 'stay') body = sortStays(t).map((s) => stayCard(t, s)).join('') + addBtn(t, 'stay', '숙소 추가');
    else if (tab === 'place') {
      const ps = (t.places || []).slice().sort((p, q) => (p.visited - q.visited) || ((p.day || 99) - (q.day || 99)) || (p.createdAt || 0) - (q.createdAt || 0));
      body = ps.map((p) => placeCard(t, p)).join('') + addBtn(t, 'place', '가볼 곳 추가');
    } else body = checklist(t);
    return `
    <header class="topbar">
      <button class="icon-btn" data-act="back" aria-label="뒤로">${icon('left')}</button>
      <div class="top-actions">
        <button class="icon-btn" data-act="trip-edit" data-id="${t.id}" aria-label="수정">${icon('edit', 19)}</button>
        <button class="icon-btn danger" data-act="trip-del" data-id="${t.id}" aria-label="삭제">${icon('trash', 19)}</button>
      </div>
    </header>
    <section class="card trip-hero">
      <div class="em">${esc(t.emoji || '✈️')}</div>
      <h2>${esc(t.title)}</h2>
      <div class="meta">${t.destination ? `${icon('pin', 13)} ${esc(t.destination)}${t.geo?.country && t.region === 'abroad' ? ' · ' + esc(t.geo.country) : ''}` : ''}</div>
      <div class="meta">${dateRange(t)}${t.startDate ? ' · ' + lenText(t) : ''}</div>
      <span class="chip ${st.cls} big">${st.label}</span>
    </section>
    <div class="filters trip-tabs">${TABS.map(([k, l]) => `<button class="filter ${tab === k ? 'on' : ''}" data-act="trip-tab" data-tab="${k}">${l}</button>`).join('')}</div>
    <div class="trip-body">${body}</div>`;
  }
  function afterTrip(v) {
    const t = getTrip(location.hash.split('/')[2]);
    if (t && (S.tripTab || 'over') === 'over') fillInfo(v, t);
  }

  /* ───── 폼: 여행 ───── */
  function tripForm(existing) {
    const t = existing ? { ...existing } : { emoji: '✈️', region: 'abroad', title: '', destination: '', startDate: '', endDate: '', memo: '' };
    let geo = t.geo || null, results = geo ? [geo] : [], searching = null, region = t.region || 'abroad', emoji = t.emoji || '✈️';
    const html = `
    <form data-sheet-form>
      <div class="field"><div class="chips-select" data-group="region">
        <button type="button" data-v="domestic" class="${region === 'domestic' ? 'on' : ''}">🇰🇷 국내</button>
        <button type="button" data-v="abroad" class="${region === 'abroad' ? 'on' : ''}">🌏 해외</button>
      </div></div>
      <div class="field"><label>어디로 가요?</label><input class="input" name="destination" value="${esc(t.destination)}" placeholder="예) 오사카, 제주, 다낭" maxlength="40" autocomplete="off" required>
        <div class="geo-list" id="geo"></div></div>
      <div class="field"><label>여행 이름</label><input class="input" name="title" value="${esc(t.title)}" placeholder="비워두면 '여행지 + 여행'" maxlength="40"></div>
      <div class="row2 field">
        <div><label>가는 날</label><input class="input" type="date" name="startDate" value="${t.startDate || ''}"></div>
        <div><label>오는 날</label><input class="input" type="date" name="endDate" value="${t.endDate || ''}"></div>
      </div>
      <div class="field"><label>아이콘</label><div class="mood-select">${TRIP_EMOJIS.map((e) => `<button type="button" data-emoji="${e}" class="${emoji === e ? 'on' : ''}">${e}</button>`).join('')}</div></div>
      <div class="field"><label>메모</label><textarea class="textarea" name="memo" placeholder="여행 테마, 예산, 같이 정한 것들…" maxlength="2000">${esc(t.memo || '')}</textarea></div>
      <div class="sheet-foot"><button class="btn block" type="submit">${existing ? '수정 완료' : '여행 만들기 ✈️'}</button></div>
    </form>`;
    openSheet(existing ? '여행 수정' : '새 여행 계획 🧳', html, (s) => {
      const f = $('form', s.body), geoEl = $('#geo', s.body), destIn = f.elements.destination;
      let dirty = false, timer = null, lastQ = existing ? t.destination : '';
      f.addEventListener('input', () => (dirty = true));
      s.guard = () => !dirty || confirmDialog({ emoji: '✍️', title: '작성 중인 내용이 있어요', text: '닫으면 지금까지 쓴 내용이 사라져요.', ok: '닫기', cancel: '계속 쓰기' });
      const drawGeo = () => {
        if (searching) { geoEl.innerHTML = '<small class="muted">위치 찾는 중…</small>'; return; }
        if (!destIn.value.trim()) { geoEl.innerHTML = ''; return; }
        geoEl.innerHTML = results.length
          ? results.map((g, i) => `<button type="button" data-geo="${i}" class="${geo && g.lat === geo.lat && g.lon === geo.lon ? 'on' : ''}">📍 ${esc(geoLabel(g))}</button>`).join('')
          : '<small class="muted">위치를 못 찾았어요. 지도는 이름으로 검색돼요 (날씨·시차는 안 보여요)</small>';
      };
      const search = () => {
        const q = destIn.value.trim();
        lastQ = q;
        if (!q) { results = []; geo = null; drawGeo(); return Promise.resolve(); }
        const p = geoSearch(q, region).then((r) => { if (lastQ !== q) return; results = r; geo = r[0] || null; searching = null; drawGeo(); });
        searching = p; drawGeo();
        return p;
      };
      drawGeo();
      destIn.addEventListener('input', () => { clearTimeout(timer); geo = null; timer = setTimeout(search, 450); });
      s.body.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.closest('[data-group=region]')) {
          region = b.dataset.v; dirty = true;
          $$('[data-group=region] button', s.body).forEach((x) => x.classList.toggle('on', x === b));
          if (destIn.value.trim()) search();
        } else if (b.dataset.geo != null) { geo = results[Number(b.dataset.geo)]; dirty = true; drawGeo(); }
        else if (b.dataset.emoji) { emoji = b.dataset.emoji; dirty = true; $$('[data-emoji]', s.body).forEach((x) => x.classList.toggle('on', x === b)); haptic(); }
      });
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = $('[type=submit]', f); btn.disabled = true;
        clearTimeout(timer);
        const dest = destIn.value.trim();
        if (dest && dest !== lastQ) await search(); else if (searching) await searching;
        const fd = new FormData(f);
        let start = fd.get('startDate'), end = fd.get('endDate');
        if (start && end && end < start) [start, end] = [end, start];
        if (start && !end) end = start;
        const isNew = !existing;
        const cur = existing ? getTrip(existing.id) || existing : { id: uid(), flights: [], stays: [], places: [], checklist: (region === 'abroad' ? CHECK_ABROAD : CHECK_DOMESTIC).map((text) => ({ id: uid(), text, done: false })) };
        Object.assign(cur, { region, emoji, destination: dest, title: fd.get('title').trim() || `${dest} 여행`, startDate: start || '', endDate: end || '', memo: fd.get('memo').trim(), geo: geo || null });
        await saveRec('trips', cur);
        await s.close();
        if (isNew) { toast('여행 계획을 만들었어요 🧳'); floatHearts(innerWidth / 2, innerHeight * 0.5); go('trip/' + cur.id); }
        else { toast('수정했어요 ✨'); rerender(); }
      });
    });
  }

  /* ───── 폼: 항공·숙소·가볼 곳 ───── */
  const FIELDS = {
    flight: { list: 'flights', title: ['항공편 추가 ✈️', '항공편 수정'], fields: [
      { k: 'dir', type: 'chips', opts: FLIGHT_DIRS.map((d) => [d.id, d.label]) },
      { k: 'airline', label: '항공사', ph: '예) 대한항공', half: 1 }, { k: 'flightNo', label: '편명', ph: '예) KE723', half: 1, upper: 1 },
      { k: 'from', label: '출발 공항', ph: '예) 인천 ICN', half: 1 }, { k: 'to', label: '도착 공항', ph: '예) 간사이 KIX', half: 1 },
      { k: 'depart', label: '출발 일시', type: 'datetime-local', half: 1 }, { k: 'arrive', label: '도착 일시', type: 'datetime-local', half: 1 },
      { k: 'bookingRef', label: '예약번호 (PNR)', ph: '예) ABC123', upper: 1 },
      { k: 'link', label: '예약 확인 링크', type: 'url', ph: '항공사·여행사 예약 페이지 주소' },
      { k: 'memo', label: '메모', type: 'textarea', ph: '수하물, 좌석, 터미널…' },
    ] },
    stay: { list: 'stays', title: ['숙소 추가 🏨', '숙소 수정'], fields: [
      { k: 'name', label: '숙소 이름', ph: '예) 호텔 그레이스리 난바', req: 1 },
      { k: 'checkIn', label: '체크인', type: 'date', half: 1 }, { k: 'checkOut', label: '체크아웃', type: 'date', half: 1 },
      { k: 'checkInTime', label: '체크인 시간', type: 'time', half: 1 }, { k: 'checkOutTime', label: '체크아웃 시간', type: 'time', half: 1 },
      { k: 'address', label: '주소', ph: '지도 검색에 쓰여요' },
      { k: 'phone', label: '전화번호', type: 'tel', ph: '선택' },
      { k: 'link', label: '공식 홈페이지', type: 'url', ph: 'https://' },
      { k: 'bookingLink', label: '예약 페이지', type: 'url', ph: '아고다·야놀자 등 예약 내역 주소' },
      { k: 'bookingRef', label: '예약번호', ph: '선택' },
      { k: 'memo', label: '메모', type: 'textarea', ph: '조식, 주차, 체크인 방법…' },
    ] },
    place: { list: 'places', title: ['가볼 곳 추가 📍', '가볼 곳 수정'], fields: [
      { k: 'name', label: '어디?', ph: '예) 유니버설 스튜디오 재팬', req: 1 },
      { k: 'category', type: 'chips', opts: PLACE_CATS.map((c) => [c.id, `${c.emoji} ${c.label}`]) },
      { k: 'day', label: '며칠째에 갈까요?', type: 'day' },
      { k: 'link', label: '공식 사이트', type: 'url', ph: 'https://' },
      { k: 'address', label: '주소', ph: '선택 (지도 검색에 쓰여요)' },
      { k: 'mapLink', label: '지도 링크', type: 'url', ph: '네이버·구글 지도에서 공유한 주소 (선택)' },
      { k: 'memo', label: '메모', type: 'textarea', ph: '영업시간, 예약 필요, 꼭 먹을 메뉴…' },
    ] },
  };

  function itemForm(tripId, kind, iid, prefill = {}) {
    const trip = getTrip(tripId); if (!trip) return;
    const cfg = FIELDS[kind];
    const existing = iid ? (trip[cfg.list] || []).find((x) => x.id === iid) : null;
    const defaults = kind === 'flight' ? { dir: (trip.flights || []).some((f) => f.dir === 'out') ? 'back' : 'out' }
      : kind === 'stay' ? { checkIn: trip.startDate || '', checkOut: trip.endDate || '' } : { category: 'sight' };
    const it = existing ? { ...existing } : { ...defaults, ...prefill };
    const days = trip.startDate ? nights(trip) + 1 : 0;
    const field = (d) => {
      const v = it[d.k] ?? '';
      if (d.type === 'chips') return `<div class="field"><div class="chips-select" data-chips="${d.k}">${d.opts.map(([id, l]) => `<button type="button" data-v="${id}" class="${v === id ? 'on' : ''}">${l}</button>`).join('')}</div></div>`;
      if (d.type === 'day') return `<div class="field"><label>${d.label}</label><select class="input" name="day"><option value="">아직 몰라요</option>${Array.from({ length: Math.max(days, Number(v) || 0) }, (_, i) => `<option value="${i + 1}" ${Number(v) === i + 1 ? 'selected' : ''}>${i + 1}일차${trip.startDate ? ' · ' + fmtMD(toKey(addDays(parseKey(trip.startDate), i))) : ''}</option>`).join('')}</select></div>`;
      if (d.type === 'textarea') return `<div class="field"><label>${d.label}</label><textarea class="textarea" name="${d.k}" placeholder="${esc(d.ph || '')}" maxlength="2000">${esc(v)}</textarea></div>`;
      const typ = d.type === 'url' ? 'url" inputmode="url' : d.type || 'text';
      return `<div class="${d.half ? '' : 'field'}"><label>${d.label}</label><input class="input" type="${typ}" name="${d.k}" value="${esc(v)}" placeholder="${esc(d.ph || '')}" maxlength="${d.type === 'url' ? 500 : 80}" ${d.req ? 'required' : ''} autocomplete="off" ${d.upper ? 'autocapitalize="characters"' : ''}></div>`;
    };
    let body = '';
    const fs = cfg.fields;
    for (let i = 0; i < fs.length; i++) {
      if (fs[i].half && fs[i + 1]?.half) { body += `<div class="row2 field">${field(fs[i])}${field(fs[i + 1])}</div>`; i++; }
      else body += field(fs[i]);
    }
    const html = `<form data-sheet-form novalidate>${body}
      <div class="sheet-foot">${existing ? `<button type="button" class="btn danger" data-del aria-label="삭제">${icon('trash', 20)}</button>` : ''}<button class="btn block" type="submit">${existing ? '수정 완료' : '저장하기'}</button></div></form>`;
    openSheet(cfg.title[existing ? 1 : 0], html, (s) => {
      const f = $('form', s.body);
      let dirty = false;
      const chips = {};
      for (const d of fs) if (d.type === 'chips') chips[d.k] = it[d.k] || d.opts[0][0];
      f.addEventListener('input', () => (dirty = true));
      s.guard = () => !dirty || confirmDialog({ emoji: '✍️', title: '작성 중인 내용이 있어요', text: '닫으면 지금까지 쓴 내용이 사라져요.', ok: '닫기', cancel: '계속 쓰기' });
      s.body.addEventListener('click', async (e) => {
        const b = e.target.closest('button'); if (!b) return;
        const grp = b.closest('[data-chips]');
        if (grp) { chips[grp.dataset.chips] = b.dataset.v; dirty = true; $$('button', grp).forEach((x) => x.classList.toggle('on', x === b)); }
        else if (b.hasAttribute('data-del')) {
          if (!(await confirmDialog({ title: '삭제할까요?', ok: '삭제', danger: true }))) return;
          const tr = getTrip(tripId); if (!tr) return s.close();
          tr[cfg.list] = (tr[cfg.list] || []).filter((x) => x.id !== iid);
          await saveRec('trips', tr);
          await s.close(); toast('삭제했어요'); rerender();
        }
      });
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(f);
        const out = { ...(existing || {}), id: existing?.id || uid(), ...chips };
        for (const d of fs) {
          if (d.type === 'chips') continue;
          let v = (fd.get(d.k) || '').toString().trim();
          if (d.type === 'url' && v) { const u = normUrl(v); if (!u) { toast('링크 주소를 확인해주세요 🔗'); f.elements[d.k].focus(); return; } v = u; }
          if (d.upper) v = v.toUpperCase();
          if (d.type === 'day') v = v ? Number(v) : 0;
          out[d.k] = v;
        }
        for (const d of fs) if (d.req && !out[d.k]) { toast(`${d.label.replace(/\?$/, '')}을(를) 적어주세요`); f.elements[d.k].focus(); return; }
        if (kind === 'stay' && out.checkIn && out.checkOut && out.checkOut < out.checkIn) [out.checkIn, out.checkOut] = [out.checkOut, out.checkIn];
        if (!existing) out.createdAt = Date.now();
        const tr = getTrip(tripId); if (!tr) return s.close();
        const list = tr[cfg.list] || (tr[cfg.list] = []);
        const i = list.findIndex((x) => x.id === out.id);
        if (i >= 0) list[i] = out; else list.push(out);
        await saveRec('trips', tr);
        await s.close();
        toast(existing ? '수정했어요 ✨' : '저장했어요 ✨');
        rerender();
      });
    });
  }

  /* ───── 홈·캘린더·메뉴 연결 ───── */
  function homeCard() {
    const t = todayKey();
    const next = live('trips').filter((x) => x.startDate && (x.endDate || x.startDate) >= t).sort((p, q) => p.startDate.localeCompare(q.startDate))[0];
    if (!next) return `<button class="card trip-home empty-ish" data-act="trip-new"><span class="em">🧳</span><div class="info"><b>여행 계획 세우기</b><small>항공·숙소·가볼 곳을 한곳에</small></div>${icon('plus', 20)}</button>`;
    const st = tripStatus(next);
    const ck = next.checklist || [];
    return `
    <button class="card trip-home" data-act="go" data-to="trip/${next.id}">
      <span class="em">${esc(next.emoji || '✈️')}</span>
      <div class="info"><small>다가오는 여행</small><b>${esc(next.title)}</b><small>${dateRange(next)} · ✈️${(next.flights || []).length} 🏨${(next.stays || []).length} 📍${(next.places || []).length} · 준비물 ${ck.filter((c) => c.done).length}/${ck.length}</small></div>
      <span class="dd">${st.label}</span>
    </button>`;
  }
  function calEntries(add) {
    for (const t of live('trips')) {
      if (!t.startDate) continue;
      const n = nights(t);
      for (let i = 0; i <= n; i++) add(toKey(addDays(parseKey(t.startDate), i)), 'trip', { trip: t, day: i + 1, total: n + 1 });
    }
  }
  const calRow = (x) => `<button class="row-item" style="width:100%;text-align:left" data-act="go" data-to="trip/${x.trip.id}"><div class="em trip">${esc(x.trip.emoji || '✈️')}</div><div class="tx"><b>${esc(x.trip.title)}</b><small>✈️ 여행 ${x.total > 1 ? `${x.day}일차 / ${x.total}일` : '당일'}${x.trip.destination ? ' · ' + esc(x.trip.destination) : ''}</small></div>${icon('right', 18)}</button>`;

  async function onSubmit(f) {
    if (f.dataset.form !== 'trip-check') return false;
    const text = f.elements.text.value.trim();
    if (!text) return true;
    await mutate(f.dataset.id, (t) => { (t.checklist ||= []).push({ id: uid(), text, done: false }); });
    haptic();
    setTimeout(() => $('[data-form=trip-check] input')?.focus(), 50);
    return true;
  }

  const actions = {
    'trip-new': () => tripForm(null),
    'trip-edit': (el) => { const t = getTrip(el.dataset.id); if (t) tripForm(t); },
    'trip-del': async (el) => {
      const t = getTrip(el.dataset.id);
      if (t && (await confirmDialog({ emoji: '🧳', title: '이 여행 계획을 지울까요?', text: '항공·숙소·가볼 곳 정보가 모두 사라지고 되돌릴 수 없어요.', ok: '삭제', danger: true }))) {
        await removeRec('trips', t); toast('여행 계획을 삭제했어요'); location.replace('#/trips');
      }
    },
    'trip-tab': (el) => { S.tripTab = el.dataset.tab; rerender(); window.scrollTo({ top: 0 }); },
    'trip-add': (el) => itemForm(el.dataset.id, el.dataset.kind, null, el.dataset.day ? { day: Number(el.dataset.day) } : {}),
    'trip-item': (el) => itemForm(el.dataset.id, el.dataset.kind, el.dataset.iid),
    'trip-copy': async (el) => { try { await navigator.clipboard.writeText(el.dataset.v); toast('복사했어요 📋'); } catch { toast(el.dataset.v); } },
    'trip-check': (el) => { haptic(); mutate(el.dataset.id, (t) => { const c = (t.checklist || []).find((x) => x.id === el.dataset.iid); if (c) c.done = !c.done; }); },
    'trip-check-del': (el) => mutate(el.dataset.id, (t) => { t.checklist = (t.checklist || []).filter((x) => x.id !== el.dataset.iid); }),
    'trip-visited': (el) => { haptic(); mutate(el.dataset.id, (t) => { const p = (t.places || []).find((x) => x.id === el.dataset.iid); if (p) p.visited = !p.visited; }); },
    'trip-memory': (el) => { const t = getTrip(el.dataset.id); if (t) memoryForm(null, { type: 'trip', title: t.title, date: t.startDate || todayKey(), endDate: t.endDate || '', place: t.destination || '' }); },
  };

  return { viewTrips, viewTrip, afterTrip, tripForm, homeCard, calEntries, calRow, onSubmit, actions };
}
