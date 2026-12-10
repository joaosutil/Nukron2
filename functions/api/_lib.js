const COOKIE = "nukron_admin";
const enc = new TextEncoder();

function b64url(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/=/g, "").replace(/\\+/g, "-").replace(/\\//g, "_");
}
function unb64url(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), c => c.charCodeAt(0));
}
async function sign(value, secret) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC", hash:"SHA-256"}, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(value)));
}
export async function makeCookie(secret) {
  const payload = b64url(enc.encode(JSON.stringify({exp: Date.now() + 7*24*60*60*1000})));
  const sig = b64url(await sign(payload, secret));
  return `${COOKIE}=${payload}.${sig}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800`;
}
export async function isAdmin(request, secret) {
  if (!secret) return false;
  const raw = request.headers.get("Cookie") || "";
  const part = raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="));
  if (!part) return false;
  const token = part.slice(COOKIE.length+1).split(".");
  if (token.length !== 2) return false;
  try {
    const expected = b64url(await sign(token[0], secret));
    if (expected.length !== token[1].length) return false;
    let diff = 0;
    for (let i=0;i<expected.length;i++) diff |= expected.charCodeAt(i) ^ token[1].charCodeAt(i);
    if (diff) return false;
    const payload = JSON.parse(new TextDecoder().decode(unb64url(token[0])));
    return payload.exp > Date.now();
  } catch { return false; }
}
export function json(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), {status, headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers}});
}
export async function requireAdmin(context) {
  const ok = await isAdmin(context.request, context.env.AUTH_SECRET);
  return ok ? null : json({error:"Não autorizado."}, 401);
}
