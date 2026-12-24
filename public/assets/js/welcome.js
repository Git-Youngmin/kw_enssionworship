// 태블릿 소개 화면: 좌우로 넘기는 슬라이드. 2분 동안 손대지 않으면 첫 장으로 돌아감.
(function () {
  const track = document.getElementById("slides");
  const slides = [...track.children];
  const prev = document.getElementById("prev");
  const next = document.getElementById("next");
  const dots = document.getElementById("dots");
  let index = 0;
  let idleTimer;

  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  dots.innerHTML = slides.map((s, i) => `<button type="button" aria-label="${i + 1}번째: ${esc(s.getAttribute("aria-label"))}"></button>`).join("");

  function go(i) {
    index = Math.max(0, Math.min(slides.length - 1, i));
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((s, j) => { s.inert = j !== index; });  // 안 보이는 장의 링크는 초점도 못 가게
    [...dots.children].forEach((d, j) => d.setAttribute("aria-current", String(j === index)));
    prev.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  }

  function resetIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => go(0), 120000);
  }

  prev.addEventListener("click", () => go(index - 1));
  next.addEventListener("click", () => go(index + 1));
  dots.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) go([...dots.children].indexOf(b));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  });

  // 손가락으로 밀어서 넘기기
  let startX = null;
  track.addEventListener("pointerdown", (e) => { startX = e.clientX; });
  track.addEventListener("pointerup", (e) => {
    if (startX == null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
    startX = null;
  });
  ["pointerdown", "keydown"].forEach((t) => document.addEventListener(t, resetIdle));

  go(0);
  resetIdle();

  // 내용 채우기: 말씀 · 예배 시간 · 블로그 사진
  fetch("/data/site.json").then((r) => r.json()).then((site) => {
    document.querySelectorAll("[data-site]").forEach((el) => { el.textContent = site[el.dataset.site] ?? ""; });
    document.getElementById("k-worship").innerHTML = site.worship
      .map((w) => `<li><span class="t">${esc(w.name)}</span><span class="w">${esc(w.when)}</span></li>`).join("");
  });

  // 모임마다 블로그 글 중 가장 최근 사진 하나
  const PHOTO_SLOTS = [
    ["진모임 · 소풍", ["후반기소풍", "전반기소풍"]],
    ["토요또래모임", ["또래모임"]],
    ["아주대 캠퍼스", ["아주대팀", "미션"]],
    ["수련회", ["수련회"]],
    ["말씀학교", ["교육"]],
    ["신혼목장", ["신혼목장"]],
  ];
  fetch("/data/blog.json").then((r) => r.json()).then((blog) => {
    const used = new Set();
    document.getElementById("k-photos").innerHTML = PHOTO_SLOTS.map(([label, cats]) => {
      const p = blog.posts.find((x) => cats.includes(x.category) && x.thumb && !used.has(x.link));
      if (p) used.add(p.link);
      const img = p ? `<img src="${esc(p.thumb)}" alt="" referrerpolicy="no-referrer" draggable="false">` : "";
      return `<figure>${img}<figcaption>${esc(label)}</figcaption></figure>`;
    }).join("");
  });
})();
