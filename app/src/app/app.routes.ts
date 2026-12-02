import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage) },
  { path: 'catalogo', loadComponent: () => import('./pages/catalogo/catalogo.page').then((m) => m.CatalogoPage) },
  { path: 'carrito', loadComponent: () => import('./pages/carrito/carrito.page').then((m) => m.CarritoPage) },
  { path: 'producto/:id', loadComponent: () => import('./pages/producto/producto.page').then((m) => m.ProductoPage) },
  { path: 'pedidos', loadComponent: () => import('./pages/pedidos/pedidos.page').then((m) => m.PedidosPage) },
  { path: '**', redirectTo: 'login' },
];
