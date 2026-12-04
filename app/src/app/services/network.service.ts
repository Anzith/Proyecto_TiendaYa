import { Injectable, signal } from '@angular/core';
import { Network, ConnectionType } from '@capacitor/network';

/**
 * Sabe en todo momento si el celular tiene internet.
 *
 * Las pantallas no hablan con el plugin de red: leen las señales de este
 * servicio y Angular actualiza la vista solo cuando cambian.
 */
@Injectable({ providedIn: 'root' })
export class NetworkService {

  // true si hay internet. Arranca con lo que dice el navegador para no
  // mostrar un estado equivocado mientras el plugin responde.
  readonly conectado = signal(navigator.onLine);

  // 'wifi', 'cellular', 'none' o 'unknown'.
  readonly tipoConexion = signal<ConnectionType>('unknown');

  constructor() {
    void this.inicializar();

    // Respaldo para el navegador: si el plugin tarda en avisar, estos
    // eventos actualizan el estado igual.
    window.addEventListener('online', () => {
      this.conectado.set(true);
    });

    window.addEventListener('offline', () => {
      this.conectado.set(false);
      this.tipoConexion.set('none');
    });
  }

  private async inicializar(): Promise<void> {
    // El plugin avisa cada vez que la conexión cambia: modo avión,
    // salir del alcance del WiFi, pasar de WiFi a datos, etc.
    await Network.addListener('networkStatusChange', (estado) => {
      this.conectado.set(estado.connected);
      this.tipoConexion.set(estado.connectionType);
    });

    // El listener solo avisa cambios, así que al abrir la app
    // preguntamos una vez el estado actual.
    const estado = await Network.getStatus();

    this.conectado.set(estado.connected);
    this.tipoConexion.set(estado.connectionType);
  }
}
