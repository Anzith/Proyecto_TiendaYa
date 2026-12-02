# Interfaces

Estas son las tres pantallas principales de TiendaYa. En cada carpeta está el HTML de la pantalla y una captura de la app funcionando (`captura.png`).

| Pantalla | Componentes de la lista que usa | Código |
|----------|---------------------------------|--------|
| Catálogo | `ion-card`, `ion-refresher`, `ion-menu` | [catalogo.page.html](01_catalogo/catalogo.page.html) |
| Carrito  | `ion-list`, `ion-item-sliding`, `ion-card` | [carrito.page.html](02_carrito/carrito.page.html) |
| Producto | `ion-card`, `ion-list`, `ion-fab` | [producto.page.html](03_producto/producto.page.html) |

## Catálogo

Es la pantalla que el usuario ve apenas entra. Los productos aparecen en tarjetas (`ion-card`) de dos en dos, con su foto, nombre, precio y un botón para agregarlos al carrito. Arriba hay un buscador y unos filtros por categoría (Todo, Ropa, Tecnología y Hogar) que cambian la lista al instante. Arrastrando hacia abajo se recarga el catálogo (`ion-refresher`), y el botón de la esquina abre el menú lateral (`ion-menu`). También usa `ion-searchbar`, `ion-chip` e `ion-grid`.

## Carrito

Muestra en una lista (`ion-list`) lo que el usuario fue agregando. Cada producto se puede quitar deslizándolo hacia la izquierda (`ion-item-sliding`) y la cantidad se cambia con los botones de menos y más. Más abajo hay un campo para cupones de descuento, y al final una tarjeta (`ion-card`) con el resumen: subtotal, envío, ITBIS y total.

## Producto

Es el detalle de un producto. La foto se puede ampliar con dos dedos. Debajo hay una tarjeta (`ion-card`) con el nombre, el precio y la descripción, y una lista (`ion-list`) con la categoría, la variante y el costo de envío. Un botón flotante (`ion-fab`) lleva directo al carrito y muestra cuántos productos hay en él.

## Diseño

Quisimos que las tres pantallas se sintieran parte de la misma app. Todas usan la misma paleta en blanco, negro y grises, bordes redondeados de 10 px, títulos y precios en negrita y el mismo formato de precio (`$ 1,250.00`). Los colores y medidas están definidos una sola vez en `app/src/theme/variables.scss`, así que un cambio ahí se ve en toda la app.
