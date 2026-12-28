// 예배 참석카드 저장 (누구나 쓰기만 가능, 읽기는 /api/registrations 에서 담당자만)
//   POST { consent, ...card.json 의 항목, contactOk, website }
import { json, fail, readBody, noKv } from "../_lib/auth.js";
import { visitorFields, expiresAt } from "../_lib/cards.js";

export async function onRequestPost({ request, env }) {
  if (!env.DATA) return noKv();
  let b;
  try { b = await readBody(request, 8000); } catch { return fail("bad_request", 400, "요청 형식이 올바르지 않아요."); }

  // 자동 입력 방지 칸(사람에게는 안 보임)이 채워져 있으면 저장하지 않고 성공처럼 응답
  if (b.website) return json({ ok: true });
  if (b.consent !== true) return fail("consent", 400, "개인정보 수집 · 이용에 동의해 주세요.");

  const card = visitorFields(b);
  if (!card.name) return fail("name", 400, "이름을 적어 주세요.");
  if (card.phone && card.phone.replace(/-/g, "").length < 9) return fail("phone", 400, "연락처를 확인해 주세요.");

  const at = new Date().toISOString();
  const id = `reg:${at}:${crypto.randomUUID().slice(0, 8)}`;
  await env.DATA.put(id, JSON.stringify({ ...card, at }), { expiration: expiresAt(at) });
  return json({ ok: true });
}
