import {json, requireAdmin} from "../_lib/auth.js";

const DEFAULT = {"hero":{"t":"Os achadinhos mais úteis em um só lugar","s":"Curadoria diária de produtos que facilitam a sua vida, com os melhores preços."},"items":[{"id":"p1","n":"Mini Processador de Alimentos Elétrico USB","c":"Cozinha","e":"🧄","d":"Tritura alho, cebola e temperos em segundos. Recarregável por USB e fácil de lavar.","p":39.9,"o":69.9,"r":4.7,"v":2310,"l":"https://seulink.com/1","hot":1},{"id":"p2","n":"Organizador Dobrável para Gaveta (kit 6 peças)","c":"Casa","e":"🗂️","d":"Mantém tudo no lugar. Kit com 6 divisórias ajustáveis.","p":27.9,"o":49.9,"r":4.8,"v":1540,"l":"https://seulink.com/2"},{"id":"p3","n":"Fone Bluetooth com Cancelamento de Ruído","c":"Tecnologia","e":"🎧","d":"Som potente, bateria para o dia todo e microfone embutido.","p":89.9,"o":159.9,"r":4.6,"v":5820,"l":"https://seulink.com/3","hot":1},{"id":"p4","n":"Luminária LED Recarregável de Mesa","c":"Casa","e":"💡","d":"3 níveis de brilho, bateria recarregável e design compacto.","p":54.9,"o":89.9,"r":4.7,"v":980,"l":"https://seulink.com/4"},{"id":"p5","n":"Garrafa Térmica Inox 1L com Display de Temperatura","c":"Cozinha","e":"🥤","d":"Mantém gelado por 24h e quente por 12h. Display digital de temperatura.","p":49.9,"o":79.9,"r":4.9,"v":3120,"l":"https://seulink.com/5","hot":1},{"id":"p6","n":"Suporte Veicular Magnético para Celular","c":"Automotivo","e":"🚗","d":"Fixação firme com ímã forte e giro de 360°.","p":19.9,"o":39.9,"r":4.5,"v":7400,"l":"https://seulink.com/6"},{"id":"p7","n":"Carregador Portátil 10.000mAh Slim","c":"Tecnologia","e":"🔋","d":"Fino e leve, carrega o celular até 2 vezes.","p":69.9,"o":119.9,"r":4.7,"v":4210,"l":"https://seulink.com/7"},{"id":"p8","n":"Mop Giratório com Balde e Centrífuga","c":"Casa","e":"🧹","d":"Limpeza prática sem esforço, com centrífuga integrada.","p":99.9,"o":179.9,"r":4.6,"v":2670,"l":"https://seulink.com/8","hot":1}]};

export async function onRequestGet({env}) {
  try {
    const row = await env.DB.prepare("SELECT payload FROM site_content WHERE id = 1").first();
    const data = row?.payload ? JSON.parse(row.payload) : DEFAULT;
    return json({data});
  } catch (e) {
    return json({error:"Banco de dados não configurado. Execute schema.sql e conecte o binding DB."},500);
  }
}

export async function onRequestPut(context) {
  const denied = await requireAdmin(context);
  if (denied) return denied;
  let data;
  try { data = await context.request.json(); } catch { return json({error:"Conteúdo inválido."},400); }
  if (!data || !data.hero || !Array.isArray(data.items) || data.items.length > 500) return json({error:"Estrutura de catálogo inválida."},400);
  if (JSON.stringify(data).length > 4_000_000) return json({error:"Catálogo muito grande. Reduza o tamanho das imagens."},413);
  for (const item of data.items) {
    if (!item.id || !item.n || !Number.isFinite(Number(item.p)) || Number(item.p) <= 0) return json({error:"Um produto possui dados obrigatórios inválidos."},400);
    if (item.l && !/^https:\/\//i.test(item.l)) return json({error:"Todos os links devem usar HTTPS."},400);
  }
  try {
    await context.env.DB.prepare("INSERT INTO site_content (id, payload, updated_at) VALUES (1, ?, datetime('now')) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload, updated_at=datetime('now')").bind(JSON.stringify(data)).run();
    return json({ok:true});
  } catch (e) {
    return json({error:"Não foi possível salvar no banco de dados. Confira o binding DB."},500);
  }
}
