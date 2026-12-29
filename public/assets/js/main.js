// 모든 페이지 공통: 메뉴 · 바닥글 · data/*.json 채우기 · 예배 시간표 · 블로그 글 · 이번 주 안내

const NAV = [
  { href: "/", label: "홈", page: "home" },
  { href: "/about", label: "소개", page: "about" },
  { href: "/worship", label: "예배", page: "worship" },
  { href: "/grow", label: "신앙훈련", page: "grow" },
  { href: "/community", label: "공동체", page: "community" },
  { href: "/jin", label: "진 소개", page: "jin" },
  { href: "/events", label: "특별사역", page: "events" },
  { href: "/news", label: "이번 주 안내", page: "news" },
  { href: "/welcome/", label: "새가족 등록", page: "register", cls: "nav-cta" },
];

const currentPage = document.body.dataset.page;

const esc = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

async function loadJson(name) {
  const res = await fetch(`/data/${name}.json`, { cache: "no-cache" });
  if (!res.ok) throw new Error(`${name}.json 불러오기 실패`);
  return res.json();
}

// 이번 주 안내: 서버(KV)에 저장된 게 있으면 그것, 없거나 서버 코드가 없는 로컬 환경이면 data/news.json
async function loadNews() {
  try {
    const res = await fetch("/api/news", { cache: "no-store" });
    if (res.ok && (res.headers.get("content-type") || "").includes("json")) return await res.json();
  } catch { /* 아래 기본값 */ }
  return loadJson("news");
}

function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast"; el.setAttribute("role", "status"); el.textContent = msg;
  document.body.append(el);
  setTimeout(() => el.remove(), 2200);
}

function renderHeader(site) {
  const header = document.getElementById("site-header");
  if (!header) return;
  const mainEl = document.querySelector("main");
  if (mainEl && !mainEl.id) mainEl.id = "main";
  if (!document.querySelector(".skip-link")) {
    const skip = document.createElement("a");
    skip.className = "skip-link"; skip.href = "#main"; skip.textContent = "본문으로 건너뛰기";
    document.body.prepend(skip);
  }
  const links = NAV.map((n) => {
    const cur = n.page === currentPage ? ' aria-current="page"' : "";
    return `<li${n.cls ? ` class="${n.cls}"` : ""}><a href="${n.href}"${cur}>${n.label}</a></li>`;
  }).join("");
  header.className = "site-header";
  header.innerHTML = `
    <div class="container">
      <a class="logo" href="/"><img class="logo-ico" src="/favicon.svg" alt="" width="36" height="36"><span class="logo-text"><small>${esc(site.church)} 청년부</small><strong>${esc(site.name)}</strong></span></a>
      <a class="admin-link" href="/admin"${currentPage === "admin" ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>담당자</a>
      <button class="menu-toggle" aria-expanded="false" aria-controls="site-nav">메뉴</button>
      <ul class="nav" id="site-nav">${links}</ul>
    </div>`;
  const toggle = header.querySelector(".menu-toggle");
  const nav = header.querySelector(".nav");
  toggle.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "닫기" : "메뉴";
  });
  header.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { toggle.click(); toggle.focus(); }
  });
}

// 푸터 아이콘 (색은 style.css 의 .ft-… 에서)
const SOCIAL_ICONS = {
  youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.4" y="5.2" width="19.2" height="13.6" rx="4.2" fill="currentColor"/><path d="M10 9.1v5.8l5.1-2.9z" fill="#fff"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.1" cy="6.9" r="1.25" fill="currentColor"/></svg>',
  instagram2: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 17.2s-4.6-2.9-4.6-6.1c0-1.6 1.2-2.7 2.5-2.7.9 0 1.7.5 2.1 1.2.4-.7 1.2-1.2 2.1-1.2 1.3 0 2.5 1.1 2.5 2.7 0 3.2-4.6 6.1-4.6 6.1z" fill="currentColor"/></svg>',
  blog: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.5" fill="currentColor"/><path d="M8.6 7.4v9.2h3.1c2.2 0 3.6-1 3.6-2.7 0-1.1-.7-1.9-1.7-2.2.8-.4 1.3-1.1 1.3-2 0-1.5-1.2-2.3-3-2.3zm2 1.7h.9c.8 0 1.2.3 1.2.9s-.4 1-1.2 1h-.9zm0 3.4h1.1c.9 0 1.4.4 1.4 1.1s-.5 1.1-1.4 1.1h-1.1z" fill="#fff" fill-rule="evenodd"/></svg>',
  mission: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>',
};

