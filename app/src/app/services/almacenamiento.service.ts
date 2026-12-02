import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';

@Injectable({
  providedIn: 'root'
})
export class AlmacenamientoService {

  private storage = new Storage();
  private listo = this.storage.create();

  // Obtener datos guardados localmente
  async obtener(clave: string): Promise<any> {
    await this.listo;
    return this.storage.get(clave);
  }

  // Guardar datos en el dispositivo
  async guardar(clave: string, valor: any): Promise<void> {
    await this.listo;
    await this.storage.set(clave, valor);
  }
}