# Módulo de conectividad de TiendaYa

En esta entrega le agregamos a TiendaYa la capacidad de funcionar sin internet. La app detecta cuándo se pierde la conexión, guarda en el celular los pedidos que el usuario hace mientras tanto y los envía solos al servidor cuando vuelve la señal. El usuario no tiene que repetir nada ni preocuparse por si su compra se perdió.

## Diagrama de flujo

![Diagrama de flujo](diagrama_flujo.svg)

El recorrido empieza cuando el usuario toca "Continuar al pago" en el carrito. La app crea el pedido y revisa si hay conexión.

- **Si hay internet**, el pedido se envía al servidor en ese momento y queda marcado como sincronizado.
- **Si no hay internet**, el pedido se guarda en el celular como pendiente y le avisamos al usuario con el mensaje "Estás sin conexión, tus datos se guardarán localmente". Mientras tanto, arriba de la pantalla se ve la barra roja de "Sin conexión".

Cuando el celular recupera la conexión, el plugin de red lo detecta y la app envía uno por uno los pedidos que estaban pendientes. Cada pedido que llega bien pasa a sincronizado, y al final se avisa cuántos se enviaron.

## Capturas

| Captura | Qué muestra |
|---------|-------------|
| `captura_con_conexion.png` | La app con internet y el indicador "En línea" |
| `captura_sin_conexion.png` | La app en modo avión con la barra "Sin conexión" |
| `captura_mensaje_offline.png` | El aviso que aparece al hacer un pedido sin internet |
| `captura_pedido_pendiente.png` | "Mis pedidos" con un pedido en estado Pendiente |
| `captura_sincronizacion.png` | El pedido ya Sincronizado después de reconectar |

## Código comentado

Estos son los archivos del módulo. Todos tienen comentarios que explican qué hace cada parte y por qué.

| Archivo | Qué hace |
|---------|----------|
| `services/network.service.ts` | Detecta si hay internet y avisa al resto de la app cuando cambia |
| `components/estado-red/` | La barra que muestra "En línea" o "Sin conexión" |
| `services/almacenamiento.service.ts` | Guarda y lee datos en el celular con Ionic Storage |
| `services/pedidos.service.ts` | Crea los pedidos, los guarda y los sincroniza al reconectar |
| `services/api.service.ts` | Envía los pedidos al servidor |
| `models/pedido.ts` | Define cómo es un pedido y sus estados |

Todos están dentro de `app/src/app/`. Las copias de cada parte están en las carpetas `detector_red/` y `modo_offline/`.

## Decisiones de diseño

Lo primero fue decidir qué dato tenía sentido guardar sin conexión. Elegimos los pedidos porque es justo el momento en que perder información le duele al usuario: si alguien arma su carrito, toca "pagar" y la compra desaparece por falta de señal, lo más probable es que no vuelva a intentarlo. Además, un pedido tiene un ciclo muy claro (se crea, espera y se envía), y eso nos permitió mostrarle al usuario en qué estado está cada uno con las etiquetas "Pendiente" y "Sincronizado" en la pantalla de Mis pedidos.

Para detectar la conexión usamos `@capacitor/network`, que en el celular consulta directamente al sistema operativo y en el navegador usa los eventos del propio navegador, así que pudimos probarlo en los dos lados con el mismo código. Toda la lógica quedó en un solo servicio, `NetworkService`, que guarda el estado en señales de Angular (`conectado` y `tipoConexion`). Así ninguna pantalla tiene que hablar con el plugin: solo leen la señal, y cuando cambia, Angular actualiza lo que haga falta. El indicador lo pusimos en `app.component.html`, encima de todas las pantallas, para que el usuario lo vea esté donde esté.

Para guardar los datos elegimos `@ionic/storage` en lugar de `localStorage`. La diferencia importante es que Ionic Storage trabaja de forma asíncrona, así que no congela la app mientras guarda, y por debajo usa IndexedDB, que aguanta mucho más espacio y guarda los objetos tal cual, sin tener que convertirlos a texto a mano. Los pedidos se guardan cada vez que cambian, no solo cuando no hay conexión. Así, aunque el usuario cierre la app con pedidos pendientes, al abrirla de nuevo siguen ahí.

La sincronización es automática: cuando `NetworkService` avisa que volvió la conexión, `PedidosService` recorre los pedidos pendientes y los envía uno por uno. Si alguno falla, por ejemplo porque la señal es inestable, ese pedido se queda pendiente y se vuelve a intentar en la siguiente reconexión, sin afectar a los demás. También evitamos que corran dos sincronizaciones al mismo tiempo para no enviar un pedido dos veces. Como no tenemos un servidor propio, usamos JSONPlaceholder, una API pública de prueba que recibe los pedidos y responde como lo haría un servidor real. Eso hace que la sincronización dependa de verdad de tener internet, y que si mañana tenemos un servidor propio solo haya que cambiar `ApiService`.

## Pruebas

Probamos el módulo en el navegador, simulando la falta de internet desde las herramientas de desarrollador (pestaña Network, opción Offline), y en un celular real activando y desactivando el modo avión.

<!-- Completar después de la prueba en el celular: qué funcionó, si algo falló, qué error salió y cómo se intentó resolver. -->
