// ===== DATOS DE LA TIENDA: aquí se cambian prendas, precios y tallas =====
// k: clave corta (nombre de la foto) · n: nombre · d: detalle · p: precio (null = consultar)
// t: tallas en las que se puede filtrar · tt: talla como la escribió Ana · c: tipo
// col: colores de fondo que le quedan bien, en orden · giro: cuántos cuadros tiene su 360°
// Para marcar algo vendido: agrega  vendido:true
window.TIENDA = {
  whatsapp: '50762115057',
  ropa: [
    {k:'satinado',  n:'Vestido satinado', d:'Nuevo. Le queda a una S de cintura.', p:10, t:['M','S'], tt:'M', c:'Vestidos', col:['naranja','rosa','mostaza']},
    {k:'cuadros',   n:'Falda de cuadros', d:'Nueva.', p:6, t:['L'], tt:'L', c:'Faldas', col:['rosa','celeste','mostaza'], giro:41},
    {k:'camisero',  n:'Vestido negro camisero', d:'H&M. Usado una sola vez.', p:12, t:['S'], tt:'S', c:'Vestidos', col:['mostaza','lila','celeste']},
    {k:'tul',       n:'Falda negra de terciopelo y tul', d:'Poco uso. Cintura elástica, sin zíper.', p:10, t:['M'], tt:'M', c:'Faldas', col:['lila','rosa','naranja'], giro:40},
    {k:'cachemir',  n:'Vestido estampado', d:'Usado.', p:8, t:['L'], tt:'L', c:'Vestidos', col:['rojo','celeste','rosa']},
    {k:'polka',     n:'Blusa de polka dots', d:'Nueva.', p:8, t:['S'], tt:'S', c:'Blusas', col:['rosa','celeste','rojo']},
    {k:'jean',      n:'Falda de jean', d:'Cintura elástica.', p:10, t:['S'], tt:'S', c:'Faldas', col:['naranja','mostaza','rosa']},
    {k:'terciopelo',n:'Vestido de terciopelo', d:'Manga larga.', p:10, t:['L','XL'], tt:'L-XL', c:'Vestidos', col:['rojo','celeste','lila'], giro:40},
    {k:'floreado',  n:'Vestido floreado negro', d:'Usado dos veces. Comprado en Madrid.', p:10, t:['XS'], tt:'XS', c:'Vestidos', col:['celeste','mostaza','rosa']},
    {k:'blazer',    n:'Blazer de lino', d:'Tela lino olán.', p:6, t:['S','M'], tt:'S-M', c:'Más', col:['mostaza','rosa','celeste']},
    {k:'negro',     n:'Vestido negro', d:'Rebajado.', p:7, t:['XS'], tt:'XS', c:'Vestidos', col:['lila','rosa','naranja']},
    {k:'blusita',   n:'Blusita estampada', d:'Manga larga con lazos al frente.', p:5, t:['S'], tt:'S', c:'Blusas', col:['celeste','mostaza','rosa']},
    {k:'estampado', n:'Vestido estampado manga larga', d:'Nuevo.', p:15, t:['42'], tt:'42', c:'Vestidos', col:['mostaza','rosa','celeste'], giro:40},
    {k:'gala',      n:'Vestido largo negro de gala', d:'Se lleva con chal o de un hombro. Pedrería en la cintura.', p:null, t:[], tt:'', c:'Vestidos', col:['rosa','naranja','rojo']},
    {k:'blusa',     n:'Blusa cuello cuadrado', d:'H&M.', p:5, t:['L'], tt:'L', c:'Blusas', col:['naranja','lila','mostaza']},
    {k:'camison',   n:'Camisón de cuadros', d:'Nuevo, Universal Thread. Con una correa le queda a una M y una L.', p:7, t:['XXL','M','L'], tt:'XXL', c:'Vestidos', col:['lila','rojo','rosa']},
    {k:'zapatos',   n:'Zapatos planos de ballet', d:'Con hebilla ancha.', p:15, t:['38-39'], tt:'38-39', c:'Más', col:['rosa','naranja','lila']},
    {k:'marron',    n:'Vestido marrón', d:'Tirantes anchos.', p:null, t:['XS'], tt:'XS', c:'Vestidos', col:['celeste','lila','mostaza']},
  ],
  // El desfile de arriba: una prenda por escena, con su palabra grande y su color
  desfile: [
    {k:'cuadros', w:'Ana', col:'rosa'},
    {k:'satinado', w:'Brillo', col:'naranja'},
    {k:'tul', w:'Tul', col:'lila'},
    {k:'estampado', w:'Vuelo', col:'mostaza'},
    {k:'terciopelo', w:'Noche', col:'rojo'},
  ],
  // Combinador: ancho de cada pieza y dónde se juntan (en unidades de cintura)
  arriba: [{k:'polka', a:238, y:10}, {k:'blusita', a:246, y:27}, {k:'blusa', a:204, y:55}],
  abajo:  [{k:'jean', a:272}, {k:'cuadros', a:284}, {k:'tul', a:300}],
};
