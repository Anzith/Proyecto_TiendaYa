import { Injectable } from '@angular/core';
import { Pedido } from '../models/pedido';

/**
 * No tenemos un servidor propio, así que usamos JSONPlaceholder, una API pública
 * de prueba. Recibe el pedido por POST y responde con un id, como lo haría un
 * servidor real. Lo importante es que necesita internet de verdad.
 */
const URL_API = 'https://jsonplaceholder.typicode.com/posts';

/** Si el servidor tarda más de 8 segundos, damos el envío por fallido. */
const TIEMPO_MAXIMO = 8000;

/**
 * Todo lo que va al servidor pasa por aquí. Si algún día cambiamos de servidor,
 * este es el único archivo que hay que tocar.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  /**
   * Manda el pedido al servidor y devuelve el id que le asignó.
   * Si no hay internet, el servidor falla o tarda demasiado, lanza un error
   * para que quien lo llamó decida qué hacer (por ejemplo, intentarlo más tarde).
   */
  async enviarPedido(pedido: Pedido): Promise<number> {
    const respuesta = await fetch(URL_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `Pedido ${pedido.id}`,
        body: JSON.stringify({ items: pedido.items.length, total: pedido.total, fecha: pedido.fecha }),
        userId: 1,
      }),
      signal: AbortSignal.timeout(TIEMPO_MAXIMO),
    });
    if (!respuesta.ok) {
      throw new Error(`El servidor respondió ${respuesta.status}`);
    }
    const datos: { id: number } = await respuesta.json();
    return datos.id;
  }
}
