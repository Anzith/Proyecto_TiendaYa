
import { Injectable, inject, signal, effect } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { Pedido } from '../models/pedido';
import { ApiService } from './api.service';
import { TiendaService } from './tienda.service';
import { NetworkService } from './network.service';
import { AlmacenamientoService } from './almacenamiento.service';

@Injectable({ providedIn: 'root' })
export class PedidosService {

  private readonly api = inject(ApiService);
  private readonly tienda = inject(TiendaService);
  private readonly network = inject(NetworkService);
  private readonly almacenamiento = inject(AlmacenamientoService);
  private readonly toast = inject(ToastController);

  readonly pedidos = signal<Pedido[]>([]);

  private sincronizando = false;
  private creando = false;
  private readonly clave = 'pedidos';
  private readonly listo = this.cargarPedidos();

  constructor() {
    // Sincronizar automáticamente al recuperar la conexión.
    effect(() => {
      if (this.network.conectado()) {
        void this.sincronizarPendientes().catch(console.error);
      }
    });
  }

  // Recuperar los pedidos almacenados en el dispositivo.
  private async cargarPedidos(): Promise<void> {
    const guardados = await this.almacenamiento.obtener(this.clave);

    if (Array.isArray(guardados)) {
      this.pedidos.set(guardados);
    }
  }

  // Guardar los pedidos después de cada cambio.
  private async guardarPedidos(): Promise<void> {
    await this.almacenamiento.guardar(
      this.clave,
      this.pedidos()
    );
  }

  // Crear un pedido desde el carrito.
  async crearPedido(): Promise<Pedido> {
    await this.listo;

    if (this.creando) {
      throw new Error('Ya se está creando un pedido');
    }

    this.creando = true;

    try {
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

      this.pedidos.update(lista => [pedido, ...lista]);

      // Guardar antes de vaciar el carrito.
      try {
        await this.guardarPedidos();
      } catch (error) {
        this.pedidos.update(lista =>
          lista.filter(p => p.id !== pedido.id)
        );
        throw error;
      }

      this.tienda.vaciarCarrito();

      // Si hay conexión, intentar enviar los pedidos.
      if (this.network.conectado()) {
        await this.sincronizarPendientes(false);
      }

      return this.pedidos().find(
        p => p.id === pedido.id
      ) ?? pedido;

    } finally {
      this.creando = false;
    }
  }

  // Enviar automáticamente los pedidos pendientes.
  async sincronizarPendientes(
    mostrarAviso = true
  ): Promise<void> {

    await this.listo;

    if (!this.network.conectado() || this.sincronizando) {
      return;
    }

    this.sincronizando = true;
    let cantidad = 0;

    try {
      const pendientes = this.pedidos().filter(
        p => p.estado === 'pendiente'
      );

      for (const pedido of pendientes) {

        if (!this.network.conectado()) {
          break;
        }

        try {
          await this.enviar(pedido);
          cantidad++;
        } catch (error) {
          console.warn('Pedido pendiente:', pedido.id, error);
          break;
        }
      }

    } finally {
      this.sincronizando = false;
    }

    if (cantidad > 0 && mostrarAviso) {
      const mensaje = await this.toast.create({
        message: `Se sincronizaron ${cantidad} pedidos`,
        duration: 3000,
        color: 'success',
        position: 'bottom'
      });

      await mensaje.present();
    }
  }

  // Enviar el pedido al servidor.
  private async enviar(pedido: Pedido): Promise<void> {

    const idRemoto = await this.api.enviarPedido(pedido);

    await this.actualizar(pedido.id, {
      estado: 'sincronizado',
      idRemoto,
      sincronizadoEn: new Date().toISOString()
    });
  }

  // Actualizar el pedido y guardar los cambios.
  private async actualizar(
    id: string,
    cambios: Partial<Pedido>
  ): Promise<void> {

    this.pedidos.update(lista =>
      lista.map(p =>
        p.id === id ? { ...p, ...cambios } : p
      )
    );

    await this.guardarPedidos();
  }

  // Generar identificador del pedido.
  private generarId(): string {
    return `${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 4)}`.toUpperCase();
  }
}
