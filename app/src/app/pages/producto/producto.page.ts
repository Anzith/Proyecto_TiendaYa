import { Component, computed, inject, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';
import { TiendaService } from '../../services/tienda.service';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.page.html',
  styleUrls: ['./producto.page.scss'],
  imports: [DecimalPipe, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonFooter, IonButton, IonIcon],
})
export class ProductoPage {
  private readonly tienda = inject(TiendaService);
  private readonly toast = inject(ToastController);
  readonly id = input.required<string>();
  protected readonly producto = computed(() => this.tienda.obtenerProducto(Number(this.id())));

  constructor() {
    addIcons({ add });
  }

  protected async agregar(): Promise<void> {
    const producto = this.producto();
    if (!producto) {
      return;
    }
    this.tienda.agregarAlCarrito(producto);
    const aviso = await this.toast.create({ message: `${producto.nombre} agregado al carrito`, duration: 1200, position: 'top' });
    await aviso.present();
  }
}
