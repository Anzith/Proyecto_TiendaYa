import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonLabel,
  IonList,
  IonThumbnail,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, cartOutline, remove, trashOutline } from 'ionicons/icons';
import { ItemCarrito } from '../../models/producto';
import { PedidosService } from '../../services/pedidos.service';
import { TiendaService } from '../../services/tienda.service';
import { NetworkService } from '../../services/network.service';

@Component({
  selector: 'app-carrito',
  templateUrl: './carrito.page.html',
  styleUrls: ['./carrito.page.scss'],
  imports: [
    DecimalPipe,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonThumbnail,
    IonLabel,
    IonButton,
    IonIcon,
    IonInput,
    IonCard,
    IonCardContent,
    IonFooter,
  ],
})
export class CarritoPage {
  protected readonly tienda = inject(TiendaService);
  private readonly pedidos = inject(PedidosService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastController);
  private readonly network = inject(NetworkService);

  protected cupon = '';
  protected readonly mensajeCupon = signal<{ texto: string; valido: boolean } | null>(null);

  constructor() {
    addIcons({ add, remove, trashOutline, cartOutline });
  }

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

  protected aplicarCupon(): void {
    if (!this.cupon.trim()) {
      this.mensajeCupon.set({ texto: 'Escribe un código.', valido: false });
      return;
    }
    const valido = this.tienda.aplicarCupon(this.cupon);
    this.mensajeCupon.set(
      valido ? { texto: 'Cupón aplicado.', valido: true } : { texto: 'El cupón no es válido.', valido: false },
    );
  }

  protected readonly procesando = signal(false);

  // Crea el pedido con o sin conexión. PedidosService decide si se envía
  // ahora o queda guardado; aquí solo navegamos y avisamos al usuario.
  protected async continuarAlPago(): Promise<void> {
    if (this.procesando()) {
      return;
    }

    this.procesando.set(true);

    try {
      const pedido = await this.pedidos.crearPedido();

      this.cupon = '';
      this.mensajeCupon.set(null);

      await this.router.navigateByUrl('/pedidos', {
        replaceUrl: true
      });

      // Si quedó pendiente puede ser por dos motivos: no hay internet, o
      // sí hay pero el servidor no respondió. Cada caso tiene su mensaje.
      if (pedido.estado === 'pendiente') {
        await this.avisar(
          !this.network.conectado()
            ? 'Estás sin conexión, tus datos se guardarán localmente'
            : 'Pedido guardado localmente, pendiente de sincronización'
        );
      } else {
        await this.avisar(
          `Pedido #${pedido.id} realizado`
        );
      }

    } catch {
      await this.avisar(
        'No se pudo completar el pedido. Inténtalo nuevamente.'
      );
    } finally {
      this.procesando.set(false);
    }
  }

  private async avisar(mensaje: string): Promise<void> {
    const aviso = await this.toast.create({
      message: mensaje,
      duration: 4000,
      position: 'top'
    });

    await aviso.present();
  }

  protected seguirComprando(): void {
    this.router.navigateByUrl('/catalogo');
  }
}
