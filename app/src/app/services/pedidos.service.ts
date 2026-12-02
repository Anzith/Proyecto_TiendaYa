import { Injectable, inject, signal } from '@angular/core';
import { Pedido } from '../models/pedido';
import { ApiService } from './api.service';
import { TiendaService } from './tienda.service';

/**
 * Convierte el carrito en pedidos y se encarga de que lleguen al servidor.
 */
@Injectable({ providedIn: 'root' })
export class PedidosService {
  private readonly api = inject(ApiService);
  private readonly tienda = inject(TiendaService);

  /** Los pedidos del usuario, el más nuevo primero. */
  readonly pedidos = signal<Pedido[]>([]);

  /**
   * Arma un pedido con lo que hay en el carrito, vacía el carrito e intenta enviarlo.
   * Todo pedido empieza como 'pendiente' y solo pasa a 'sincronizado' cuando el
   * servidor confirma que lo recibió.
   */
  async crearPedido(): Promise<Pedido> {
    const pedido: Pedido = {
      id: this.generarId(),
      fecha: new Date().toISOString(),
      items: this.tienda.carrito(),
      subtotal: this.tienda.subtotal(),
      descuento: this.tienda.montoDescuento(),
      envio: this.tienda.envio(),
      total: this.tienda.total(),
      estado: 'pendiente',
    };
    this.pedidos.update((lista) => [pedido, ...lista]);
    this.tienda.vaciarCarrito();
    await this.enviar(pedido);
    return pedido;
  }

  /** Manda el pedido al servidor y, si llega bien, lo marca como sincronizado. */
  private async enviar(pedido: Pedido): Promise<void> {
    const idRemoto = await this.api.enviarPedido(pedido);
    this.actualizar(pedido.id, { estado: 'sincronizado', idRemoto, sincronizadoEn: new Date().toISOString() });
  }

  /** Cambia solo los campos indicados de un pedido y deja el resto igual. */
  private actualizar(id: string, cambios: Partial<Pedido>): void {
    this.pedidos.update((lista) => lista.map((p) => (p.id === id ? { ...p, ...cambios } : p)));
  }

  /** Arma un código corto y fácil de leer con la hora actual y dos letras al azar. */
  private generarId(): string {
    return `${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 4)}`.toUpperCase();
  }
}
