import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  AlertController,
  IonApp,
  IonBadge,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenu,
  IonMenuToggle,
  IonRouterLink,
  IonRouterOutlet,
  IonSplitPane,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  cartOutline,
  hardwareChipOutline,
  homeOutline,
  logInOutline,
  logOutOutline,
  receiptOutline,
  shirtOutline,
  storefront,
  storefrontOutline,
} from 'ionicons/icons';
import { PedidosService } from './services/pedidos.service';
import { TiendaService } from './services/tienda.service';
import { EstadoRedComponent } from './components/estado-red/estado-red.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  imports: [
    RouterLink,
    RouterLinkActive,
    IonApp,
    IonSplitPane,
    IonMenu,
    IonHeader,
    IonContent,
    IonFooter,
    IonList,
    IonListHeader,
    IonBadge,
    IonMenuToggle,
    IonItem,
    IonIcon,
    IonLabel,
    IonRouterLink,
    IonRouterOutlet,
    EstadoRedComponent,
  ],
})
export class AppComponent {
  protected readonly paginas = [
    { titulo: 'Catálogo', url: '/catalogo', icono: 'storefront-outline' },
    { titulo: 'Carrito', url: '/carrito', icono: 'cart-outline' },
    { titulo: 'Mis pedidos', url: '/pedidos', icono: 'receipt-outline' },
  ];

  protected readonly categorias = [
    { nombre: 'Ropa', icono: 'shirt-outline' },
    { nombre: 'Tecnología', icono: 'hardware-chip-outline' },
    { nombre: 'Hogar', icono: 'home-outline' },
  ];

  protected readonly tienda = inject(TiendaService);
  private readonly router = inject(Router);
  private readonly alerta = inject(AlertController);

  // Creamos PedidosService apenas abre la app para que los pedidos
  // pendientes se sincronicen aunque el usuario no entre al carrito
  // ni a Mis pedidos.
  private readonly pedidos = inject(PedidosService);

  constructor() {
    addIcons({
      storefront,
      storefrontOutline,
      cartOutline,
      shirtOutline,
      hardwareChipOutline,
      homeOutline,
      logInOutline,
      logOutOutline,
      receiptOutline,
    });
  }

  protected async cerrarSesion(): Promise<void> {
    const confirmacion = await this.alerta.create({
      header: 'Cerrar sesión',
      message: '¿Seguro que quieres salir? Se vaciará tu carrito.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salir',
          role: 'destructive',
          handler: () => {
            this.tienda.cerrarSesion();
            this.router.navigateByUrl('/login', { replaceUrl: true });
          },
        },
      ],
    });
    await confirmacion.present();
  }
}
