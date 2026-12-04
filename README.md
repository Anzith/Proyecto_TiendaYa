# TiendaYa

App móvil de tienda en línea hecha con Ionic, Angular y Capacitor. Permite explorar un catálogo de productos, filtrarlos por categoría, ver su detalle, gestionar un carrito de compras y realizar pedidos.

## Estructura del proyecto

```
Proyecto_TiendaYa/
├── app/                        Código fuente de la app
│   └── src/
│       ├── app/
│       │   ├── models/         Tipos de datos (Producto, ItemCarrito, Pedido)
│       │   ├── services/       Lógica compartida entre pantallas
│       │   ├── components/     Piezas visuales reutilizables (indicador de red)
│       │   ├── pages/          Una carpeta por pantalla
│       │   │   ├── login/
│       │   │   ├── catalogo/
│       │   │   ├── carrito/
│       │   │   ├── producto/
│       │   │   └── pedidos/
│       │   ├── app.component.* Menú lateral y contenedor principal
│       │   └── app.routes.ts   Rutas de navegación
│       ├── theme/              Colores y variables de diseño
│       └── global.scss         Estilos globales
└── docs/                       Documentación del proyecto
```

### `app/`

Contiene todo el código que la app ejecuta.

- **`pages/`**: cada pantalla tiene su carpeta con tres archivos: `.html` (vista), `.ts` (lógica) y `.scss` (estilos).
- **`services/`**: lógica compartida entre pantallas.
  - `TiendaService`: productos, carrito y sesión del usuario.
  - `PedidosService`: crea los pedidos, los guarda en el celular y los envía al servidor cuando hay conexión.
  - `ApiService`: comunicación con el servidor (API de prueba en `jsonplaceholder.typicode.com`).
  - `NetworkService`: estado de la conexión a internet.
  - `AlmacenamientoService`: guarda y lee datos en el celular con Ionic Storage.
- **`components/`**: piezas visuales que se usan fuera de una pantalla concreta. Por ahora, `estado-red`, la barra que avisa si hay o no conexión.
- **`models/`**: define la forma de los datos que usa la app.
- **`app.component.*`**: contiene el menú lateral y el espacio donde se muestra cada pantalla.
- **`app.routes.ts`**: define qué pantalla se abre en cada ruta.

### `docs/`

Contiene la documentación del proyecto: capturas, explicaciones y copias de fragmentos de código para las entregas. El código que la app ejecuta va siempre en `app/`.

## Pantallas

| Pantalla  | Ruta            | Descripción                                                       |
|-----------|-----------------|-------------------------------------------------------------------|
| Login     | `/login`        | Inicio de sesión, acceso con Google o como invitado               |
| Catálogo  | `/catalogo`     | Lista de productos con buscador y filtros por categoría           |
| Producto  | `/producto/:id` | Detalle de un producto                                            |
| Carrito   | `/carrito`      | Productos agregados, cantidades, cupón de descuento y total       |
| Pedidos   | `/pedidos`      | Historial de pedidos y su estado de envío al servidor             |

## Cómo correrla

```bash
cd app
npm install
ionic serve
```

Android:

```bash
cd app
ionic capacitor add android
ionic capacitor run android
```
