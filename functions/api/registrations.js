// 등록카드 목록 · 삭제 (간사님만)
//   POST { password }                        → 목록 (최근 순)
//   POST { password, action: "delete", id }  → 한 장 삭제
import { json, fail, readBody, checkAdmin, noKv } from "../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  if (!env.DATA) return noKv();
  let body;
  try { body = await readBody(request, 2000); } catch { return fail("bad_request", 400, "요청 형식이 올바르지 않아요."); }
  const denied = await checkAdmin(request, env, body.password);
  if (denied) return denied;

  if (body.action === "delete") {
    if (typeof body.id !== "string" || !body.id.startsWith("reg:")) return fail("bad_request", 400, "삭제할 카드를 찾지 못했어요.");
    await env.DATA.delete(body.id);
    return json({ ok: true });
  }

  const keys = [];
  let cursor;
  do {
    const page = await env.DATA.list({ prefix: "reg:", cursor });
    keys.push(...page.keys);
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor && keys.length < 2000);

  const cards = await Promise.all(keys.map(async (k) => {
    const v = await env.DATA.get(k.name, "json");
    return v ? { id: k.name, ...v } : null;
  }));
  return json({ cards: cards.filter(Boolean).sort((a, b) => (a.at < b.at ? 1 : -1)) });
}