function renderFooter(site) {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  const icons = (site.social || []).map((l) => `
      <a class="ft-ico ft-${esc(l.key)}" href="${esc(l.href)}" target="_blank" rel="noopener" aria-label="${esc(l.label || l.name)} (새 창)" title="${esc(l.label || l.name)}">
        <span class="ft-disc">${SOCIAL_ICONS[l.key] || ""}</span><span class="ft-cap">${esc(l.name)}</span>
      </a>`).join("");
  const church = site.churchLink
    ? `<a class="ft-ico ft-church" href="${esc(site.churchLink.href)}" target="_blank" rel="noopener" aria-label="${esc(site.churchLink.name)} (새 창)" title="${esc(site.churchLink.name)}"><span class="ft-disc"><img src="/images/church-logo.png" alt="" width="30" height="20"></span><span class="ft-cap">교회</span></a>`
    : "";
  const maps = (site.mapLinks || []).map((m) => `<a href="${esc(m.href)}" target="_blank" rel="noopener">${esc(m.name)}</a>`).join("");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="container ft">
      <div class="ft-main">
        <div class="ft-brand"><img class="ft-mark" src="/favicon.svg" alt="" width="34" height="34"><div><strong>${esc(site.name)}</strong><small>${esc(site.church)} 청년부 · ${esc(site.denomination)}</small></div></div>
        <div class="ft-icons">${icons}${church}</div>
      </div>
      <dl class="ft-info">
        <dt>주소</dt><dd>${esc(site.address)}<span class="ft-maps">${maps}</span></dd>
        <dt>전화</dt><dd><a href="tel:${esc(site.phone)}">${esc(site.phone)}</a></dd>
        <dt>예배</dt><dd>${esc(site.worship?.[0]?.when)} · ${esc(site.place)}</dd>
      </dl>
      <div class="ft-bottom"><span>© ${esc(site.church)} 청년부 ${esc(site.name)}</span><a href="/admin">담당자 공간</a></div>
    </div>`;
}

// data-site="키.하위키" → 글자 채우기
function bindSite(site) {
  document.querySelectorAll("[data-site]").forEach((el) => {
    const v = el.dataset.site.split(".").reduce((o, k) => (o ? o[k] : undefined), site);
    if (v != null) el.textContent = v;
  });
  document.querySelectorAll("[data-site-href]").forEach((el) => {
    const v = el.dataset.siteHref.split(".").reduce((o, k) => (o ? o[k] : undefined), site);
    if (v) el.href = v;
  });
}

/* ---------- 예배 시간표 ---------- */
function renderTimes(site) {
  document.querySelectorAll("[data-times]").forEach((el) => {
    const full = el.dataset.times === "full";
    el.innerHTML = site.worship.map((w, i) => `
      <div class="time-item${i === 0 ? " is-main" : ""}">
        <h3>${esc(w.name)}</h3>
        <div class="when">${esc(w.when)}</div>
        <div class="where">${esc(w.where)}</div>
        ${full ? `<p>${esc(w.desc)}</p>` : w.note ? `<div class="where">${esc(w.note)}</div>` : ""}
      </div>`).join("");
  });
}

/* ---------- 이번 주 안내 ---------- */
// 간사님 공간에서 새로 저장해도 링크가 남도록, 제목에 '필리핀'이 있으면 선교 홈페이지로 연결
const MISSION_URL = "https://2027-php-kwchurch.pages.dev/";
const newsTitle = (title) => /필리핀/.test(title)
  ? `<a href="${MISSION_URL}" target="_blank" rel="noopener">${esc(title)} <span class="row-go">홈페이지 ↗</span></a>`
  : esc(title);
const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // 한국 날짜
// "12월 24일 …" 에서 날짜를 읽어 지난 일정인지 판단. 날짜를 못 읽으면 그대로 보여 줌.
function isPast(when, updated) {
  const m = /(\d{1,2})월\s*(\d{1,2})일/.exec(when || "");
  const [year, month] = String(updated || "").split("-").map(Number);
  if (!m || !year) return false;
  const y = Number(m[1]) < month - 6 ? year + 1 : year; // 12월에 올린 1월 일정
  return `${y}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}` < today();
}
function renderNews(news) {
  document.querySelectorAll("[data-news]").forEach((el) => {
    const limit = Number(el.dataset.news) || 99;
    const items = (news.items || []).filter((it) => !isPast(it.when, news.updated)).slice(0, limit);
    el.innerHTML = items.length
      ? items.map((it) => `
        <li>
          <span class="row-title">${newsTitle(it.title)}</span>
          <span class="row-when">${esc(it.when)}</span>
          ${it.where ? `<span class="row-meta">${esc(it.where)}</span>` : ""}
          ${it.note ? `<span class="row-note">${esc(it.note)}</span>` : ""}
        </li>`).join("")
      : '<li class="rows-empty">새 일정을 준비하고 있어요. <a href="https://www.kwchurch.co.kr/main/sub.html?pageCode=24" target="_blank" rel="noopener">청년부 주보 보기</a></li>';
  });
  document.querySelectorAll("[data-campaign]").forEach((el) => {
    if (!news.campaign || (news.campaign.until && news.campaign.until < today())) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `<div><strong>${esc(news.campaign.title)}</strong><p>${esc(news.campaign.desc)}</p></div>`;
  });
  document.querySelectorAll("[data-news-updated]").forEach((el) => { el.textContent = news.updated ? `${news.updated} 기준` : ""; });
}

/* ---------- 블로그 글 ---------- */
// 네이버 사진은 다른 사이트 주소가 함께 가면 막히므로 referrerpolicy="no-referrer" 로 불러옴
// 휴대폰 · 태블릿의 작은 사진에는 작은 파일(s2, 185px)을 씀 (원본의 1/8 용량)
const THUMB_SIZES = "(max-width: 600px) 56px, (max-width: 1024px) 84px, (max-width: 1366px) and (pointer: coarse) 84px, 340px";
function postCard(p) {
  const set = /\?type=w2$/.test(p.thumb || "") ? ` srcset="${esc(p.thumb.replace(/w2$/, "s2"))} 185w, ${esc(p.thumb)} 743w" sizes="${THUMB_SIZES}"` : "";
  const img = p.thumb
    ? `<img class="post-img" loading="lazy" referrerpolicy="no-referrer"${set} src="${esc(p.thumb)}" alt="">`
    : '<div class="post-img" aria-hidden="true"></div>';
  return `<a class="post" href="${esc(p.link)}" target="_blank" rel="noopener" title="${esc(p.fullTitle)}">
    ${img}
    <div class="post-body">
      <span class="post-cat">${esc(p.category)}</span>
      <span class="post-title">${esc(p.title)}</span>
      <span class="post-date">${esc(p.date.replace(/-/g, "."))}</span>
    </div>
  </a>`;
}

function renderPosts(blog) {
  document.querySelectorAll("[data-posts]").forEach((el) => {
    const cats = (el.dataset.posts || "").split(",").map((s) => s.trim()).filter(Boolean);
    const limit = Number(el.dataset.limit) || 6;
    const list = blog.posts.filter((p) => !cats.length || cats.includes(p.category)).slice(0, limit);
    el.innerHTML = list.length ? list.map(postCard).join("") : '<p class="empty">아직 글이 없어요.</p>';
  });

  // 카테고리 고르기 칩 (data-post-filter 가 있는 곳)
  document.querySelectorAll("[data-post-filter]").forEach((wrap) => {
    const target = document.getElementById(wrap.dataset.postFilter);
    const counts = {};
    blog.posts.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
    const cats = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    wrap.innerHTML = ['전체', ...cats].map((c, i) => `<button class="chip" type="button" aria-pressed="${i === 0}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
    wrap.addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      wrap.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      target.dataset.posts = b.dataset.cat === "전체" ? "" : b.dataset.cat;
      renderPosts(blog);
    });
  });
}

