import { Component, computed, effect, inject, signal } from '@angular/core';
import { NetworkService } from '../../services/network.service';

// Cuánto tiempo se ve la barra verde después de recuperar la conexión.
const DURACION_EN_LINEA = 3000;

/**
 * Barra que avisa el estado de la conexión arriba de todas las pantallas.
 *
 * - Sin internet: barra roja fija hasta que vuelva la señal.
 * - Al reconectar: barra verde por unos segundos y luego desaparece, para
 *   no ocupar espacio cuando todo está normal.
 */
@Component({
  selector: 'app-estado-red',
  standalone: true,
  templateUrl: './estado-red.component.html',
  styleUrls: ['./estado-red.component.scss'],
})
export class EstadoRedComponent {
  private readonly red = inject(NetworkService);

  readonly mostrarSinConexion = computed(
    () => !this.red.conectado()
  );

  readonly mostrarEnLinea = signal(false);

  private temporizador?: ReturnType<typeof setTimeout>;

  constructor() {
    // Guardamos el estado anterior para mostrar "En línea" solo cuando se
    // pasa de desconectado a conectado, y no cada vez que se abre la app.
    let conexionAnterior: boolean | null = null;

    effect(() => {
      const conectado = this.red.conectado();

      if (conexionAnterior === false && conectado) {
        this.mostrarEnLinea.set(true);

        // Si la señal va y viene rápido, reiniciamos la cuenta.
        if (this.temporizador) {
          clearTimeout(this.temporizador);
        }

        this.temporizador = setTimeout(() => {
          this.mostrarEnLinea.set(false);
        }, DURACION_EN_LINEA);
      }

      conexionAnterior = conectado;
    });
  }
}
