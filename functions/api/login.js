import {createSession, sessionCookie, json} from "../_lib/auth.js";

export async function onRequestPost({request, env}) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) return json({error:"Configure ADMIN_PASSWORD e SESSION_SECRET nas variáveis do Cloudflare."},500);
  let body;
  try { body = await request.json(); } catch { return json({error:"Requisição inválida."},400); }
  const supplied = String(body.password || "");
  const expected = String(env.ADMIN_PASSWORD);
  // Constant-time comparison for equal-length strings.
  let diff = supplied.length ^ expected.length;
  const max = Math.max(supplied.length, expected.length);
  for (let i=0;i<max;i++) diff |= (supplied.charCodeAt(i)||0) ^ (expected.charCodeAt(i)||0);
  if (diff !== 0) return json({error:"Senha incorreta."},401);
  const token = await createSession(env);
  return json({ok:true},200,{"Set-Cookie":sessionCookie(token)});
}