/* ---------- 모임 · 양육 ---------- */
function renderMinistries(min) {
  document.querySelectorAll("[data-steps]").forEach((el) => {
    el.innerHTML = min.grow.map((g) => `
      <li id="${esc(g.key)}"><h3>${esc(g.name)}</h3><div class="when">${esc(g.when)}</div><p>${esc(g.desc)}</p></li>`).join("");
  });
  document.querySelectorAll("[data-events]").forEach((el) => {
    el.innerHTML = (min.events || []).map((v) => `
      <article class="event" id="${esc(v.key)}"><img src="/images/${esc(v.image)}.webp" alt="${esc(v.alt)}" width="1280" height="960" loading="lazy">
        <div><h3>${esc(v.name)}</h3><div class="when">${esc(v.when)}</div><p>${esc(v.desc)}</p>${v.dates ? `<ul>${v.dates.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}</div></article>`).join("");
  });
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.innerHTML = (min.year || []).map((y) => `
      <li><h3>${esc(y.month)}</h3><ul>${y.items.map((i) => `<li><span>${esc(i.title)}</span><b>${esc(i.when)}</b></li>`).join("")}</ul></li>`).join("");
  });
  document.querySelectorAll("[data-groups]").forEach((el) => {
    el.innerHTML = (min[el.dataset.groups || "community"] || []).map((g) => `
      <div class="group" id="${esc(g.key)}"><h3>${esc(g.name)}</h3><div class="when">${esc(g.when)}</div><p>${esc(g.desc)}</p></div>`).join("");
  });
}

/* ---------- 헌금 계좌 복사 ---------- */
function bindCopy() {
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    const text = b.dataset.copy || document.querySelector(b.dataset.copyFrom)?.textContent || "";
    try { await navigator.clipboard.writeText(text.trim()); toast("계좌번호를 복사했어요"); }
    catch { toast(text.trim()); }
  });
}

(async function init() {
  bindCopy();
  try {
    const site = await loadJson("site");
    renderHeader(site);
    renderFooter(site);
    bindSite(site);
    renderTimes(site);
    document.querySelectorAll("[data-order]").forEach((el) => { el.innerHTML = (site.order || []).map((o) => `<li>${esc(o)}</li>`).join(""); });
  } catch (e) { console.error(e); }

  const jobs = [];
  if (document.querySelector("[data-news],[data-campaign]")) jobs.push(loadNews().then(renderNews));
  if (document.querySelector("[data-posts]")) jobs.push(loadJson("blog").then(renderPosts));
  if (document.querySelector("[data-steps],[data-groups],[data-events],[data-year]")) jobs.push(loadJson("ministries").then(renderMinistries));
  (await Promise.allSettled(jobs)).forEach((r) => r.status === "rejected" && console.error(r.reason));
})();
