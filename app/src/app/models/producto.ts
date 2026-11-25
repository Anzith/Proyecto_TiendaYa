export type Categoria = 'Ropa' | 'Tecnología' | 'Hogar';

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  categoria: Categoria;
  variante: string;
  imagen: string;
  descripcion: string;
}

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}
