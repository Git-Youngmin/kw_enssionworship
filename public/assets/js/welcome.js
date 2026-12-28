// 새가족 소개 화면. 주소 뒤에 ?tablet 을 붙이면 함께 쓰는 태블릿용: QR 이 보이고, 2분 동안 손대지 않으면 맨 위로 돌아감
(function () {
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  if (location.search.includes("tablet")) {
    document.getElementById("w-go").href = "/welcome/register?tablet";
    document.querySelector(".k-brand").href = "/welcome/?tablet";
    document.getElementById("w-qr").hidden = false;
    let timer;
    const reset = () => { clearTimeout(timer); timer = setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 120000); };
    ["pointerdown", "keydown", "scroll"].forEach((t) => document.addEventListener(t, reset, { passive: true }));
    reset();
  }

  fetch("/data/site.json").then((r) => r.json()).then((site) => {
    document.querySelectorAll("[data-site]").forEach((el) => { el.textContent = site[el.dataset.site] ?? ""; });
    document.getElementById("w-worship").innerHTML = site.worship
      .map((w) => `<li><strong>${esc(w.name)}</strong><span>${esc(w.when)}</span>${w.note ? `<small>${esc(w.note)}</small>` : ""}</li>`).join("");
  });
  fetch("/data/ministries.json").then((r) => r.json()).then((min) => {
    document.getElementById("w-events").innerHTML = min.events
      .map((v) => `<li><strong>${esc(v.name)}</strong><span>${esc(v.when)}</span></li>`).join("");
  });
})();
