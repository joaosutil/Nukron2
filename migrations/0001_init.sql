CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Geral',
  emoji TEXT DEFAULT '🛍️',
  price REAL NOT NULL DEFAULT 0,
  old_price REAL DEFAULT 0,
  link TEXT NOT NULL DEFAULT '',
  rating REAL DEFAULT 4.8,
  reviews INTEGER DEFAULT 0,
  hot INTEGER DEFAULT 0,
  image_data TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT OR IGNORE INTO settings (key,value) VALUES ('hero_title','Os achadinhos mais úteis em um só lugar'),('hero_subtitle','Curadoria diária de produtos que facilitam a sua vida, com os melhores preços.'),('announcement','Achadinhos úteis, escolhidos com carinho. Novas descobertas toda semana.');

INSERT OR IGNORE INTO products (id,name,description,category,emoji,price,old_price,link,rating,reviews,hot,image_data,sort_order) VALUES ('p1','Mini Processador de Alimentos Elétrico USB','Tritura alho, cebola e temperos em segundos. Recarregável por USB e fácil de lavar.','Cozinha','🧄','39.9','69.9','https://seulink.com/1','4.7','2310','1','','0');

INSERT OR IGNORE INTO products (id,name,description,category,emoji,price,old_price,link,rating,reviews,hot,image_data,sort_order) VALUES ('p2','Organizador Dobrável para Gaveta (kit 6 peças)','Mantém tudo no lugar. Kit com 6 divisórias ajustáveis.','Casa','🗂️','27.9','49.9','https://seulink.com/2','4.8','1540','0','','1');

INSERT OR IGNORE INTO products (id,name,description,category,emoji,price,old_price,link,rating,reviews,hot,image_data,sort_order) VALUES ('p3','Fone Bluetooth com Cancelamento de Ruído','Som potente, bateria para o dia todo e microfone embutido.','Tecnologia','🎧','89.9','159.9','https://seulink.com/3','4.6','5820','1','','2');

INSERT OR IGNORE INTO products (id,name,description,category,emoji,price,old_price,link,rating,reviews,hot,image_data,sort_order) VALUES ('p4','Luminária LED Recarregável de Mesa','3 níveis de brilho, bateria recarregável e design compacto.','Casa','💡','54.9','89.9','https://seulink.com/4','4.7','980','0','','3');

INSERT OR IGNORE INTO products (id,name,description,category,emoji,price,old_price,link,rating,reviews,hot,image_data,sort_order) VALUES ('p5','Garrafa Térmica Inox 1L com Display de Temperatura','Mantém gelado por 24h e quente por 12h. Display digital de temperatura.','Cozinha','🥤','49.9','79.9','https://seulink.com/5','4.9','3120','1','','4');

INSERT OR IGNORE INTO products (id,name,description,category,emoji,price,old_price,link,rating,reviews,hot,image_data,sort_order) VALUES ('p6','Suporte Veicular Magnético para Celular','Fixação firme com ímã forte e giro de 360°.','Automotivo','🚗','19.9','39.9','https://seulink.com/6','4.5','7400','0','','5');

INSERT OR IGNORE INTO products (id,name,description,category,emoji,price,old_price,link,rating,reviews,hot,image_data,sort_order) VALUES ('p7','Carregador Portátil 10.000mAh Slim','Fino e leve, carrega o celular até 2 vezes.','Tecnologia','🔋','69.9','119.9','https://seulink.com/7','4.7','4210','0','','6');

INSERT OR IGNORE INTO products (id,name,description,category,emoji,price,old_price,link,rating,reviews,hot,image_data,sort_order) VALUES ('p8','Mop Giratório com Balde e Centrífuga','Limpeza prática sem esforço, com centrífuga integrada.','Casa','🧹','99.9','179.9','https://seulink.com/8','4.6','2670','1','','7');
