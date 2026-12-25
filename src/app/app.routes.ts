import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', title: 'Início · Utilidades financeiras', loadComponent: () => import('./paginas/inicio').then((m) => m.Inicio) },
  { path: 'calculadora', title: 'Calculadora · Utilidades financeiras', loadComponent: () => import('./paginas/calculadora').then((m) => m.Calculadora) },
  { path: 'calculadora-financeira', title: 'Calculadora financeira · Utilidades financeiras', loadComponent: () => import('./paginas/financeira').then((m) => m.Financeira) },
  { path: 'cotacao-moedas', title: 'Cotação de moedas · Utilidades financeiras', loadComponent: () => import('./paginas/cotacao').then((m) => m.Cotacao) },
  { path: 'conversor-valores', title: 'Conversor de moedas · Utilidades financeiras', loadComponent: () => import('./paginas/conversor').then((m) => m.Conversor) },
  { path: '**', redirectTo: '' },
];
