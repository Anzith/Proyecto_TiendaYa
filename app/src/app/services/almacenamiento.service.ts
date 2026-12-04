import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';

/**
 * Guarda y lee datos en el celular usando Ionic Storage.
 *
 * Por debajo usa IndexedDB, así que trabaja de forma asíncrona (no congela
 * la app) y guarda objetos tal cual, sin pasarlos a texto a mano.
 */
@Injectable({
  providedIn: 'root'
})
export class AlmacenamientoService {

  private storage = new Storage();

  // create() abre la base de datos. Lo guardamos como promesa para que
  // cada lectura o escritura espere a que esté lista.
  private listo = this.storage.create();

  // Devuelve lo guardado con esa clave, o null si no hay nada.
  async obtener(clave: string): Promise<any> {
    await this.listo;
    return this.storage.get(clave);
  }

  // Guarda un valor con esa clave. Si ya existía, lo reemplaza.
  async guardar(clave: string, valor: any): Promise<void> {
    await this.listo;
    await this.storage.set(clave, valor);
  }
}
