// 간사님 공간: 로그인 · 등록카드 목록/내려받기/삭제 · 이번 주 안내 수정 (카톡 글 붙여넣기 지원)
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  let password = sessionStorage.getItem("enssion-admin") || "";
  let cards = [];

  async function api(path, body) {
    const res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password, ...body }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `요청 실패 (${res.status})`);
    return data;
  }

  /* ---------- 로그인 ---------- */
  async function enter() {
    try {
      await api("/api/admin", {});
      sessionStorage.setItem("enssion-admin", password);
      $("login-box").hidden = true;
      $("admin").hidden = false;
      loadCards();
      loadNews();
    } catch (e) {
      sessionStorage.removeItem("enssion-admin");
      $("login-msg").textContent = e.message;
    }
  }
  $("login").addEventListener("submit", (e) => { e.preventDefault(); password = $("pw").value; enter(); });
  if (password) enter();

  // 공용 기기에서 로그인이 남지 않게
  $("logout").addEventListener("click", () => { sessionStorage.removeItem("enssion-admin"); location.reload(); });

  /* ---------- 탭 ---------- */
  document.querySelectorAll("[data-tab]").forEach((t) => t.addEventListener("click", () => {
    document.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === t)));
    document.querySelectorAll("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== t.dataset.tab; });
  }));

  /* ---------- 등록카드 ---------- */
  const FIELDS = [
    ["phone", "연락처"], ["birth", "생년월일"], ["gender", "성별"], ["status", "구분"], ["school", "학교/직장"],
    ["area", "사는 동네"], ["inviter", "함께 온 분"], ["visitedBy", "오게 된 계기"], ["faith", "신앙생활"], ["prayer", "기도제목"],
  ];
  const kst = (iso) => new Date(new Date(iso).getTime() + 9 * 3600e3).toISOString().slice(0, 16).replace("T", " ");

  async function loadCards() {
    $("cards").innerHTML = '<p class="a-hint">불러오는 중…</p>';
    try {
      cards = (await api("/api/registrations", {})).cards;
      $("card-count").textContent = `(${cards.length})`;
      $("cards").innerHTML = cards.length ? cards.map((c) => `
        <details class="reg">
          <summary><span class="nm">${esc(c.name)}</span><span class="dt">${kst(c.at)}</span>
            <span class="sm">${esc([c.status, c.phone, c.area].filter(Boolean).join(" · "))}</span></summary>
          <dl>${FIELDS.filter(([k]) => c[k]).map(([k, l]) => `<dt>${l}</dt><dd>${esc(c[k])}</dd>`).join("")}</dl>
          <button class="del" type="button" data-del="${esc(c.id)}">이 카드 삭제</button>
        </details>`).join("") : '<p class="empty">아직 받은 등록카드가 없어요.</p>';
    } catch (e) { $("cards").innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  }
  $("reload").addEventListener("click", loadCards);
  $("cards").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-del]");
    if (!b || !confirm("이 등록카드를 지울까요? 되돌릴 수 없어요.")) return;
    try { await api("/api/registrations", { action: "delete", id: b.dataset.del }); b.closest(".reg").remove(); }
    catch (err) { alert(err.message); }
  });
  $("csv").addEventListener("click", () => {
    const head = ["등록 시각", "이름", ...FIELDS.map(([, l]) => l)];
    const rows = cards.map((c) => [kst(c.at), c.name, ...FIELDS.map(([k]) => c[k] || "")]);
    const csv = [head, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `새가족등록카드_${kst(new Date().toISOString()).slice(0, 10)}.csv`;
    a.click();
  });

  /* ---------- 이번 주 안내 ---------- */
  function itemRow(it = {}) {
    const div = document.createElement("div");
    div.className = "a-item";
    div.innerHTML = `
      <input class="wide" data-k="title" aria-label="모임 이름" placeholder="모임 이름" value="${esc(it.title)}" maxlength="60">
      <input data-k="when" aria-label="날짜와 시간" placeholder="날짜 · 시간 (예: 12월 6일 (주일) 오후 4시)" value="${esc(it.when)}" maxlength="60">
      <input data-k="where" aria-label="장소" placeholder="장소" value="${esc(it.where)}" maxlength="40">
      <input class="wide" data-k="note" aria-label="덧붙임" placeholder="덧붙임 (선택)" value="${esc(it.note)}" maxlength="100">
      <div class="tools"><button type="button" data-move="-1">위로</button><button type="button" data-move="1">아래로</button><button type="button" data-remove>삭제</button></div>`;
    return div;
  }
  function fill(news) {
    $("n-photo").value = news.photoCaption || "";
    $("n-ctitle").value = news.campaign?.title || "";
    $("n-cdesc").value = news.campaign?.desc || "";
    $("n-cuntil").value = news.campaign?.until || "";
    $("items").replaceChildren(...(news.items || []).map(itemRow));
  }
  async function loadNews() {
    const res = await fetch("/api/news", { cache: "no-store" });
    fill(await res.json());
  }
  $("add").addEventListener("click", () => $("items").append(itemRow()));
  $("items").addEventListener("click", (e) => {
    const row = e.target.closest(".a-item");
    if (!row) return;
    if (e.target.matches("[data-remove]")) row.remove();
    const mv = e.target.dataset.move;
    if (mv === "-1" && row.previousElementSibling) row.previousElementSibling.before(row);
    if (mv === "1" && row.nextElementSibling) row.nextElementSibling.after(row);
  });
  $("save-news").addEventListener("click", async () => {
    const items = [...$("items").children].map((row) => Object.fromEntries([...row.querySelectorAll("[data-k]")].map((i) => [i.dataset.k, i.value])));
    const news = { photoCaption: $("n-photo").value, campaign: { title: $("n-ctitle").value, desc: $("n-cdesc").value, until: $("n-cuntil").value }, items };
    $("news-msg").textContent = "저장 중…";
    try { await api("/api/news", { news }); $("news-msg").textContent = "저장했어요. 홈과 이번 주 안내에 바로 보여요."; }
    catch (e) { $("news-msg").textContent = e.message; }
  });

  /* 카톡 [예배&모임 안내] 글 → 항목 */
  const PLACE = { "본&유": "본당 · 유튜브", "본당&유튜브": "본당 · 유튜브", "본당&유튭": "본당 · 유튜브", "행복": "행복반", "본": "본당" };
  function tidyTime(s) {
    return s
      .replace(/\(일\)/g, "(주일)")
      .replace(/(\d+월\s*\d+일)\s*\(/g, "$1 (")
      .replace(/\b(AM|PM)\s?(\d{1,2})(?::(\d{2}))?/gi, (_, ap, h, m) => `${ap.toUpperCase() === "AM" ? "오전" : "오후"} ${Number(h)}시${m && m !== "00" ? ` ${Number(m)}분` : ""}`)
      .replace(/\s+/g, " ").trim();
  }
  function parseKakao(text) {
    const lines = text.split(/\r?\n/).map((l) => l.trim());
    const out = { photoCaption: "", items: [] };
    const photoAt = lines.findIndex((l) => l === "(사진)");
    if (photoAt >= 0) out.photoCaption = lines.slice(photoAt + 1).find(Boolean) || "";
    let cur = null;
    for (const line of lines) {
      const num = line.match(/^\d+\.\s*(.+)$/);
      if (num) { cur = { title: num[1].trim(), when: "", where: "", note: "" }; out.items.push(cur); continue; }
      if (!cur || !line) continue;
      const note = line.match(/^[<(](.+)[>)]$/);
      if (note) { cur.note = cur.note ? `${cur.note} / ${note[1]}` : note[1]; continue; }
      if (!cur.when) {
        const [when, where = ""] = line.split("@");
        cur.when = tidyTime(when);
        cur.where = PLACE[where.trim()] || where.trim();
      } else {
        cur.note = cur.note ? `${cur.note} / ${line}` : line;
      }
    }
    return out;
  }
  $("parse").addEventListener("click", () => {
    const parsed = parseKakao($("paste").value);
    if (!parsed.items.length) { $("news-msg").textContent = "번호(1. 2. …)가 붙은 항목을 찾지 못했어요."; return; }
    fill({ ...parsed, campaign: { title: $("n-ctitle").value, desc: $("n-cdesc").value, until: $("n-cuntil").value } });
    $("news-msg").textContent = `${parsed.items.length}개 항목을 불러왔어요. 확인 후 [저장하기]를 눌러 주세요.`;
  });
})();
