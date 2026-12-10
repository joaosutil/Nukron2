import {json, makeCookie} from "../_lib.js";
export async function onRequestPost({request,env}) {
  let body; try { body = await request.json(); } catch { return json({error:"Pedido inválido."},400); }
  if (!env.ADMIN_PASSWORD || !env.AUTH_SECRET) return json({error:"Configure ADMIN_PASSWORD e AUTH_SECRET nas variáveis do Cloudflare."},503);
  const a = String(body.password || ""), b = String(env.ADMIN_PASSWORD);
  let diff = a.length ^ b.length;
  const n = Math.max(a.length,b.length);
  for (let i=0;i<n;i++) diff |= (a.charCodeAt(i)||0) ^ (b.charCodeAt(i)||0);
  if (diff) return json({error:"Senha incorreta."},401);
  return json({ok:true},200,{"Set-Cookie":await makeCookie(env.AUTH_SECRET)});
}
