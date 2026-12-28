// 간사님 공간: 로그인 · 참석카드 배정/내려받기/삭제 · 이번 주 안내 수정 (카톡 글 붙여넣기 지원)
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

  /* ---------- 참석카드 ---------- */
  let CARD, lists = { ministers: [], helpers: [], groups: [] };
  const kst = (iso) => new Date(new Date(iso).getTime() + 9 * 3600e3).toISOString().slice(0, 16).replace("T", " ");
  const show = (v) => (Array.isArray(v) ? v.join(", ") : v || "");
  const fieldLabel = (k) => (CARD.text[k] || CARD.single[k] || CARD.multi[k]).label;
  const toLines = (id) => $(id).value.split("\n").map((v) => v.trim()).filter(Boolean);

  function staffInput(k, value) {
    const f = CARD.staff[k];
    if (f.options || f.list) {
      let options = f.options || lists[f.list];
      if (value && !options.includes(value)) options = [value, ...options];
      const first = options.length ? "선택 안 함" : "위 '고를 이름 관리'에서 먼저 추가";
      return `<select data-s="${k}"><option value="">${first}</option>${options.map((o) => `<option${o === value ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
    }
    if (k === "memo") return `<textarea data-s="memo" rows="2" maxlength="${f.max}">${esc(value)}</textarea>`;
    return `<input data-s="${k}" type="${f.date ? "date" : "text"}" value="${esc(value)}"${f.max ? ` maxlength="${f.max}"` : ""}>`;
  }

  const summaryLine = (c) => {
    const st = c.staff || {};
    return `<span class="sm">${esc([c.status, c.phone, c.area].filter(Boolean).join(" · "))}</span>
      <span class="tags"><b class="tag">${esc(st.stage || "첫 방문")}</b>${st.group ? `<b class="tag">${esc(st.group)}</b>` : ""}<b class="tag${st.minister || st.helper ? "" : " warn"}">${esc([st.minister, st.helper].filter(Boolean).join(" · ") || "담당 미배정")}</b></span>`;
  };

  function cardHtml(c) {
    const st = c.staff || {};
    const rows = CARD.order.filter((k) => k !== "name" && show(c[k])).map((k) => `<dt>${esc(fieldLabel(k))}</dt><dd>${esc(show(c[k]))}</dd>`);
    if (c.contactOk !== undefined) rows.push(`<dt>연락 안내</dt><dd>${c.contactOk ? "연락해도 좋아요" : "연락 동의 안 함"}</dd>`);
    return `
      <details class="reg" data-id="${esc(c.id)}">
        <summary><span class="nm">${esc(c.name)}</span><span class="dt">${kst(c.at)}</span>${summaryLine(c)}</summary>
        <dl>${rows.join("")}</dl>
        <form class="staff-form">
          ${Object.entries(CARD.staff).map(([k, f]) => `<label${k === "memo" ? ' class="wide"' : ""}><span>${esc(f.label)}</span>${staffInput(k, st[k] || "")}</label>`).join("")}
          <button class="btn btn-dusk wide" type="submit">저장</button>
          <button class="btn btn-ghost wide" type="button" data-summary>저장하고 요약 보내기</button>
          <p class="a-msg wide" role="status"></p>
        </form>
        <div class="share-box" hidden>
          <label class="check-line"><input type="checkbox" data-prayer> 기도제목 · 전하는 말도 넣기</label>
          <textarea rows="16" aria-label="보낼 요약 (고쳐서 보낼 수 있어요)"></textarea>
          <div class="a-bar">
            ${navigator.share ? '<button class="btn btn-dusk" type="button" data-share>카톡 등으로 공유</button>' : ""}
            <button class="btn btn-ghost" type="button" data-copy-summary>복사</button>
          </div>
          <p class="a-msg" role="status"></p>
        </div>
        <button class="del" type="button" data-del="${esc(c.id)}">이 카드 삭제</button>
      </details>`;
  }

  // 진장 · 새가족 스텝에게 보낼 요약. 메모와 기도제목은 기본으로 빼고, 연락 동의가 없으면 번호도 뺌
  function summaryText(c, withPrayer) {
    const st = c.staff || {};
    const join = (list, sep = " · ") => list.filter(Boolean).join(sep);
    const year = /^(\d{4})/.exec(c.birth || "");
    const who = join([c.gender, year ? `${year[1].slice(2)}년생` : ""], ", ");
    const [, month, day] = kst(c.at).slice(0, 10).split("-").map(Number);
    const line = (label, value) => (value ? `${label}: ${value}` : "");
    return join([
      "[새가족 카드 요약]",
      `이름: ${c.name}${who ? ` (${who})` : ""}`,
      `방문: ${month}월 ${day}일`,
      line("연락처", c.contactOk === false ? (c.phone ? "연락 동의 안 함" : "") : c.phone),
      line("현재", join([c.status, c.school])),
      line("지역", c.area),
      line("알게 된 경로", join([c.visitedBy, c.inviter ? `소개 ${c.inviter}` : ""])),
      line("신앙생활", c.faith),
      line("교인 등록", c.intent),
      line("관심 모임", show(c.interests)),
      line("봉사 경험", show(c.served)),
      line("희망 섬김", show(c.serve)),
      withPrayer ? line("기도제목 · 전하는 말", c.prayer) : "",
      "――",
      line("임시 진", join([st.group, st.leader ? `진장 ${st.leader}` : ""])),
      line("담당", join([st.minister, st.helper ? `새가족 스텝 ${st.helper}` : ""])),
      "※ 새가족 안내용이에요. 다른 곳에 옮기지 말고, 안내가 끝나면 지워 주세요.",
    ], "\n");
  }

  async function saveStaff(el) {
    const form = el.querySelector(".staff-form");
    const msg = form.querySelector(".a-msg");
    const staff = Object.fromEntries([...form.querySelectorAll("[data-s]")].map((i) => [i.dataset.s, i.value]));
    msg.textContent = "저장 중…";
    try {
      const data = await api("/api/registrations", { action: "update", id: el.dataset.id, staff });
      const c = cards.find((x) => x.id === el.dataset.id);
      c.staff = data.staff;
      el.querySelectorAll("summary .sm, summary .tags").forEach((x) => x.remove());
      el.querySelector("summary").insertAdjacentHTML("beforeend", summaryLine(c));
      stats();
      msg.textContent = "저장했어요.";
      return c;
    } catch (err) { msg.textContent = err.message; return null; }
  }

  function openShare(el, c) {
    const box = el.querySelector(".share-box");
    box.hidden = false;
    box.querySelector("[data-prayer]").parentElement.hidden = !c.prayer;
    box.querySelector("textarea").value = summaryText(c, box.querySelector("[data-prayer]").checked);
    box.scrollIntoView({ block: "nearest" });
  }

  function stats() {
    const stage = (c) => c.staff?.stage || "첫 방문";
    const items = [
      ["전체", cards.length],
      ["담당 미배정", cards.filter((c) => !c.staff?.minister && !c.staff?.helper).length],
      ["후속 안내 중", cards.filter((c) => ["후속 연락", "새가족 과정"].includes(stage(c))).length],
      ["진 연결 완료", cards.filter((c) => stage(c) === "진 연결 완료").length],
    ];
    $("stats").innerHTML = items.map(([l, n]) => `<li><strong>${n}</strong><span>${l}</span></li>`).join("");
    $("card-count").textContent = `(${cards.length})`;
  }

  // 검색 · 상태 거르기는 펼쳐 둔 카드와 쓰던 내용이 사라지지 않게 감추기만 함
  function filter() {
    const q = $("q").value.trim().toLowerCase();
    const stage = $("f-stage").value;
    $("cards").querySelectorAll(".reg").forEach((el) => {
      const c = cards.find((x) => x.id === el.dataset.id);
      const st = c.staff || {};
      const text = [c.name, c.phone, st.minister, st.helper, st.group, st.leader].join(" ").toLowerCase();
      el.hidden = (q && !text.includes(q)) || (stage && (st.stage || "첫 방문") !== stage);
    });
  }

  function renderCards() {
    $("cards").innerHTML = cards.length ? cards.map(cardHtml).join("") : '<p class="empty">아직 받은 참석카드가 없어요.</p>';
    stats();
    filter();
  }

  async function loadCards() {
    $("cards").innerHTML = '<p class="a-hint">불러오는 중…</p>';
    try {
      if (!CARD) {
        CARD = await (await fetch("/data/card.json", { cache: "no-cache" })).json();
        $("f-stage").insertAdjacentHTML("beforeend", CARD.staff.stage.options.map((o) => `<option>${esc(o)}</option>`).join(""));
      }
      const data = await api("/api/registrations", {});
      cards = data.cards;
      lists = data.lists;
      // 사역자 목록을 한 번도 저장하지 않았으면 홈페이지의 섬기는 사람들로 채움
      if (!lists.ministers.length) {
        const site = await (await fetch("/data/site.json", { cache: "no-cache" })).json();
        lists.ministers = (site.staff || []).map((p) => p.name);
      }
      for (const k of ["ministers", "helpers", "groups"]) $(`l-${k}`).value = lists[k].join("\n");
      renderCards();
    } catch (e) { $("cards").innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  }
  $("reload").addEventListener("click", loadCards);
  $("q").addEventListener("input", filter);
  $("f-stage").addEventListener("change", filter);

  $("save-lists").addEventListener("click", async () => {
    try {
      const data = await api("/api/registrations", { action: "lists", lists: { ministers: toLines("l-ministers"), helpers: toLines("l-helpers"), groups: toLines("l-groups") } });
      lists = data.lists;
      // 펼쳐 둔 카드의 선택칸만 새 목록으로 바꿈
      $("cards").querySelectorAll("select[data-s]").forEach((sel) => {
        if (CARD.staff[sel.dataset.s].list) sel.outerHTML = staffInput(sel.dataset.s, sel.value);
      });
      $("lists-msg").textContent = "저장했어요.";
    } catch (e) { $("lists-msg").textContent = e.message; }
  });

  $("cards").addEventListener("submit", (e) => {
    e.preventDefault();
    saveStaff(e.target.closest(".reg"));
  });

  $("cards").addEventListener("change", (e) => {
    if (!e.target.matches("[data-prayer]")) return;
    const el = e.target.closest(".reg");
    openShare(el, cards.find((x) => x.id === el.dataset.id));
  });

  $("cards").addEventListener("click", async (e) => {
    const el = e.target.closest(".reg");
    if (e.target.closest("[data-summary]")) {
      const c = await saveStaff(el);
      if (c) openShare(el, c);
      return;
    }
    const act = e.target.closest("[data-share], [data-copy-summary]");
    if (!act) return;
    const box = el.querySelector(".share-box");
    const text = box.querySelector("textarea").value;
    const msg = box.querySelector(".a-msg");
    if (act.matches("[data-share]")) {
      try { await navigator.share({ text }); msg.textContent = "공유 창에서 보냈는지 확인해 주세요."; }
      catch (err) { if (err.name !== "AbortError") msg.textContent = "공유하지 못했어요. [복사]를 눌러 붙여 넣어 주세요."; }
    } else {
      try { await navigator.clipboard.writeText(text); msg.textContent = "복사했어요. 카톡에 붙여 넣어 주세요."; }
      catch { box.querySelector("textarea").select(); msg.textContent = "글을 길게 눌러 복사해 주세요."; }
    }
  });

  $("cards").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-del]");
    if (!b || !confirm("이 참석카드를 지울까요? 되돌릴 수 없어요.")) return;
    try {
      await api("/api/registrations", { action: "delete", id: b.dataset.del });
      cards = cards.filter((c) => c.id !== b.dataset.del);
      b.closest(".reg").remove();
      stats();
    } catch (err) { alert(err.message); }
  });

  $("csv").addEventListener("click", () => {
    const head = ["작성 시각", ...CARD.order.map(fieldLabel), "연락 안내", ...Object.values(CARD.staff).map((f) => f.label)];
    const rows = cards.map((c) => [kst(c.at), ...CARD.order.map((k) => show(c[k])), c.contactOk ? "동의" : "", ...Object.keys(CARD.staff).map((k) => c.staff?.[k] || "")]);
    // =, +, -, @ 로 시작하는 값은 엑셀이 수식으로 실행하지 않게 앞에 ' 를 붙임
    const cell = (v) => `"${String(v).replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`;
    const csv = [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `예배참석카드_${kst(new Date().toISOString()).slice(0, 10)}.csv`;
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
