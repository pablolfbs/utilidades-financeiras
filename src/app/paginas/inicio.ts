import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  template: `
    <h1 class="text-center mb-2">Utilidades financeiras</h1>
    <p class="text-center text-body-secondary mb-4">Ferramentas simples para o dia a dia.</p>
    <div class="row g-3 justify-content-center mx-auto largura">
      @for (f of ferramentas; track f.url) {
        <div class="col-sm-6">
          <a class="card h-100 text-decoration-none" [routerLink]="f.url">
            <div class="card-body">
              <div class="fs-1" aria-hidden="true">{{ f.icone }}</div>
              <h2 class="h5 card-title">{{ f.nome }}</h2>
              <p class="card-text text-body-secondary">{{ f.descricao }}</p>
            </div>
          </a>
        </div>
      }
    </div>
  `,
})
export class Inicio {
  protected readonly ferramentas = [
    { url: '/calculadora', icone: '🧮', nome: 'Calculadora', descricao: 'As quatro operações, com mouse, toque ou teclado.' },
    { url: '/calculadora-financeira', icone: '📈', nome: 'Calculadora financeira', descricao: 'Juros compostos com aportes mensais.' },
    { url: '/cotacao-moedas', icone: '💱', nome: 'Cotação de moedas', descricao: 'Dólar, euro, libra, peso e Bitcoin.' },
    { url: '/conversor-valores', icone: '🔁', nome: 'Conversor de moedas', descricao: 'Converta entre real, dólar, euro, libra e peso.' },
  ];
}
