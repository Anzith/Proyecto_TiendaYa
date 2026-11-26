
import { Component, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonChip,
  IonCol,
  IonContent,
  IonFooter,
  IonGrid,
  IonHeader,
  IonIcon,
  IonLabel,
  IonMenuButton,
  IonRow,
  IonSearchbar,
  IonToolbar,
  IonRefresher,
  IonRefresherContent,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, cartOutline, home, personOutline, searchOutline } from 'ionicons/icons';
import { Categoria, Producto } from '../../models/producto';
import { TiendaService } from '../../services/tienda.service';

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  styleUrls: ['./catalogo.page.scss'],
  imports: [
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonButton,
    IonIcon,
    IonBadge,
    IonContent,
    IonSearchbar,
    IonChip,
    IonLabel,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardContent,
    IonFooter,
    IonRefresher,
    IonRefresherContent,
  ],
})
export class CatalogoPage {
  protected readonly tienda = inject(TiendaService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastController);
  private readonly buscador = viewChild.required(IonSearchbar);

  readonly categoria = input<string>();

  protected readonly filtros: ('Todo' | Categoria)[] = ['Todo', ...this.tienda.categorias];
  protected readonly filtro = signal<'Todo' | Categoria>('Todo');
  protected readonly busqueda = signal('');

  private temporizadorLongPress?: ReturnType<typeof setTimeout>;
  private longPressActivado = false;
  private ignorarSiguienteClick = false;

  protected readonly productosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();

    return this.tienda
      .productos()
      .filter((p) => this.filtro() === 'Todo' || p.categoria === this.filtro())
      .filter(
        (p) =>
          !texto ||
          p.nombre.toLowerCase().includes(texto) ||
          p.categoria.toLowerCase().includes(texto),
      );
  });

  constructor() {
    addIcons({ cartOutline, add, home, searchOutline, personOutline });

    effect(() => {
      const categoria = this.categoria();
      this.filtro.set(this.filtros.find((f) => f === categoria) ?? 'Todo');
    });
  }

  protected verTodo(): void {
    this.filtro.set('Todo');
    this.busqueda.set('');
  }

  protected abrirProducto(producto: Producto): void {
    if (this.ignorarSiguienteClick) {
      this.ignorarSiguienteClick = false;
      return;
    }

    this.router.navigate(['/producto', producto.id]);
  }

  protected async agregar(evento: Event, producto: Producto): Promise<void> {
    evento.stopPropagation();

    this.tienda.agregarAlCarrito(producto);

    const aviso = await this.toast.create({
      message: `${producto.nombre} agregado al carrito`,
      duration: 1200,
      position: 'top',
    });

    await aviso.present();
  }

  protected iniciarLongPress(producto: Producto): void {
    this.cancelarLongPress();
    this.longPressActivado = false;

    this.temporizadorLongPress = setTimeout(() => {
      this.temporizadorLongPress = undefined;
      this.longPressActivado = true;
      this.ignorarSiguienteClick = true;

      void this.mostrarOpcionesRapidas(producto);
    }, 550);
  }

  protected cancelarLongPress(): void {
    if (this.temporizadorLongPress) {
      clearTimeout(this.temporizadorLongPress);
      this.temporizadorLongPress = undefined;
    }

    if (!this.longPressActivado) {
      this.longPressActivado = false;
    }
  }

  protected async mostrarOpcionesRapidas(producto: Producto): Promise<void> {
    const aviso = await this.toast.create({
      message: `Opciones rápidas: ${producto.nombre}`,
      duration: 3000,
      position: 'top',
      buttons: [
        {
          text: 'Agregar al carrito',
          handler: () => {
            this.tienda.agregarAlCarrito(producto);
          },
        },
        {
          text: 'Cerrar',
          role: 'cancel',
        },
      ],
    });

    await aviso.present();
  }

  protected async actualizarCatalogo(evento: any): Promise<void> {
    const refresher = evento.target;

    try {
      await this.tienda.recargarProductos();

      const aviso = await this.toast.create({
        message: '¡Catálogo actualizado correctamente!',
        duration: 1500,
        position: 'top',
      });

      await aviso.present();
    } catch {
      const aviso = await this.toast.create({
        message: 'No se pudo actualizar el catálogo.',
        duration: 2000,
        position: 'top',
      });

      await aviso.present();
    } finally {
      await refresher.complete();
    }
  }

  protected irAlCarrito(): void {
    this.router.navigateByUrl('/carrito');
  }

  protected enfocarBuscador(): void {
    this.buscador().setFocus();
  }

  protected async avisoProximamente(): Promise<void> {
    const aviso = await this.toast.create({
      message: 'Disponible próximamente',
      duration: 1500,
      position: 'top',
    });

    await aviso.present();
  }
}
