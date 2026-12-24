// 이번 주 예배&모임 안내
//   GET  → 저장된 안내 (없으면 /data/news.json 기본값)
//   POST { password, news } → 저장 (간사님만)
import { json, fail, readBody, checkAdmin, noKv } from "../_lib/auth.js";

const KEY = "news";

export async function onRequestGet({ request, env }) {
  const saved = env.DATA ? await env.DATA.get(KEY) : null;
  if (saved) return new Response(saved, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
  const res = await env.ASSETS.fetch(new URL("/data/news.json", request.url));
  return new Response(res.body, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function clean(news) {
  if (!news || !Array.isArray(news.items)) return null;
  return {
    updated: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10),
    photoCaption: str(news.photoCaption, 80),
    campaign: news.campaign && str(news.campaign.title, 60)
      ? { title: str(news.campaign.title, 60), desc: str(news.campaign.desc, 200), until: /^\d{4}-\d{2}-\d{2}$/.test(news.campaign.until) ? news.campaign.until : "" }
      : null,
    items: news.items.slice(0, 15)
      .map((it) => ({ title: str(it.title, 60), when: str(it.when, 60), where: str(it.where, 40), note: str(it.note, 100) }))
      .filter((it) => it.title),
  };
}

export async function onRequestPost({ request, env }) {
  if (!env.DATA) return noKv();
  let body;
  try { body = await readBody(request); } catch { return fail("bad_request", 400, "요청 형식이 올바르지 않아요."); }
  const denied = await checkAdmin(request, env, body.password);
  if (denied) return denied;
  const news = clean(body.news);
  if (!news) return fail("bad_request", 400, "안내 항목이 비어 있어요.");
  await env.DATA.put(KEY, JSON.stringify(news));
  return json({ ok: true, news });
}
