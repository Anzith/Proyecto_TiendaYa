# Gesto 2: Arrastrar para actualizar (pull-to-refresh)

## Para qué sirve

Permite recargar el catálogo sin salir de la pantalla ni buscar un botón de actualizar. Es el mismo gesto que la gente ya usa en apps como Instagram o el correo, así que no hay que explicarlo.

## Cómo funciona

Usamos `ion-refresher`, que Ionic ya trae preparado para este gesto. Cuando el usuario arrastra hacia abajo estando arriba del todo, se llama a `actualizarCatalogo()`, que pide los productos otra vez al servicio de la tienda. Mientras carga se ve un indicador girando, y al terminar se avisa con un mensaje corto. El `finally` se asegura de cerrar el indicador aunque algo falle, para que no se quede girando para siempre.

## Cómo probarlo

En el Catálogo, con la lista arriba del todo, arrastrar hacia abajo y soltar. Aparece el indicador, los productos cambian de orden y sale el aviso "Catálogo actualizado".

Captura: `captura.png`, en esta misma carpeta.

## Código

### `catalogo/catalogo.page.html`

```html
<ion-refresher slot="fixed" (ionRefresh)="actualizarCatalogo($any($event))">
  <ion-refresher-content
    pullingText="Desliza para actualizar"
    refreshingSpinner="circles"
    refreshingText="Actualizando productos..."
  ></ion-refresher-content>
</ion-refresher>
```

### `catalogo/catalogo.page.ts`

```ts
protected async actualizarCatalogo(evento: RefresherCustomEvent): Promise<void> {
  try {
    await this.tienda.recargarProductos();
    await this.avisar('Catálogo actualizado', 1500);
  } catch {
    await this.avisar('No se pudo actualizar el catálogo', 2000);
  } finally {
    await evento.target.complete();
  }
}
```
