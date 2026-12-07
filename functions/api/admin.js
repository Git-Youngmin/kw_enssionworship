// 간사님 공간 로그인 확인: POST { password }
import { json, fail, readBody, checkAdmin } from "../_lib/auth.js";

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await readBody(request, 1000); } catch { return fail("bad_request", 400, "요청 형식이 올바르지 않아요."); }
  const denied = await checkAdmin(request, env, body.password);
  return denied || json({ ok: true });
}
