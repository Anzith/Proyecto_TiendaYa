import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Categoria, ItemCarrito, Producto } from '../models/producto';
import { AlmacenamientoService } from './almacenamiento.service';

// Nombre con el que se guarda el carrito en Ionic Storage.
const CLAVE_CARRITO = 'carrito';

// Lo que se guarda del carrito: los productos y el cupón aplicado.
interface CarritoGuardado {
  items: ItemCarrito[];
  descuento: number;
}

@Injectable({ providedIn: 'root' })
export class TiendaService {
  readonly categorias: Categoria[] = ['Ropa', 'Tecnología', 'Hogar'];
  readonly costoEnvio = 150;

  private readonly productosBase: Producto[] = [
    { id: 1, nombre: 'Camiseta básica', precio: 450, categoria: 'Ropa', variante: 'Talla M · Negro', imagen: 'https://picsum.photos/seed/camiseta/600/600', descripcion: 'Camiseta de algodón 100% con corte regular.' },
    { id: 2, nombre: 'Audífonos BT', precio: 1250, categoria: 'Tecnología', variante: 'Color: Blanco', imagen: 'https://picsum.photos/seed/audifonos/600/600', descripcion: 'Audífonos inalámbricos con 20 horas de batería.' },
    { id: 3, nombre: 'Lámpara LED', precio: 890, categoria: 'Hogar', variante: 'Luz cálida', imagen: 'https://picsum.photos/seed/lampara/600/600', descripcion: 'Lámpara de escritorio regulable con carga USB.' },
    { id: 4, nombre: 'Mochila urbana', precio: 1100, categoria: 'Ropa', variante: 'Color: Gris', imagen: 'https://picsum.photos/seed/mochila/600/600', descripcion: 'Mochila resistente al agua con compartimento para laptop.' },
    { id: 5, nombre: 'Reloj deportivo', precio: 3200, categoria: 'Tecnología', variante: 'Correa negra', imagen: 'https://picsum.photos/seed/reloj/600/600', descripcion: 'Reloj con GPS y monitor de ritmo cardíaco.' },
    { id: 6, nombre: 'Taza térmica', precio: 380, categoria: 'Hogar', variante: '350 ml', imagen: 'https://picsum.photos/seed/taza/600/600', descripcion: 'Mantiene tus bebidas calientes por 6 horas.' },
    { id: 7, nombre: 'Jeans slim', precio: 1650, categoria: 'Ropa', variante: 'Talla 32 · Azul', imagen: 'https://picsum.photos/seed/jeans/600/600', descripcion: 'Jeans de mezclilla elástica con corte slim.' },
    { id: 8, nombre: 'Bocina portátil', precio: 1900, categoria: 'Tecnología', variante: 'Color: Negro', imagen: 'https://picsum.photos/seed/bocina/600/600', descripcion: 'Bocina Bluetooth resistente al agua.' },
  ];

  private readonly cupones: Record<string, number> = { TIENDAYA10: 0.1 };

  readonly usuario = signal<string | null>(null);
  readonly productos = signal<Producto[]>([...this.productosBase]);
  readonly carrito = signal<ItemCarrito[]>([]);
  readonly descuento = signal(0);

  readonly cantidadCarrito = computed(() => this.carrito().reduce((t, i) => t + i.cantidad, 0));
  readonly subtotal = computed(() => this.carrito().reduce((t, i) => t + i.producto.precio * i.cantidad, 0));
  readonly montoDescuento = computed(() => this.subtotal() * this.descuento());
  readonly envio = computed(() => (this.carrito().length ? this.costoEnvio : 0));
  readonly total = computed(() => this.subtotal() - this.montoDescuento() + this.envio());

  private readonly almacenamiento = inject(AlmacenamientoService);

  // Evita guardar antes de terminar de leer lo que ya había en el celular.
  // Si no, el carrito vacío del arranque borraría el carrito guardado.
  private carritoCargado = false;

  constructor() {
    void this.cargarCarrito();

    // El carrito se guarda en el celular cada vez que cambia. Así no se
    // pierde si la app se cierra o se recarga, haya o no internet.
    effect(() => {
      const datos: CarritoGuardado = { items: this.carrito(), descuento: this.descuento() };
      if (this.carritoCargado) {
        void this.almacenamiento.guardar(CLAVE_CARRITO, datos).catch(console.error);
      }
    });
  }

  // Recupera el carrito que quedó guardado la última vez que se usó la app.
  private async cargarCarrito(): Promise<void> {
    try {
      const guardado: CarritoGuardado | null = await this.almacenamiento.obtener(CLAVE_CARRITO);
      // Si el usuario ya agregó algo mientras se leía, no lo pisamos.
      if (guardado && Array.isArray(guardado.items) && !this.carrito().length) {
        this.carrito.set(guardado.items);
        this.descuento.set(guardado.descuento ?? 0);
      }
    } finally {
      this.carritoCargado = true;
    }
  }

  iniciarSesion(correo: string): void {
    const nombre = correo.split('@')[0];
    this.usuario.set(nombre.charAt(0).toUpperCase() + nombre.slice(1));
  }

  entrarComoInvitado(): void {
    this.usuario.set(null);
  }

  cerrarSesion(): void {
    this.usuario.set(null);
    this.vaciarCarrito();
  }

  obtenerProducto(id: number): Producto | undefined {
    return this.productos().find((p) => p.id === id);
  }

  recargarProductos(): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.productos.set([...this.productosBase].sort(() => Math.random() - 0.5));
        resolve();
      }, 1000);
    });
  }

  agregarAlCarrito(producto: Producto): void {
    this.carrito.update((items) => {
      const existente = items.find((i) => i.producto.id === producto.id);
      if (existente) {
        return items.map((i) => (i.producto.id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i));
      }
      return [...items, { producto, cantidad: 1 }];
    });
  }

  cambiarCantidad(id: number, delta: number): void {
    this.carrito.update((items) =>
      items.map((i) => (i.producto.id === id ? { ...i, cantidad: Math.max(1, i.cantidad + delta) } : i)),
    );
  }

  eliminarDelCarrito(id: number): { item: ItemCarrito; posicion: number } | undefined {
    const items = this.carrito();
    const posicion = items.findIndex((i) => i.producto.id === id);
    if (posicion < 0) {
      return undefined;
    }
    const item = items[posicion];
    this.carrito.set(items.filter((i) => i.producto.id !== id));
    return { item, posicion };
  }

  restaurarEnCarrito(item: ItemCarrito, posicion: number): void {
    this.carrito.update((items) => {
      const copia = [...items];
      copia.splice(posicion, 0, item);
      return copia;
    });
  }

  aplicarCupon(codigo: string): boolean {
    const porcentaje = this.cupones[codigo.trim().toUpperCase()];
    if (porcentaje === undefined) {
      return false;
    }
    this.descuento.set(porcentaje);
    return true;
  }

  vaciarCarrito(): void {
    this.carrito.set([]);
    this.descuento.set(0);
  }
}
