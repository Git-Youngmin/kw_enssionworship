// 새가족 등록카드: 1 동의 → 2 기본 정보 → 3 더 알려 주세요 → 완료
// 완료 후 20초가 지나면 다음 분을 위해 처음 화면으로 돌아갑니다.
(function () {
  const form = document.getElementById("reg");
  const steps = ["1", "2", "3", "done"];
  const bars = [...form.querySelectorAll(".progress span")];
  const errorEl = document.getElementById("error");
  const back = document.getElementById("back");
  const go = document.getElementById("go");
  const actions = document.getElementById("actions");
  const choices = {};
  let step = 0;
  let sending = false;
  let shown = false;

  const count = document.getElementById("step-count");

  function show(i) {
    step = i;
    form.querySelectorAll("[data-step]").forEach((s) => { s.hidden = s.dataset.step !== steps[i]; });
    bars.forEach((b, j) => b.classList.toggle("on", j <= i));
    back.style.visibility = i === 0 ? "hidden" : "visible";
    go.textContent = i === 2 ? "등록하기" : "다음";
    actions.hidden = steps[i] === "done";
    errorEl.textContent = "";
    count.textContent = i < 3 ? `${i + 1} / 3` : "";
    // 입력칸 대신 제목에 초점: 태블릿에서 키보드가 바로 올라와 화면을 가리지 않게
    const title = form.querySelector(`[data-step="${steps[i]}"] h1`);
    if (title && shown) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
    shown = true;
    window.scrollTo(0, 0);
  }

  // 버튼으로 고르는 칸 (한 번 더 누르면 해제)
  form.querySelectorAll("[data-choice]").forEach((group) => {
    group.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false"));
    group.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const on = b.getAttribute("aria-pressed") !== "true";
      group.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", String(on));
      choices[group.dataset.choice] = on ? b.textContent.trim() : "";
    });
  });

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
    if (step === 0 && !form.elements.consent.checked) return invalid(form.elements.consent, "동의해 주셔야 다음으로 넘어갈 수 있어요.");
    if (step === 1) {
      if (!form.elements.name.value.trim()) return invalid(form.elements.name, "이름을 적어 주세요.");
      if (phone.value.replace(/\D/g, "").length < 10) return invalid(phone, "연락처를 숫자 10~11자리로 적어 주세요.");
    }
    return "";
  }

  async function send() {
    const f = form.elements;
    const body = {
      consent: f.consent.checked,
      name: f.name.value, phone: f.phone.value, birth: f.birth.value,
      gender: choices.gender || "", status: choices.status || "", faith: choices.faith || "",
      school: f.school.value, area: f.area.value, inviter: f.inviter.value, visitedBy: f.visitedBy.value,
      prayer: f.prayer.value, website: f.website.value,
    };
    const res = await fetch("/api/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "저장하지 못했어요. 잠시 후 다시 눌러 주세요.");
  }

  let timer;
  function finish() {
    document.getElementById("done-title").textContent = `${form.elements.name.value.trim()}님, 등록했어요`;
    show(3);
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
    location.replace("/welcome/");
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    const msg = check();
    if (msg) { errorEl.textContent = msg; return; }
    if (step < 2) { show(step + 1); return; }
    sending = true; go.disabled = true; go.textContent = "저장 중…";
    try { await send(); finish(); }
    catch (err) { errorEl.textContent = err.message; go.textContent = "등록하기"; }
    finally { sending = false; go.disabled = false; }
  });
  back.addEventListener("click", () => show(Math.max(0, step - 1)));
  document.getElementById("restart").addEventListener("click", restart);

  // 쓰다가 자리를 뜨면 다음 사람이 보지 않게 비움: 3분 동안 손대지 않으면 안내 후 30초 뒤 처음 화면
  let idle, leave;
  const dirty = () => form.elements.consent.checked || form.elements.name.value !== "";
  function watch() {
    clearTimeout(idle); clearTimeout(leave);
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
