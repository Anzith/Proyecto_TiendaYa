import { Injectable, inject, signal, effect } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { Pedido } from '../models/pedido';
import { ApiService } from './api.service';
import { TiendaService } from './tienda.service';
import { NetworkService } from './network.service';
import { AlmacenamientoService } from './almacenamiento.service';

/**
 * Convierte el carrito en pedidos y se asegura de que lleguen al servidor,
 * haya o no internet en el momento de pagar.
 *
 * Todo pedido nace como 'pendiente' y se guarda en el celular. Solo pasa a
 * 'sincronizado' cuando el servidor confirma que lo recibió.
 */
@Injectable({ providedIn: 'root' })
export class PedidosService {

  private readonly api = inject(ApiService);
  private readonly tienda = inject(TiendaService);
  private readonly network = inject(NetworkService);
  private readonly almacenamiento = inject(AlmacenamientoService);
  private readonly toast = inject(ToastController);

  // Los pedidos del usuario, el más nuevo primero.
  readonly pedidos = signal<Pedido[]>([]);

  // Banderas para no correr dos sincronizaciones ni crear dos pedidos a
  // la vez (por ejemplo, si el usuario toca "pagar" dos veces seguidas).
  private sincronizando = false;
  private creando = false;

  // Nombre con el que se guarda la lista en Ionic Storage.
  private readonly clave = 'pedidos';

  // Promesa de la carga inicial. Los métodos la esperan antes de tocar la
  // lista para no pisar los pedidos guardados con una lista vacía.
  private readonly listo = this.cargarPedidos();

  constructor() {
    // Cada vez que la señal de conexión pasa a true, se intenta enviar lo
    // que haya quedado pendiente. También corre una vez al abrir la app.
    effect(() => {
      if (this.network.conectado()) {
        void this.sincronizarPendientes().catch(console.error);
      }
    });
  }

  // Trae los pedidos que quedaron guardados en el celular la última vez.
  private async cargarPedidos(): Promise<void> {
    const guardados = await this.almacenamiento.obtener(this.clave);

    if (Array.isArray(guardados)) {
      this.pedidos.set(guardados);
    }
  }

  // Guarda la lista completa. Se llama después de cada cambio para que
  // nada se pierda si la app se cierra de golpe.
  private async guardarPedidos(): Promise<void> {
    await this.almacenamiento.guardar(
      this.clave,
      this.pedidos()
    );
  }

  /**
   * Arma un pedido con lo que hay en el carrito, lo guarda en el celular y,
   * si hay conexión, lo envía en ese momento. Si no hay, queda pendiente y
   * se enviará solo al reconectar.
   */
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

      // Primero guardamos y después vaciamos el carrito. Si el guardado
      // falla, quitamos el pedido de la lista y el carrito sigue intacto,
      // así el usuario puede volver a intentarlo sin perder nada.
      try {
        await this.guardarPedidos();
      } catch (error) {
        this.pedidos.update(lista =>
          lista.filter(p => p.id !== pedido.id)
        );
        throw error;
      }

      this.tienda.vaciarCarrito();

      // Con internet se envía ahora mismo. Sin aviso de sincronización,
      // porque la pantalla del carrito ya muestra su propio mensaje.
      if (this.network.conectado()) {
        await this.sincronizarPendientes(false);
      }

      // Devolvemos la versión más reciente para que el carrito sepa si
      // quedó sincronizado o pendiente.
      return this.pedidos().find(
        p => p.id === pedido.id
      ) ?? pedido;

    } finally {
      this.creando = false;
    }
  }

  /**
   * Envía uno por uno los pedidos pendientes. Si alguno falla, se queda
   * pendiente para la próxima reconexión y se sigue con el resto.
   */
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

        // Si la señal se cae a mitad del envío, paramos. Lo que falte se
        // envía en la siguiente reconexión.
        if (!this.network.conectado()) {
          break;
        }

        try {
          await this.enviar(pedido);
          cantidad++;
        } catch (error) {
          // Un pedido que falla no detiene a los demás.
          console.warn('Pedido pendiente:', pedido.id, error);
          continue;
        }
      }

    } finally {
      this.sincronizando = false;
    }

    if (cantidad > 0 && mostrarAviso) {
      const mensaje = await this.toast.create({
        message: cantidad === 1
          ? 'Se sincronizó 1 pedido'
          : `Se sincronizaron ${cantidad} pedidos`,
        duration: 3000,
        color: 'success',
        position: 'bottom'
      });

      await mensaje.present();
    }
  }

  // Manda el pedido al servidor y, si llega bien, lo marca como sincronizado
  // con el id que devolvió el servidor y la hora de envío.
  private async enviar(pedido: Pedido): Promise<void> {

    const idRemoto = await this.api.enviarPedido(pedido);

    await this.actualizar(pedido.id, {
      estado: 'sincronizado',
      idRemoto,
      sincronizadoEn: new Date().toISOString()
    });
  }

  // Cambia solo los campos indicados de un pedido y guarda la lista.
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

  // Código corto y fácil de leer: la hora actual en base 36 más dos
  // caracteres al azar.
  private generarId(): string {
    return `${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 4)}`.toUpperCase();
  }
}
