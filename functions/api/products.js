import {json, requireAdmin} from "./_lib.js";

export async function onRequestGet({env}) {
  const [products, settings] = await Promise.all([
    env.DB.prepare("SELECT id,name,description,category,emoji,price,old_price AS oldPrice,link,rating,reviews,hot,image_data AS image,sort_order AS sortOrder FROM products ORDER BY sort_order ASC, created_at DESC").all(),
    env.DB.prepare("SELECT key,value FROM settings").all()
  ]);
  const config = Object.fromEntries((settings.results || []).map(x=>[x.key,x.value]));
  return json({
    products: products.results || [],
    settings: {
      heroTitle: config.hero_title || "Achadinhos que fazem sentido para o seu dia.",
      heroSubtitle: config.hero_subtitle || "Uma seleção esperta de produtos úteis, bonitos e com preço que vale a pena.",
      announcement: config.announcement || "Achadinhos úteis, escolhidos com carinho. Novas descobertas toda semana."
    }
  }, 200, {"Cache-Control":"public, max-age=30, s-maxage=60"});
}

export async function onRequestPost(context) {
  const denied = await requireAdmin(context); if (denied) return denied;
  let p; try { p = await context.request.json(); } catch { return json({error:"JSON inválido."},400); }
  if (!p.name || !Number(p.price) || !/^https:\/\//i.test(p.link || "")) return json({error:"Informe nome, preço e link HTTPS válido."},400);
  const id = p.id || crypto.randomUUID();
  await context.env.DB.prepare(`INSERT INTO products (id,name,description,category,emoji,price,old_price,link,rating,reviews,hot,image_data,sort_order,updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET name=excluded.name,description=excluded.description,category=excluded.category,emoji=excluded.emoji,price=excluded.price,old_price=excluded.old_price,link=excluded.link,rating=excluded.rating,reviews=excluded.reviews,hot=excluded.hot,image_data=excluded.image_data,sort_order=excluded.sort_order,updated_at=CURRENT_TIMESTAMP`)
    .bind(id,p.name,p.description||"",p.category||"Geral",p.emoji||"🛍️",Number(p.price),Number(p.oldPrice)||0,p.link,Math.min(5,Math.max(0,Number(p.rating)||4.8)),Math.max(0,Math.round(Number(p.reviews)||0)),p.hot?1:0,p.image||"",Number(p.sortOrder)||0).run();
  return json({ok:true,id});
}

export async function onRequestPut(context) {
  const denied = await requireAdmin(context); if (denied) return denied;
  let p; try { p = await context.request.json(); } catch { return json({error:"JSON inválido."},400); }
  const pairs = [["hero_title",p.heroTitle],["hero_subtitle",p.heroSubtitle],["announcement",p.announcement]];
  for (const [key,value] of pairs) if (value !== undefined) {
    await context.env.DB.prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(key,String(value)).run();
  }
  return json({ok:true});
}

export async function onRequestDelete(context) {
  const denied = await requireAdmin(context); if (denied) return denied;
  let p; try { p = await context.request.json(); } catch { return json({error:"JSON inválido."},400); }
  if (!p.id) return json({error:"ID ausente."},400);
  await context.env.DB.prepare("DELETE FROM products WHERE id=?").bind(p.id).run();
  return json({ok:true});
}
