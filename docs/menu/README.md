# Menú lateral

El menú lateral es la forma de moverse por toda la app desde cualquier pantalla. En el celular se abre con el botón de tres líneas o deslizando desde el borde izquierdo, y en una tablet se queda fijo a la izquierda.

## Qué tiene

- **Encabezado:** el logo de la tienda, el nombre TiendaYa y un saludo con el nombre del usuario. Si entró como invitado dice "Explorando como invitado".
- **Navegación:** Catálogo, Carrito y Mis pedidos, cada uno con su icono. Al lado del Carrito aparece un contador con la cantidad de productos.
- **Categorías:** Ropa, Tecnología y Hogar. Al tocar una se abre el catálogo ya filtrado por esa categoría.
- **Cuenta:** "Cerrar sesión", que pide confirmación antes de salir, o "Iniciar sesión" si el usuario es invitado.

## Cómo se adapta a la tablet

Usamos `ion-split-pane` con `when="md"`. A partir de 768 px de ancho, que es el tamaño típico de una tablet, el menú deja de ser un panel que se abre y se cierra y queda siempre visible al lado del contenido. Así se aprovecha mejor la pantalla grande sin cambiar nada del código de las pantallas.

## Componentes que usa

`ion-menu`, `ion-split-pane`, `ion-menu-toggle`, `ion-list`, `ion-list-header`, `ion-item`, `ion-icon` e `ion-badge`.

## Archivos

- [app.component.html](app.component.html): la estructura del menú.
- [app.component.ts](app.component.ts): las opciones, los iconos y el cierre de sesión.
- [app.component.scss](app.component.scss): los estilos del encabezado y las opciones.

Capturas: `captura.png` (celular, con el menú abierto) y `captura_tablet.png` (tablet, con el menú fijo).
