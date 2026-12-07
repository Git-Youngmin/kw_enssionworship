// 새가족 등록카드 저장 (태블릿 화면에서 누구나 쓰기만 가능, 읽기는 /api/registrations 에서 간사님만)
//   POST { consent, name, phone, birth, gender, status, school, area, visitedBy, inviter, faith, prayer, website }
import { json, fail, readBody, noKv } from "../_lib/auth.js";

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const ONE_OF = {
  gender: ["남", "여", ""],
  status: ["대학생", "직장인", "기타", ""],
  faith: ["처음이에요", "예전에 다녔어요", "다른 교회에서 왔어요", "지금도 다니고 있어요", ""],
};

export async function onRequestPost({ request, env }) {
  if (!env.DATA) return noKv();
  let b;
  try { b = await readBody(request, 8000); } catch { return fail("bad_request", 400, "요청 형식이 올바르지 않아요."); }

  // 자동 입력 방지 칸(사람에게는 안 보임)이 채워져 있으면 저장하지 않고 성공처럼 응답
  if (b.website) return json({ ok: true });
  if (b.consent !== true) return fail("consent", 400, "개인정보 수집 · 이용에 동의해 주세요.");

  const card = {
    name: str(b.name, 30),
    phone: str(b.phone, 20).replace(/[^\d-]/g, ""),
    birth: str(b.birth, 10),
    gender: str(b.gender, 2),
    status: str(b.status, 10),
    school: str(b.school, 40),
    area: str(b.area, 40),
    visitedBy: str(b.visitedBy, 40),
    inviter: str(b.inviter, 30),
    faith: str(b.faith, 20),
    prayer: str(b.prayer, 500),
  };
  if (!card.name) return fail("name", 400, "이름을 적어 주세요.");
  if (card.phone.replace(/-/g, "").length < 9) return fail("phone", 400, "연락처를 확인해 주세요.");
  for (const [k, list] of Object.entries(ONE_OF)) if (!list.includes(card[k])) card[k] = "";

  const at = new Date().toISOString();
  const id = `reg:${at}:${crypto.randomUUID().slice(0, 8)}`;
  await env.DATA.put(id, JSON.stringify({ ...card, at }), { metadata: { name: card.name, at } });
  return json({ ok: true });
}
