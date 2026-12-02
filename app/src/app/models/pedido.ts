import { ItemCarrito } from './producto';

/**
 * 'pendiente': el pedido solo está guardado en el celular.
 * 'sincronizado': el servidor ya lo recibió.
 */
export type EstadoPedido = 'pendiente' | 'sincronizado';

/** Un pedido hecho por el usuario. Es lo que guardamos en el celular cuando no hay internet. */
export interface Pedido {
  /** Código corto que se genera en el celular, por ejemplo "4F7KQ2". */
  id: string;
  /** Cuándo se hizo el pedido, en formato ISO. */
  fecha: string;
  items: ItemCarrito[];
  subtotal: number;
  descuento: number;
  envio: number;
  total: number;
  estado: EstadoPedido;
  /** El id que le dio el servidor. Solo aparece cuando ya se sincronizó. */
  idRemoto?: number;
  /** Cuándo lo recibió el servidor. Solo aparece cuando ya se sincronizó. */
  sincronizadoEn?: string;
}
