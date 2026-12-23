# Cómo se mantiene la tienda

- `datos.js`: prendas, precios, tallas y las prendas de la portada (`desfile`). Al cambiar algo, subir el número de `?v=` en `index.html` y `caja/index.html`.
- `herramientas/foto.py`: quita el fondo a una foto nueva.
- `herramientas/vistas.py`: rehace las vistas previas de WhatsApp. `og/tienda.jpg` es una captura de la portada a 1200x630.
- `caja/`: inventario privado. Las cuentas se guardan cifradas en el equipo de quien la usa; aquí no hay costos ni ventas.
- `escenas.js` e `img/e/`: escenarios de la portada. Cada uno tiene dos fotos (A con sol, B sin sol) para pantalla alta (`p`) y ancha (`l`); la página mezcla las dos con la sombra de palma en vivo.
- `herramientas/escenarios/`: scripts del render (Python 3.11 con `bpy`). Una prenda nueva en la portada necesita su escenario: agregarla en `job.py`, renderizar y correr `exporta.py`. Trabajan en `./trabajo/`; ahí va también `abril.ttf`, convertido desde `f/abril.woff2`.
