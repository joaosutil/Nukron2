import {json} from "../_lib/auth.js";

export async function onRequestPost({request, env}) {
  let body;
  try { body = await request.json(); } catch { return json({error:"invalid"},400); }
  const type = String(body?.type || "");
  const sid = String(body?.sessionId || "").slice(0,64);
  if (!sid) return json({error:"no session"},400);
  try {
    if (type === "view") {
      await env.DB.prepare("INSERT INTO visits (session_id) VALUES (?)").bind(sid).run();
    } else if (type === "heartbeat") {
      await env.DB.prepare("UPDATE visits SET last_seen=datetime('now') WHERE session_id=? AND id=(SELECT MAX(id) FROM visits WHERE session_id=?)").bind(sid,sid).run();
    } else if (type === "click") {
      const pid = String(body?.productId || "").slice(0,64);
      if (!pid) return json({error:"no product"},400);
      await env.DB.prepare("INSERT INTO clicks (session_id, product_id) VALUES (?,?)").bind(sid,pid).run();
    } else {
      return json({error:"unknown type"},400);
    }
    return json({ok:true});
  } catch (e) {
    return json({error:"db error"},500);
  }
}
