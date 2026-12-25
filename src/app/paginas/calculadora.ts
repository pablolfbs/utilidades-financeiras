import { Component, signal } from '@angular/core';
import { estadoInicial, teclar } from '../logica';

const ATALHOS: Record<string, string> = { '.': ',', '-': '−', '*': '×', x: '×', '/': '÷', Enter: '=', Backspace: '⌫', Escape: 'C', Delete: 'C' };

@Component({
  host: { '(document:keydown)': 'atalho($event)' },
  template: `
    <h1 class="text-center mb-4">Calculadora</h1>
    <div class="calculadora mx-auto">
      <div class="text-end text-body-secondary expressao">{{ estado().expressao }}</div>
      <output class="form-control text-end mb-2 visor" aria-live="polite">{{ estado().visor }}</output>
      <div class="teclado" (mousedown)="$event.preventDefault()">
        @for (t of teclas; track t) {
          <button type="button" class="btn" [class]="classe(t)" [attr.data-tecla]="t" [attr.aria-label]="rotulos[t]" (click)="apertar(t)">{{ t }}</button>
        }
      </div>
    </div>
  `,
})
export class Calculadora {
  protected readonly estado = signal(estadoInicial);
  protected readonly teclas = ['C', '⌫', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '±', '0', ',', '='];
  protected readonly rotulos: Record<string, string> = { C: 'Limpar', '⌫': 'Apagar', '÷': 'Dividir', '×': 'Multiplicar', '−': 'Subtrair', '+': 'Somar', '±': 'Trocar sinal', '=': 'Igual' };

  protected classe(t: string) {
    if (t === 'C') return 'btn-outline-danger';
    if (t === '=') return 'btn-primary';
    return '÷×−+'.includes(t) ? 'btn-outline-primary' : 'btn-outline-secondary';
  }

  protected apertar(tecla: string) {
    this.estado.update((e) => teclar(e, tecla));
  }

  protected atalho(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Enter em um botão ou link focado continua acionando o próprio elemento
    if (e.key === 'Enter' && (e.target as Element).closest?.('button, a')) return;
    const tecla = ATALHOS[e.key] ?? e.key;
    if (/^([0-9]|[,+−×÷=%⌫C])$/.test(tecla)) {
      e.preventDefault();
      this.apertar(tecla);
    }
  }
}
