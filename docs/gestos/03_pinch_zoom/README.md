# Gesto 3: Pellizcar para hacer zoom (pinch)

## Para qué sirve

En una tienda en línea la foto es lo más parecido a tener el producto en la mano. Con este gesto el usuario puede acercar la imagen con dos dedos para ver detalles como la tela o los acabados antes de comprar. Con un doble toque la imagen vuelve a su tamaño normal.

## Cómo funciona

Ionic no trae un componente de zoom, así que lo hicimos con los eventos táctiles del navegador. Al poner dos dedos sobre la imagen (`touchstart`) guardamos la distancia entre ellos. Mientras se mueven (`touchmove`) comparamos la distancia nueva con la inicial y con eso calculamos la escala, que limitamos entre 1x y 3x para que la imagen no se haga diminuta ni enorme. La escala se aplica con `transform: scale()`.

El doble toque lo detectamos midiendo el tiempo entre dos toques seguidos de un solo dedo: si pasan menos de 300 ms, la imagen vuelve a 1x. En el CSS pusimos `touch-action: none` sobre la imagen para que el navegador no haga su propio zoom de página y deje el gesto en nuestras manos.

## Cómo probarlo

Hay que probarlo en un celular, porque con el mouse no se pueden usar dos dedos. En el detalle de un producto, separar dos dedos sobre la foto para acercarla y juntarlos para alejarla. Un doble toque la regresa al tamaño original.

Captura: `captura.png`, en esta misma carpeta.

## Código

### `producto/producto.page.html`

```html
<div
  class="zoom-container"
  (touchstart)="iniciarZoom($event)"
  (touchmove)="moverZoom($event)"
  (touchend)="finalizarZoom($event)"
  (touchcancel)="finalizarZoom($event)"
  (dblclick)="restablecerZoom()"
>
  <img
    class="img-placeholder imagen"
    [class.animando]="!pellizcando()"
    [src]="p.imagen"
    [alt]="p.nombre"
    [style.transform]="'scale(' + escala() + ')'"
    draggable="false"
  />
</div>
<p class="pista">
  {{ escala() > 1 ? 'Doble toque para restablecer' : 'Pellizca la imagen para hacer zoom' }}
</p>
```

### `producto/producto.page.ts`

```ts
const ESCALA_MINIMA = 1;
const ESCALA_MAXIMA = 3;
const INTERVALO_DOBLE_TOQUE = 300;

protected readonly escala = signal(ESCALA_MINIMA);
protected readonly pellizcando = signal(false);
private distanciaInicial = 0;
private escalaInicial = ESCALA_MINIMA;
private huboPellizco = false;
private ultimoToque = 0;

protected iniciarZoom(evento: TouchEvent): void {
  if (evento.touches.length === 2) {
    this.distanciaInicial = this.distancia(evento.touches);
    this.escalaInicial = this.escala();
    this.huboPellizco = true;
    this.pellizcando.set(true);
  }
}

protected moverZoom(evento: TouchEvent): void {
  if (evento.touches.length !== 2 || !this.distanciaInicial) {
    return;
  }
  const escala = (this.escalaInicial * this.distancia(evento.touches)) / this.distanciaInicial;
  this.escala.set(Math.min(ESCALA_MAXIMA, Math.max(ESCALA_MINIMA, escala)));
}

protected finalizarZoom(evento: TouchEvent): void {
  if (evento.touches.length >= 2) {
    return;
  }
  this.distanciaInicial = 0;
  this.pellizcando.set(false);
  if (evento.touches.length === 0) {
    if (!this.huboPellizco) {
      this.detectarDobleToque();
    }
    this.huboPellizco = false;
  }
}

protected restablecerZoom(): void {
  this.escala.set(ESCALA_MINIMA);
}

private detectarDobleToque(): void {
  const ahora = Date.now();
  if (ahora - this.ultimoToque < INTERVALO_DOBLE_TOQUE) {
    this.restablecerZoom();
    this.ultimoToque = 0;
    return;
  }
  this.ultimoToque = ahora;
}

private distancia(toques: TouchList): number {
  return Math.hypot(toques[1].clientX - toques[0].clientX, toques[1].clientY - toques[0].clientY);
}
```

### `producto/producto.page.scss`

```scss
.zoom-container {
  width: 100%;
  max-width: 480px;
  margin: 0 auto 4px;
  overflow: hidden;
  touch-action: none;
  border-radius: var(--tienda-radio);
}

.imagen {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  border-radius: var(--tienda-radio);
  max-width: 480px;
  margin: 0;
  transform-origin: center center;
  user-select: none;
  -webkit-user-drag: none;
  -webkit-touch-callout: none;
}

.imagen.animando {
  transition: transform 0.2s ease-out;
}
```
