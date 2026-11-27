import {
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import {
  ActionSheetController,
  Gesture,
  GestureController,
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
  IonRefresher,
  IonRefresherContent,
  IonRow,
  IonSearchbar,
  IonToolbar,
  RefresherCustomEvent,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, cartOutline, close, eyeOutline, home, personOutline, searchOutline } from 'ionicons/icons';
import { Categoria, Producto } from '../../models/producto';
import { TiendaService } from '../../services/tienda.service';

const DURACION_LONG_PRESS = 450;
const TOLERANCIA_MOVIMIENTO = 10;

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
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
    IonChip,
    IonLabel,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardContent,
    IonFooter,
  ],
})
export class CatalogoPage implements OnDestroy {
  protected readonly tienda = inject(TiendaService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastController);
  private readonly opciones = inject(ActionSheetController);
  private readonly gestos = inject(GestureController);
  private readonly buscador = viewChild.required(IonSearchbar);
  private readonly tarjetas = viewChildren(IonCard, { read: ElementRef<HTMLElement> });

  readonly categoria = input<string>();

  protected readonly filtros: ('Todo' | Categoria)[] = ['Todo', ...this.tienda.categorias];
  protected readonly filtro = signal<'Todo' | Categoria>('Todo');
  protected readonly busqueda = signal('');

  protected readonly productosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.tienda
      .productos()
      .filter((p) => this.filtro() === 'Todo' || p.categoria === this.filtro())
      .filter((p) => !texto || p.nombre.toLowerCase().includes(texto) || p.categoria.toLowerCase().includes(texto));
  });

  private gestosActivos: Gesture[] = [];
  private temporizador?: ReturnType<typeof setTimeout>;
  private ignorarClick = false;

  constructor() {
    addIcons({ cartOutline, add, home, searchOutline, personOutline, eyeOutline, close });
    effect(() => {
      const categoria = this.categoria();
      this.filtro.set(this.filtros.find((f) => f === categoria) ?? 'Todo');
    });
    effect(() => this.crearGestos(this.tarjetas().map((t) => t.nativeElement)));
  }

  ngOnDestroy(): void {
    this.destruirGestos();
  }

  protected verTodo(): void {
    this.filtro.set('Todo');
    this.busqueda.set('');
  }

  protected abrirProducto(producto: Producto): void {
    if (this.ignorarClick) {
      this.ignorarClick = false;
      return;
    }
    this.router.navigate(['/producto', producto.id]);
  }

  protected async agregar(evento: Event, producto: Producto): Promise<void> {
    evento.stopPropagation();
    this.tienda.agregarAlCarrito(producto);
    await this.avisar(`${producto.nombre} agregado al carrito`, 1200);
  }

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

  protected irAlCarrito(): void {
    this.router.navigateByUrl('/carrito');
  }

  protected enfocarBuscador(): void {
    this.buscador().setFocus();
  }

  protected async avisoProximamente(): Promise<void> {
    await this.avisar('Disponible próximamente', 1500);
  }

  private crearGestos(elementos: HTMLElement[]): void {
    this.destruirGestos();
    this.gestosActivos = elementos.map((elemento) => {
      const gesto = this.gestos.create({
        el: elemento,
        gestureName: 'long-press-producto',
        threshold: 0,
        passive: true,
        onStart: (detalle) => this.iniciarLongPress(elemento, detalle.event),
        onMove: (detalle) => {
          if (Math.abs(detalle.deltaX) > TOLERANCIA_MOVIMIENTO || Math.abs(detalle.deltaY) > TOLERANCIA_MOVIMIENTO) {
            this.cancelarLongPress();
          }
        },
        onEnd: () => this.cancelarLongPress(),
      });
      gesto.enable(true);
      return gesto;
    });
  }

  private iniciarLongPress(elemento: HTMLElement, evento: UIEvent): void {
    this.cancelarLongPress();
    if ((evento.target as HTMLElement | null)?.closest('ion-button')) {
      return;
    }
    const producto = this.productosFiltrados().find((p) => String(p.id) === elemento.dataset['productoId']);
    if (!producto) {
      return;
    }
    this.temporizador = setTimeout(() => {
      this.temporizador = undefined;
      this.ignorarClick = true;
      setTimeout(() => (this.ignorarClick = false), 800);
      navigator.vibrate?.(30);
      void this.mostrarMenuContextual(producto);
    }, DURACION_LONG_PRESS);
  }

  private cancelarLongPress(): void {
    clearTimeout(this.temporizador);
    this.temporizador = undefined;
  }

  private destruirGestos(): void {
    this.cancelarLongPress();
    this.gestosActivos.forEach((g) => g.destroy());
    this.gestosActivos = [];
  }

  private async mostrarMenuContextual(producto: Producto): Promise<void> {
    const menu = await this.opciones.create({
      header: producto.nombre,
      subHeader: `$ ${producto.precio.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      buttons: [
        { text: 'Ver detalle', icon: 'eye-outline', handler: () => this.router.navigate(['/producto', producto.id]) },
        {
          text: 'Agregar al carrito',
          icon: 'cart-outline',
          handler: () => {
            this.tienda.agregarAlCarrito(producto);
            void this.avisar(`${producto.nombre} agregado al carrito`, 1200);
          },
        },
        { text: 'Cancelar', icon: 'close', role: 'cancel' },
      ],
    });
    await menu.present();
  }

  private async avisar(mensaje: string, duracion: number): Promise<void> {
    const aviso = await this.toast.create({ message: mensaje, duration: duracion, position: 'top' });
    await aviso.present();
  }
}
