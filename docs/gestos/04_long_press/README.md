# Gesto 4: Mantener presionado (long-press)

## Para qué sirve

Desde el catálogo, el usuario puede mantener presionada una tarjeta para ver acciones rápidas del producto: ver el detalle o agregarlo al carrito. Así no tiene que entrar a cada producto para hacer algo simple.

## Cómo funciona

Ionic no tiene un componente de long-press, pero sí `GestureController`, que permite crear gestos propios. A cada tarjeta le creamos un gesto que arranca un temporizador al tocarla. Si el dedo se mantiene quieto 450 ms, se abre el menú (`ion-action-sheet`) y el celular vibra un instante. Si el dedo se mueve más de 10 px (por ejemplo, porque el usuario está haciendo scroll) o se levanta antes, el temporizador se cancela y no pasa nada.

Hubo dos detalles que nos costaron:

- En Android, mantener presionada una imagen abre el menú del sistema ("Descargar imagen") cerca de los 500 ms y cancela el toque. Por eso la imagen de la tarjeta no recibe toques (`pointer-events: none`), bloqueamos ese menú nativo y dejamos nuestro tiempo en 450 ms.
- Al soltar el dedo después del long-press, la tarjeta también recibía un clic normal y abría el detalle. Lo evitamos con la variable `ignorarClick`, que descarta ese clic.

El gesto no se activa sobre el botón "Agregar", porque si no, al soltar se agregaría el producto y además se abriría el menú.

## Cómo probarlo

En el Catálogo, mantener presionada la imagen, el nombre o el precio de un producto durante medio segundo. Se abre un menú con "Ver detalle", "Agregar al carrito" y "Cancelar".

Captura: `captura.png`, en esta misma carpeta.

## Código

### `catalogo/catalogo.page.html`

```html
<ion-card
  class="tarjeta"
  button
  [attr.data-producto-id]="p.id"
  (click)="abrirProducto(p)"
  (contextmenu)="$event.preventDefault()"
>
```

### `catalogo/catalogo.page.ts`

```ts
const DURACION_LONG_PRESS = 450;
const TOLERANCIA_MOVIMIENTO = 10;

effect(() => this.crearGestos(this.tarjetas().map((t) => t.nativeElement)));

private crearGestos(elementos: HTMLElement[]): void {
  this.destruirGestos();
  this.gestosActivos = elementos.map((elemento) => {
    const gesto = this.gestos.create({
      el: elemento,
      gestureName: 'long-press-producto',
      threshold: 0,
      passive: true,
      onStart: (detalle) => this.iniciarLongPress(elemento, detalle.event),
      onMove: (detalle) => {
        if (Math.abs(detalle.deltaX) > TOLERANCIA_MOVIMIENTO || Math.abs(detalle.deltaY) > TOLERANCIA_MOVIMIENTO) {
          this.cancelarLongPress();
        }
      },
      onEnd: () => this.cancelarLongPress(),
    });
    gesto.enable(true);
    return gesto;
  });
}

private iniciarLongPress(elemento: HTMLElement, evento: UIEvent): void {
  this.cancelarLongPress();
  if ((evento.target as HTMLElement | null)?.closest('ion-button')) {
    return;
  }
  const producto = this.productosFiltrados().find((p) => String(p.id) === elemento.dataset['productoId']);
  if (!producto) {
    return;
  }
  this.temporizador = setTimeout(() => {
    this.temporizador = undefined;
    this.ignorarClick = true;
    setTimeout(() => (this.ignorarClick = false), 800);
    navigator.vibrate?.(30);
    void this.mostrarMenuContextual(producto);
  }, DURACION_LONG_PRESS);
}

private cancelarLongPress(): void {
  clearTimeout(this.temporizador);
  this.temporizador = undefined;
}

private destruirGestos(): void {
  this.cancelarLongPress();
  this.gestosActivos.forEach((g) => g.destroy());
  this.gestosActivos = [];
}

private async mostrarMenuContextual(producto: Producto): Promise<void> {
  const menu = await this.opciones.create({
    header: producto.nombre,
    subHeader: `$ ${producto.precio.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
    buttons: [
      { text: 'Ver detalle', icon: 'eye-outline', handler: () => this.router.navigate(['/producto', producto.id]) },
      {
        text: 'Agregar al carrito',
        icon: 'cart-outline',
        handler: () => {
          this.tienda.agregarAlCarrito(producto);
          void this.avisar(`${producto.nombre} agregado al carrito`, 1200);
        },
      },
      { text: 'Cancelar', icon: 'close', role: 'cancel' },
    ],
  });
  await menu.present();
}

protected abrirProducto(producto: Producto): void {
  if (this.ignorarClick) {
    this.ignorarClick = false;
    return;
  }
  this.router.navigate(['/producto', producto.id]);
}
```

### `catalogo/catalogo.page.scss`

```scss
.tarjeta {
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  user-select: none;

  img {
    pointer-events: none;
  }
}
```
