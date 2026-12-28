// 예배 참석카드: 1 기본 정보 → 2 관심과 희망 → 3 동의 → 완료
// 완료 후 20초가 지나면 다음 분을 위해 처음 화면으로 돌아갑니다.
(function () {
  const form = document.getElementById("reg");
  const steps = ["1", "2", "3", "done"];
  const tabs = [...form.querySelectorAll(".step-tabs li")];
  const errorEl = document.getElementById("error");
  const back = document.getElementById("back");
  const go = document.getElementById("go");
  const actions = document.getElementById("actions");
  const tablet = location.search.includes("tablet"); // 함께 쓰는 태블릿에서만 자동으로 비우고 돌아감
  let step = 0;
  let sending = false;
  let shown = false;

  function show(i) {
    step = i;
    form.querySelectorAll("[data-step]").forEach((s) => { s.hidden = s.dataset.step !== steps[i]; });
    form.querySelector(".step-tabs").hidden = steps[i] === "done";
    tabs.forEach((t, j) => { t.classList.toggle("on", j === i); t.classList.toggle("was", j < i); t.toggleAttribute("aria-current", j === i); });
    back.style.visibility = i === 0 ? "hidden" : "visible";
    go.textContent = i === 2 ? "카드 제출하기" : "다음";
    actions.hidden = steps[i] === "done";
    errorEl.textContent = "";
    // 입력칸 대신 제목에 초점: 태블릿에서 키보드가 바로 올라와 화면을 가리지 않게
    const title = form.querySelector(`[data-step="${steps[i]}"] h1`);
    if (title && shown) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
    shown = true;
    window.scrollTo(0, 0);
  }

  // 눌러서 고르는 칸: 항목은 data/card.json 에서 읽어 채움. 하나만 고르는 칸은 다시 누르면 해제
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const chips = (name, options) => options.map((o) => `<label class="pick"><input type="checkbox" name="${name}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join("");
  fetch("/data/card.json").then((r) => r.json()).then((card) => {
    form.querySelectorAll("[data-single]").forEach((el) => { el.innerHTML = chips(el.dataset.single, card.single[el.dataset.single].options); });
    form.querySelectorAll("[data-multi]").forEach((el) => { el.innerHTML = chips(el.dataset.multi, card.multi[el.dataset.multi].options); });
  }).catch(() => { errorEl.textContent = "화면을 불러오지 못했어요. 새로고침해 주세요."; });
  form.addEventListener("change", (e) => {
    const group = e.target.closest("[data-single]");
    if (group && e.target.checked) group.querySelectorAll("input").forEach((x) => { if (x !== e.target) x.checked = false; });
  });
  const picked = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((x) => x.value);

  // 연락처 자동 하이픈
  const phone = form.elements.phone;
  phone.addEventListener("input", () => {
    const d = phone.value.replace(/\D/g, "").slice(0, 11);
    phone.value = d.length < 4 ? d : d.length < 8 ? `${d.slice(0, 3)}-${d.slice(3)}` : `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`;
  });

  // 생년월일: 숫자 8개만 치면 점을 넣어 줌 (숫자 키패드에는 점이 없음)
  const birth = form.elements.birth;
  birth.addEventListener("input", () => {
    const d = birth.value.replace(/\D/g, "").slice(0, 8);
    birth.value = [d.slice(0, 4), d.slice(4, 6), d.slice(6)].filter(Boolean).join(".");
  });

  const invalid = (el, msg) => { el.setAttribute("aria-invalid", "true"); el.focus(); return msg; };
  form.addEventListener("input", (e) => { e.target.removeAttribute("aria-invalid"); errorEl.textContent = ""; });

  function check() {
    if (step === 0) {
      if (!form.elements.name.value.trim()) return invalid(form.elements.name, "이름을 적어 주세요.");
      const digits = phone.value.replace(/\D/g, "").length;
      if (digits && digits < 10) return invalid(phone, "연락처를 숫자 10~11자리로 적어 주세요.");
    }
    if (step === 2 && !form.elements.consent.checked) return invalid(form.elements.consent, "동의해 주셔야 카드를 저장할 수 있어요.");
    return "";
  }

  async function send() {
    const f = form.elements;
    const body = { consent: f.consent.checked, contactOk: f.contactOk.checked, website: f.website.value };
    for (const k of ["name", "phone", "birth", "area", "school", "inviter", "church", "prayer"]) body[k] = f[k].value;
    for (const k of ["gender", "status", "visitedBy", "faith", "intent"]) body[k] = picked(k)[0] || "";
    for (const k of ["interests", "served", "serve"]) body[k] = picked(k);
    const res = await fetch("/api/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "저장하지 못했어요. 잠시 후 다시 눌러 주세요.");
  }

  let timer;
  function finish() {
    document.getElementById("done-title").textContent = `${form.elements.name.value.trim()}님, 반가워요`;
    show(3);
    if (!tablet) return;
    let left = 20;
    const t = document.getElementById("done-timer");
    t.textContent = `${left}초 뒤 처음 화면으로 돌아가요`;
    timer = setInterval(() => {
      left -= 1;
      t.textContent = `${left}초 뒤 처음 화면으로 돌아가요`;
      if (left <= 0) restart();
    }, 1000);
  }

  function restart() {
    clearInterval(timer);
    form.reset();
    location.replace(tablet ? "/welcome/?tablet" : "/");
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    const msg = check();
    if (msg) { errorEl.textContent = msg; return; }
    if (step < 2) { show(step + 1); return; }
    sending = true; go.disabled = true; go.textContent = "저장 중…";
    try { await send(); finish(); }
    catch (err) { errorEl.textContent = err.message; go.textContent = "카드 제출하기"; }
    finally { sending = false; go.disabled = false; }
  });
  back.addEventListener("click", () => show(Math.max(0, step - 1)));
  document.getElementById("restart").addEventListener("click", restart);

  // 쓰다가 자리를 뜨면 다음 사람이 보지 않게 비움: 3분 동안 손대지 않으면 안내 후 30초 뒤 처음 화면
  let idle, leave;
  const dirty = () => form.elements.name.value !== "" || !!form.querySelector("input:checked");
  function watch() {
    clearTimeout(idle); clearTimeout(leave);
    if (!tablet) return;
    idle = setTimeout(() => {
      if (step === 3 || !dirty()) return;
      errorEl.textContent = "30초 뒤 처음 화면으로 돌아가요. 계속 쓰시려면 화면을 눌러 주세요.";
      leave = setTimeout(() => { form.reset(); restart(); }, 30000);
    }, 180000);
  }
  ["pointerdown", "keydown", "input"].forEach((t) => document.addEventListener(t, () => {
    if (errorEl.textContent.startsWith("30초")) errorEl.textContent = "";
    watch();
  }));
  // 뒤로 가기로 돌아와도 앞사람이 쓴 내용이 남지 않게
  window.addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
  watch();

  show(0);
})();
