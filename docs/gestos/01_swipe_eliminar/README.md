# Gesto 1: Deslizar para eliminar (swipe)

## Para qué sirve

Lo pusimos en el carrito para que el usuario pueda sacar un producto con un movimiento rápido del dedo, sin tener que buscar un botón pequeño. Como es fácil deslizar sin querer, al eliminar aparece un aviso con la opción "Deshacer" que devuelve el producto a su lugar.

## Cómo funciona

Cada producto del carrito está dentro de un `ion-item-sliding`. Al deslizarlo hacia la izquierda aparece detrás un botón rojo de "Eliminar" (`ion-item-option`). Ese botón llama al mismo método `eliminar()` que usa el botón normal de la tarjeta, así que los dos caminos se comportan igual y los dos permiten deshacer.

## Cómo probarlo

En la pantalla Carrito, deslizar cualquier producto hacia la izquierda y tocar "Eliminar". Abajo aparece el aviso con "Deshacer".

Captura: `captura.png`, en esta misma carpeta.

## Código

### `carrito/carrito.page.html`

```html
<ion-item-sliding>
  <ion-item class="item">
    <ion-thumbnail slot="start">
      <img class="img-placeholder" [src]="item.producto.imagen" [alt]="item.producto.nombre" />
    </ion-thumbnail>
    <ion-label>
      <h2>{{ item.producto.nombre }}</h2>
      <p>{{ item.producto.variante }}</p>
      <h3 class="precio">$ {{ item.producto.precio * item.cantidad | number: '1.2-2' }}</h3>
    </ion-label>
    <div class="acciones" slot="end">
      <ion-button fill="clear" size="small" color="medium" (click)="eliminar(item)">
        <ion-icon slot="start" name="trash-outline"></ion-icon>
        Eliminar
      </ion-button>
      <div class="cantidad">
        <button (click)="tienda.cambiarCantidad(item.producto.id, -1)" [disabled]="item.cantidad <= 1" aria-label="Restar">
          <ion-icon name="remove"></ion-icon>
        </button>
        <span>{{ item.cantidad }}</span>
        <button (click)="tienda.cambiarCantidad(item.producto.id, 1)" aria-label="Sumar">
          <ion-icon name="add"></ion-icon>
        </button>
      </div>
    </div>
  </ion-item>
  <ion-item-options side="end">
    <ion-item-option color="danger" (click)="eliminar(item)">
      <ion-icon slot="start" name="trash-outline"></ion-icon>
      Eliminar
    </ion-item-option>
  </ion-item-options>
</ion-item-sliding>
```

### `carrito/carrito.page.ts`

```ts
protected async eliminar(item: ItemCarrito): Promise<void> {
  const eliminado = this.tienda.eliminarDelCarrito(item.producto.id);
  if (!eliminado) {
    return;
  }
  await this.toast.dismiss().catch(() => undefined);
  const aviso = await this.toast.create({
    message: `${item.producto.nombre} eliminado`,
    duration: 3000,
    position: 'bottom',
    positionAnchor: 'pie-carrito',
    buttons: [
      {
        text: 'Deshacer',
        role: 'cancel',
        handler: () => this.tienda.restaurarEnCarrito(eliminado.item, eliminado.posicion),
      },
    ],
  });
  await aviso.present();
}
```
