const COOKIE = "nukron_admin";
const encoder = new TextEncoder();

function b64url(bytes) {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromB64url(s) {
  const padded = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
async function hmac(secret, value) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign","verify"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}
export async function createSession(env) {
  const payload = b64url(encoder.encode(JSON.stringify({exp: Date.now() + 7*24*60*60*1000, aud:"nukron-admin"})));
  const sig = b64url(await hmac(env.SESSION_SECRET, payload));
  return `${payload}.${sig}`;
}
export async function validSession(request, env) {
  const cookie = request.headers.get("Cookie") || "";
  const token = cookie.split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="))?.slice(COOKIE.length+1);
  if (!token || !env.SESSION_SECRET) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  try {
    const expected = b64url(await hmac(env.SESSION_SECRET, payload));
    if (expected.length !== signature.length) return false;
    let mismatch = 0;
    for (let i=0;i<expected.length;i++) mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
    if (mismatch) return false;
    const data = JSON.parse(new TextDecoder().decode(fromB64url(payload)));
    return data.aud === "nukron-admin" && data.exp > Date.now();
  } catch { return false; }
}
export function sessionCookie(token, maxAge=604800) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}
export function clearCookie() {
  return `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}
export function json(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), {status, headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...headers}});
}
export async function requireAdmin(context) {
  if (!await validSession(context.request, context.env)) return json({error:"Sessão expirada. Entre novamente."},401);
  return null;
}
