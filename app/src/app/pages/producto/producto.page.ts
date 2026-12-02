import { Component, computed, inject, input, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, carOutline, cartOutline, colorPaletteOutline, pricetagOutline } from 'ionicons/icons';
import { TiendaService } from '../../services/tienda.service';

const ESCALA_MINIMA = 1;
const ESCALA_MAXIMA = 3;
const INTERVALO_DOBLE_TOQUE = 300;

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
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonNote,
    IonFab,
    IonFabButton,
    IonBadge,
    IonFooter,
    IonButton,
    IonIcon,
  ],
})
export class ProductoPage {
  protected readonly tienda = inject(TiendaService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastController);
  readonly id = input.required<string>();

  protected readonly producto = computed(() => this.tienda.obtenerProducto(Number(this.id())));
  protected readonly escala = signal(ESCALA_MINIMA);
  protected readonly pellizcando = signal(false);

  private distanciaInicial = 0;
  private escalaInicial = ESCALA_MINIMA;
  private huboPellizco = false;
  private ultimoToque = 0;

  constructor() {
    addIcons({ add, cartOutline, pricetagOutline, colorPaletteOutline, carOutline });
  }

  protected iniciarZoom(evento: TouchEvent): void {
    if (evento.touches.length === 2) {
      this.distanciaInicial = this.distancia(evento.touches);
      this.escalaInicial = this.escala();
      this.huboPellizco = true;
      this.pellizcando.set(true);
    }
  }

  protected moverZoom(evento: TouchEvent): void {
    if (evento.touches.length !== 2 || !this.distanciaInicial) {
      return;
    }
    const escala = (this.escalaInicial * this.distancia(evento.touches)) / this.distanciaInicial;
    this.escala.set(Math.min(ESCALA_MAXIMA, Math.max(ESCALA_MINIMA, escala)));
  }

  protected finalizarZoom(evento: TouchEvent): void {
    if (evento.touches.length >= 2) {
      return;
    }
    this.distanciaInicial = 0;
    this.pellizcando.set(false);
    if (evento.touches.length === 0) {
      if (!this.huboPellizco) {
        this.detectarDobleToque();
      }
      this.huboPellizco = false;
    }
  }

  protected restablecerZoom(): void {
    this.escala.set(ESCALA_MINIMA);
  }

  protected irAlCarrito(): void {
    this.router.navigateByUrl('/carrito');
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

  private detectarDobleToque(): void {
    const ahora = Date.now();
    if (ahora - this.ultimoToque < INTERVALO_DOBLE_TOQUE) {
      this.restablecerZoom();
      this.ultimoToque = 0;
      return;
    }
    this.ultimoToque = ahora;
  }

  private distancia(toques: TouchList): number {
    return Math.hypot(toques[1].clientX - toques[0].clientX, toques[1].clientY - toques[0].clientY);
  }
}
