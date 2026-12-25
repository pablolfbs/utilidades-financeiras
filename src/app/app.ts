import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  protected readonly aberto = signal(false);
  protected readonly links = [
    { url: '/', nome: 'Início' },
    { url: '/calculadora', nome: 'Calculadora' },
    { url: '/calculadora-financeira', nome: 'Calculadora financeira' },
    { url: '/cotacao-moedas', nome: 'Cotação de moedas' },
    { url: '/conversor-valores', nome: 'Conversor de moedas' },
  ];

  protected alternarTema() {
    const raiz = document.documentElement;
    raiz.dataset['bsTheme'] = raiz.dataset['bsTheme'] === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', raiz.dataset['bsTheme']);
  }
}
