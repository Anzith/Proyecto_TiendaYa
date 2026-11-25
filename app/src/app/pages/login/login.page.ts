import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonInput,
  IonList,
  IonText,
  MenuController,
  ToastController,
} from '@ionic/angular';
import { TiendaService } from '../../services/tienda.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [FormsModule, IonContent, IonCard, IonCardContent, IonList, IonInput, IonButton, IonText],
})
export class LoginPage {
  private readonly tienda = inject(TiendaService);
  private readonly router = inject(Router);
  private readonly menu = inject(MenuController);
  private readonly toast = inject(ToastController);

  protected correo = '';
  protected contrasena = '';
  protected readonly mostrarContrasena = signal(false);
  protected readonly errorCorreo = signal('');
  protected readonly errorContrasena = signal('');

  ionViewWillEnter(): void {
    this.menu.enable(false);
  }

  ionViewWillLeave(): void {
    this.menu.enable(true);
  }

  protected alternarContrasena(): void {
    this.mostrarContrasena.update((v) => !v);
  }

  protected iniciarSesion(): void {
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.correo.trim());
    this.errorCorreo.set(!this.correo.trim() ? 'Ingresa tu correo.' : correoValido ? '' : 'El correo no es válido.');
    this.errorContrasena.set(
      !this.contrasena ? 'Ingresa tu contraseña.' : this.contrasena.length < 6 ? 'Mínimo 6 caracteres.' : '',
    );
    if (this.errorCorreo() || this.errorContrasena()) {
      return;
    }
    this.tienda.iniciarSesion(this.correo.trim());
    this.irAlCatalogo();
  }

  protected continuarConGoogle(): void {
    this.tienda.iniciarSesion('ana@gmail.com');
    this.irAlCatalogo();
  }

  protected explorarComoInvitado(): void {
    this.tienda.entrarComoInvitado();
    this.irAlCatalogo();
  }

  protected async avisoProximamente(): Promise<void> {
    const aviso = await this.toast.create({ message: 'Disponible próximamente', duration: 1500, position: 'bottom' });
    await aviso.present();
  }

  private irAlCatalogo(): void {
    this.correo = '';
    this.contrasena = '';
    this.router.navigateByUrl('/catalogo', { replaceUrl: true });
  }
}
