// 예배 참석카드 관리 (담당자만)
//   POST { password }                                   → { cards: 최근 순, lists: 이름 목록 }
//   POST { password, action: "update", id, staff }      → 담당자 배정 · 진행 상태 저장
//   POST { password, action: "lists", lists }           → 사역자 · 스텝 · 진 이름 목록 저장
//   POST { password, action: "delete", id }             → 한 장 삭제
import { json, fail, readBody, checkAdmin, noKv } from "../_lib/auth.js";
import { cardKey, expiresAt, staffFields, nameLists } from "../_lib/cards.js";

const LISTS = "settings:lists";

export async function onRequestPost({ request, env }) {
  if (!env.DATA) return noKv();
  let body;
  try { body = await readBody(request, 8000); } catch { return fail("bad_request", 400, "요청 형식이 올바르지 않아요."); }
  const denied = await checkAdmin(request, env, body.password);
  if (denied) return denied;

  if (body.action === "lists") {
    const lists = nameLists(body.lists);
    await env.DATA.put(LISTS, JSON.stringify(lists));
    return json({ ok: true, lists });
  }

  if (body.action === "update" || body.action === "delete") {
    if (!cardKey(body.id)) return fail("bad_request", 400, "카드를 찾지 못했어요.");
    if (body.action === "delete") {
      await env.DATA.delete(body.id);
      return json({ ok: true });
    }
    const card = await env.DATA.get(body.id, "json");
    if (!card) return fail("not_found", 404, "이미 지워진 카드예요. 새로고침해 주세요.");
    const expiration = expiresAt(card.at);
    if (expiration - Date.now() / 1000 < 120) return fail("expired", 409, "보관 기간이 끝나 곧 지워지는 카드예요.");
    card.staff = staffFields(body.staff);
    await env.DATA.put(body.id, JSON.stringify(card), { expiration });
    return json({ ok: true, staff: card.staff });
  }

  const keys = [];
  let cursor;
  do {
    const page = await env.DATA.list({ prefix: "reg:", cursor });
    keys.push(...page.keys);
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor && keys.length < 900);

  const cards = await Promise.all(keys.map(async (k) => {
    const v = await env.DATA.get(k.name, "json");
    return v ? { id: k.name, ...v } : null;
  }));
  return json({
    cards: cards.filter(Boolean).sort((a, b) => (a.at < b.at ? 1 : -1)),
    lists: nameLists((await env.DATA.get(LISTS, "json")) || {}),
  });
}
