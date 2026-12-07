// 모든 페이지 공통: 메뉴 · 바닥글 · data/*.json 채우기 · 예배 카운트다운 · 블로그 글 · 이번 주 안내

const NAV = [
  { href: "/", label: "홈", page: "home" },
  { href: "/about", label: "소개", page: "about" },
  { href: "/worship", label: "예배", page: "worship" },
  { href: "/grow", label: "양육", page: "grow" },
  { href: "/community", label: "공동체", page: "community" },
  { href: "/news", label: "이번 주 안내", page: "news" },
  { href: "/welcome/register", label: "새가족 등록", page: "register", cls: "nav-cta" },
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
}

function renderFooter(site) {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  const social = (site.social || []).map((s) => `<li><a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join("");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="container">
      <div><strong>${esc(site.fullName)}</strong><br>${esc(site.tagline)}</div>
      <ul class="footer-links">${social}<li><a href="${esc(site.churchLink.href)}" target="_blank" rel="noopener">${esc(site.churchLink.name)}</a></li></ul>
      <div>주소: ${esc(site.address)}</div>
      <div><a href="/admin">간사님 공간</a></div>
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

/* ---------- 다음 엔션워십까지 (한국 시간 기준) ---------- */
function kstNow() {
  const d = new Date();
  return new Date(d.getTime() + (d.getTimezoneOffset() + 540) * 60000);
}

function startCountdown(site) {
  const box = document.querySelector("[data-countdown]");
  if (!box) return;
  const { weekday, time, durationMin } = site.mainWorship;
  const [hh, mm] = time.split(":").map(Number);
  const main = box.querySelector(".cd-main");
  const sub = box.querySelector("[data-countdown-sub]");
  const link = box.querySelector("[data-live-btn]");

  const tick = () => {
    const now = kstNow();
    const start = new Date(now);
    start.setHours(hh, mm, 0, 0);
    start.setDate(start.getDate() + ((weekday - now.getDay() + 7) % 7));
    const end = new Date(start.getTime() + durationMin * 60000);
    if (now >= start && now < end) {
      box.classList.add("is-live");
      main.innerHTML = '<span class="live-dot" aria-hidden="true"></span>지금 예배 중이에요';
      sub.textContent = "·";
      link.textContent = "유튜브 생중계 보기";
      return;
    }
    if (now >= end) start.setDate(start.getDate() + 7);
    box.classList.remove("is-live");
    const mins = Math.max(0, Math.round((start - now) / 60000));
    const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
    main.textContent = d > 0 ? `다음 예배까지 ${d}일 ${h}시간` : h > 0 ? `다음 예배까지 ${h}시간 ${m}분` : `${m}분 뒤 예배가 시작돼요`;
    sub.textContent = `· ${start.getMonth() + 1}월 ${start.getDate()}일 (주일) 오후 4시 ·`;
    link.textContent = "유튜브";
  };
  tick();
  setInterval(tick, 30000);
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
        ${full ? `<p>${esc(w.desc)}</p>` : ""}
      </div>`).join("");
  });
}

/* ---------- 이번 주 안내 ---------- */
function renderNews(news) {
  document.querySelectorAll("[data-news]").forEach((el) => {
    const limit = Number(el.dataset.news) || 99;
    const items = (news.items || []).slice(0, limit);
    el.innerHTML = items.length
      ? items.map((it) => `
        <li>
          <span class="row-title">${esc(it.title)}</span>
          <span class="row-when">${esc(it.when)}</span>
          ${it.where ? `<span class="row-meta">${esc(it.where)}</span>` : ""}
          ${it.note ? `<span class="row-note">${esc(it.note)}</span>` : ""}
        </li>`).join("")
      : '<li><span class="row-meta">이번 주 안내가 아직 없어요.</span></li>';
  });
  document.querySelectorAll("[data-campaign]").forEach((el) => {
    if (!news.campaign) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `<div><strong>${esc(news.campaign.title)}</strong><p>${esc(news.campaign.desc)}</p></div>`;
  });
  document.querySelectorAll("[data-news-updated]").forEach((el) => { el.textContent = news.updated ? `${news.updated} 기준` : ""; });
}

/* ---------- 블로그 글 ---------- */
// 네이버 사진은 다른 사이트 주소가 함께 가면 막히므로 referrerpolicy="no-referrer" 로 불러옴
function postCard(p) {
  const img = p.thumb
    ? `<img class="post-img" src="${esc(p.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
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
  document.querySelectorAll("[data-groups]").forEach((el) => {
    el.innerHTML = min.community.map((g) => `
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
    startCountdown(site);
    renderTimes(site);
  } catch (e) { console.error(e); }

  const jobs = [];
  if (document.querySelector("[data-news],[data-campaign]")) jobs.push(loadNews().then(renderNews));
  if (document.querySelector("[data-posts]")) jobs.push(loadJson("blog").then(renderPosts));
  if (document.querySelector("[data-steps],[data-groups]")) jobs.push(loadJson("ministries").then(renderMinistries));
  (await Promise.allSettled(jobs)).forEach((r) => r.status === "rejected" && console.error(r.reason));
})();
