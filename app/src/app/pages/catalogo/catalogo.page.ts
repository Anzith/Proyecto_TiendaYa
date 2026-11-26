
import {
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
  AfterViewInit,
  OnDestroy,
  ViewChildren,
  QueryList,
  ElementRef,
} from '@angular/core';

import { DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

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
  Gesture,
  GestureController,
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  add,
  cartOutline,
  home,
  personOutline,
  searchOutline,
} from 'ionicons/icons';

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
export class CatalogoPage implements AfterViewInit, OnDestroy {

  protected readonly tienda = inject(TiendaService);

  private readonly router = inject(Router);
  private readonly toast = inject(ToastController);
  private readonly gestureController = inject(GestureController);

  private readonly buscador = viewChild.required(IonSearchbar);

  @ViewChildren(IonCard, { read: ElementRef })
  private tarjetas!: QueryList<ElementRef<HTMLElement>>;

  readonly categoria = input<string>();

  protected readonly filtros: ('Todo' | Categoria)[] = [
    'Todo',
    ...this.tienda.categorias,
  ];

  protected readonly filtro = signal<'Todo' | Categoria>('Todo');
  protected readonly busqueda = signal('');

  private gestos: Gesture[] = [];
  private suscripcionTarjetas?: Subscription;

  private temporizadorLongPress?: ReturnType<typeof setTimeout>;
  private temporizadorClick?: ReturnType<typeof setTimeout>;

  private ignorarSiguienteClick = false;

  protected readonly productosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();

    return this.tienda
      .productos()
      .filter(
        (p) => this.filtro() === 'Todo' || p.categoria === this.filtro(),
      )
      .filter(
        (p) =>
          !texto ||
          p.nombre.toLowerCase().includes(texto) ||
          p.categoria.toLowerCase().includes(texto),
      );
  });

  constructor() {
    addIcons({
      cartOutline,
      add,
      home,
      searchOutline,
      personOutline,
    });

    effect(() => {
      const categoria = this.categoria();

      this.filtro.set(
        this.filtros.find((f) => f === categoria) ?? 'Todo',
      );
    });
  }

  ngAfterViewInit(): void {
    this.suscripcionTarjetas = this.tarjetas.changes.subscribe(() => {
      this.crearGestos();
    });

    this.crearGestos();
  }

  private crearGestos(): void {
    this.destruirGestos();

    this.tarjetas.forEach((referencia) => {
      const elemento = referencia.nativeElement;

      const gesto = this.gestureController.create({
        el: elemento,
        gestureName: 'long-press-producto',
        threshold: 0,

        onStart: (detalle) => {
          const objetivo = detalle.event.target as HTMLElement | null;

          if (objetivo?.closest('ion-button')) {
            return;
          }

          this.cancelarTemporizadorLongPress();

          const id = elemento.getAttribute('data-producto-id');

          const producto = this.productosFiltrados().find(
            (p) => String(p.id) === id,
          );

          if (!producto) return;

          this.temporizadorLongPress = setTimeout(() => {
            this.temporizadorLongPress = undefined;

            this.ignorarSiguienteClick = true;

            if (this.temporizadorClick) {
              clearTimeout(this.temporizadorClick);
            }

            this.temporizadorClick = setTimeout(() => {
              this.ignorarSiguienteClick = false;
              this.temporizadorClick = undefined;
            }, 1500);

            void this.mostrarOpcionesRapidas(producto);

          }, 550);
        },

        onMove: (detalle) => {
          if (
            Math.abs(detalle.deltaX) > 10 ||
            Math.abs(detalle.deltaY) > 10
          ) {
            this.cancelarTemporizadorLongPress();
          }
        },

        onEnd: () => {
          this.cancelarTemporizadorLongPress();
        },
      });

      gesto.enable(true);
      this.gestos.push(gesto);
    });
  }

  private cancelarTemporizadorLongPress(): void {
    if (this.temporizadorLongPress) {
      clearTimeout(this.temporizadorLongPress);
      this.temporizadorLongPress = undefined;
    }
  }

  private destruirGestos(): void {
    this.cancelarTemporizadorLongPress();

    this.gestos.forEach((gesto) => gesto.destroy());
    this.gestos = [];
  }

  ngOnDestroy(): void {
    this.destruirGestos();

    this.suscripcionTarjetas?.unsubscribe();

    if (this.temporizadorClick) {
      clearTimeout(this.temporizadorClick);
    }
  }

  protected verTodo(): void {
    this.filtro.set('Todo');
    this.busqueda.set('');
  }

  protected abrirProducto(producto: Producto): void {
    if (this.ignorarSiguienteClick) {
      this.ignorarSiguienteClick = false;

      if (this.temporizadorClick) {
        clearTimeout(this.temporizadorClick);
        this.temporizadorClick = undefined;
      }

      return;
    }

    this.router.navigate(['/producto', producto.id]);
  }

  protected async agregar(
    evento: Event,
    producto: Producto,
  ): Promise<void> {
    evento.stopPropagation();

    this.tienda.agregarAlCarrito(producto);

    const aviso = await this.toast.create({
      message: `${producto.nombre} agregado al carrito`,
      duration: 1200,
      position: 'top',
    });

    await aviso.present();
  }

  protected async mostrarOpcionesRapidas(
    producto: Producto,
  ): Promise<void> {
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
