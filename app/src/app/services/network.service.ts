
import { Injectable, signal } from '@angular/core';
import { Network, ConnectionType } from '@capacitor/network';

@Injectable({ providedIn: 'root' })
export class NetworkService {

  readonly conectado = signal(navigator.onLine);
  readonly tipoConexion = signal<ConnectionType>('unknown');

  constructor() {
    window.addEventListener('online', () => {
      this.conectado.set(true);
    });

    window.addEventListener('offline', () => {
      this.conectado.set(false);
      this.tipoConexion.set('none');
    });

    void this.inicializar();
  }

  private async inicializar(): Promise<void> {
    try {
      await Network.addListener('networkStatusChange', (estado) => {
        this.conectado.set(estado.connected);
        this.tipoConexion.set(estado.connectionType);
      });

      const estado = await Network.getStatus();

      this.conectado.set(estado.connected);
      this.tipoConexion.set(estado.connectionType);
    } catch (error) {
      console.error('Error al detectar la conexión:', error);
    }
  }
}
