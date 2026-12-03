
import { Injectable, signal } from '@angular/core';
import { Network, ConnectionType } from '@capacitor/network';

@Injectable({ providedIn: 'root' })
export class NetworkService {

  readonly conectado = signal(navigator.onLine);
  readonly tipoConexion = signal<ConnectionType>('unknown');

  constructor() {
    void this.inicializar();

    window.addEventListener('online', () => {
      this.conectado.set(true);
    });

    window.addEventListener('offline', () => {
      this.conectado.set(false);
      this.tipoConexion.set('none');
    });
  }

  private async inicializar(): Promise<void> {
    await Network.addListener('networkStatusChange', (estado) => {
      this.conectado.set(estado.connected);
      this.tipoConexion.set(estado.connectionType);
    });

    const estado = await Network.getStatus();

    this.conectado.set(estado.connected);
    this.tipoConexion.set(estado.connectionType);
  }
}
