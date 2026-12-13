import {json, requireAdmin} from "../_lib/auth.js";

export async function onRequestGet(context) {
  const denied = await requireAdmin(context);
  if (denied) return denied;
  try {
    const totalVisits = await context.env.DB.prepare("SELECT COUNT(*) c FROM visits").first();
    const uniqueSessions = await context.env.DB.prepare("SELECT COUNT(DISTINCT session_id) c FROM visits").first();
    const activeNow = await context.env.DB.prepare("SELECT COUNT(DISTINCT session_id) c FROM visits WHERE last_seen >= datetime('now','-5 minutes')").first();
    const totalClicks = await context.env.DB.prepare("SELECT COUNT(*) c FROM clicks").first();
    const perProduct = await context.env.DB.prepare("SELECT product_id, COUNT(*) c FROM clicks GROUP BY product_id ORDER BY c DESC").all();
    return json({
      totalVisits: totalVisits?.c || 0,
      uniqueVisitors: uniqueSessions?.c || 0,
      activeNow: activeNow?.c || 0,
      totalClicks: totalClicks?.c || 0,
      clicksByProduct: perProduct?.results || []
    });
  } catch (e) {
    return json({error:"db error"},500);
  }
}
