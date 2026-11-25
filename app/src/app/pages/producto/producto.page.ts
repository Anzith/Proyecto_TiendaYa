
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
  imports: [
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonFooter,
    IonButton,
    IonIcon
  ],
})
export class ProductoPage {
  private readonly tienda = inject(TiendaService);
  private readonly toast = inject(ToastController);
  readonly id = input.required<string>();

  protected readonly producto = computed(() =>
    this.tienda.obtenerProducto(Number(this.id()))
  );

  protected escala = 1;
  private distanciaInicial = 0;
  private escalaInicial = 1;

  constructor() {
    addIcons({ add });
  }

  protected iniciarZoom(event: TouchEvent): void {
    if (event.touches.length === 2) {
      this.distanciaInicial = this.obtenerDistancia(event);
      this.escalaInicial = this.escala;
    }
  }

  protected moverZoom(event: TouchEvent): void {
    if (event.touches.length === 2 && this.distanciaInicial > 0) {
      const distanciaActual = this.obtenerDistancia(event);

      this.escala = Math.min(
        3,
        Math.max(
          1,
          this.escalaInicial * distanciaActual / this.distanciaInicial
        )
      );
    }
  }

  protected finalizarZoom(): void {
    this.distanciaInicial = 0;
    this.escalaInicial = this.escala;
  }

  private obtenerDistancia(event: TouchEvent): number {
    const dedo1 = event.touches[0];
    const dedo2 = event.touches[1];

    return Math.hypot(
      dedo2.clientX - dedo1.clientX,
      dedo2.clientY - dedo1.clientY
    );
  }

  protected async agregar(): Promise<void> {
    const producto = this.producto();

    if (!producto) {
      return;
    }

    this.tienda.agregarAlCarrito(producto);

    const aviso = await this.toast.create({
      message: `${producto.nombre} agregado al carrito`,
      duration: 1200,
      position: 'top'
    });

    await aviso.present();
  }
}
