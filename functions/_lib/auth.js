// 공용 부품 (주소가 아님). 필요한 설정:
//   - KV 바인딩 DATA  (주간 안내 · 등록카드 저장)
//   - 비밀 변수 ADMIN_PASSWORD  (간사님 공간 비밀번호)

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export const fail = (error, status, message) => json({ error, message }, status);

export async function readBody(request, maxBytes = 20000) {
  const text = await request.text();
  if (text.length > maxBytes) throw new Error("too_large");
  return JSON.parse(text || "{}");
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// 틀린 비밀번호는 IP 하나당 10분에 6번까지 (KV 에 숫자만 기록, 10분 뒤 자동 삭제)
const FAIL_LIMIT = 6;
const FAIL_TTL = 600;

async function failKey(request) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`enssion:${ip}`));
  const hex = Array.from(new Uint8Array(digest).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
  return `fail:${hex}`;
}

// 맞으면 null, 아니면 그대로 돌려줄 오류 응답
export async function checkAdmin(request, env, password) {
  if (!env.ADMIN_PASSWORD) return fail("not_configured", 503, "관리자 비밀번호가 아직 설정되지 않았어요.");
  if (typeof password !== "string" || !password || password.length > 200) return fail("bad_request", 400, "비밀번호를 입력해 주세요.");

  const kv = env.DATA;
  const key = kv ? await failKey(request) : null;
  const count = kv ? Number(await kv.get(key)) || 0 : 0;
  if (count >= FAIL_LIMIT) return fail("too_many", 429, "비밀번호를 여러 번 틀렸어요. 10분 뒤에 다시 시도해 주세요.");

  if (safeEqual(password, String(env.ADMIN_PASSWORD))) return null;

  if (kv) await kv.put(key, String(count + 1), { expirationTtl: FAIL_TTL });
  return fail("wrong_password", 403, "비밀번호가 맞지 않아요.");
}

export const noKv = () => fail("no_storage", 503, "저장 공간(KV)이 아직 연결되지 않았어요. README 의 설정 방법을 확인해 주세요.");
