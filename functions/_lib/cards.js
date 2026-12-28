// 참석카드 공용 규칙. 항목과 고르는 값은 public/data/card.json 한 곳에서만 고칩니다.
import CARD from "../../public/data/card.json";

export { CARD };
export const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const cardKey = (id) => typeof id === "string" && id.startsWith("reg:") && id.length < 80;

// 방문일 + 보관 기간이 지나면 저장 공간(KV)이 스스로 지움. 담당자가 고쳐 저장해도 날짜는 늘어나지 않음.
export const expiresAt = (at) => Math.floor(Date.parse(at) / 1000) + CARD.retainDays * 86400;

export function visitorFields(body) {
  const card = {};
  for (const [k, f] of Object.entries(CARD.text)) card[k] = str(body[k], f.max);
  card.phone = card.phone.replace(/[^\d-]/g, "");
  for (const [k, f] of Object.entries(CARD.single)) card[k] = f.options.includes(body[k]) ? body[k] : "";
  for (const [k, f] of Object.entries(CARD.multi)) card[k] = f.options.filter((o) => Array.isArray(body[k]) && body[k].includes(o));
  card.contactOk = body.contactOk === true;
  return card;
}

export function staffFields(input = {}) {
  const out = {};
  for (const [k, f] of Object.entries(CARD.staff)) {
    let v = str(input[k], f.max || 30);
    if (f.options && !f.options.includes(v)) v = "";
    if (f.date && !/^\d{4}-\d{2}-\d{2}$/.test(v)) v = "";
    out[k] = v;
  }
  return out;
}

// 담당자가 고르는 이름 목록 (사역자 · 새가족 스텝 · 진)
export function nameLists(input = {}) {
  const out = {};
  for (const k of ["ministers", "helpers", "groups"]) {
    out[k] = [...new Set((Array.isArray(input[k]) ? input[k] : []).map((v) => str(v, 30)).filter(Boolean))].slice(0, 60);
  }
  return out;
}
