import { Injectable, signal } from '@angular/core';
import { ConnectionType } from '@capacitor/network';

/**
 * Lleva la cuenta de si el celular tiene internet o no.
 *
 * El resto de la app no habla con el plugin de red directamente: lee estas dos
 * señales y Angular actualiza la pantalla solo cuando cambian.
 * - `conectado`: true si hay internet.
 * - `tipoConexion`: 'wifi', 'cellular', 'none' o 'unknown'.
 */
@Injectable({ providedIn: 'root' })
export class NetworkService {
  readonly conectado = signal(true);
  readonly tipoConexion = signal<ConnectionType>('unknown');
}
