import { Component, computed, effect, inject, signal } from '@angular/core';
import { NetworkService } from '../../services/network.service';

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
    let conexionAnterior: boolean | null = null;

    effect(() => {
      const conectado = this.red.conectado();

      if (conexionAnterior === false && conectado) {
        this.mostrarEnLinea.set(true);

        if (this.temporizador) {
          clearTimeout(this.temporizador);
        }

        this.temporizador = setTimeout(() => {
          this.mostrarEnLinea.set(false);
        }, 3000);
      }

      conexionAnterior = conectado;
    });
  }
}
