import { Component, signal } from '@angular/core';
import { calcularInvestimento, formatarDecimal, formatarMoeda, lerMascara } from '../logica';

@Component({
  template: `
    <h1 class="text-center mb-4">Calculadora financeira</h1>
    <form class="mx-auto formulario" novalidate (submit)="calcular($event)" (reset)="limpar($event)">
      @for (c of campos; track c.id) {
        <div class="mb-3">
          <label [for]="c.id" class="form-label">{{ c.rotulo }}</label>
          <input [id]="c.id" class="form-control" inputmode="numeric" autocomplete="off" [value]="c.valor()" (input)="digitar(c, $event)">
        </div>
      }
      @if (erro()) {
        <div class="alert alert-danger" role="alert">{{ erro() }}</div>
      }
      @if (resultado(); as r) {
        <dl class="row card card-body flex-row mx-0">
          <dt class="col-6">Valor investido</dt><dd class="col-6 text-end">{{ moeda(r.investido) }}</dd>
          <dt class="col-6">Rendimento</dt><dd class="col-6 text-end text-success">{{ moeda(r.rendimento) }}</dd>
          <dt class="col-6 mb-0">Valor total</dt><dd class="col-6 text-end fw-bold mb-0">{{ moeda(r.montante) }}</dd>
        </dl>
      }
      <button type="submit" class="btn btn-primary w-100">Calcular</button>
      <button type="reset" class="btn btn-link w-100">Limpar campos</button>
    </form>
  `,
})
export class Financeira {
  protected readonly moeda = formatarMoeda;
  private readonly inicial = signal('0,00');
  private readonly mensal = signal('0,00');
  private readonly taxa = signal('0,00');
  private readonly meses = signal('12');
  protected readonly campos = [
    { id: 'inicial', rotulo: 'Investimento inicial (R$)', valor: this.inicial, mascara: true },
    { id: 'mensal', rotulo: 'Investimento mensal (R$)', valor: this.mensal, mascara: true },
    { id: 'taxa', rotulo: 'Taxa de juros ao mês (%)', valor: this.taxa, mascara: true },
    { id: 'meses', rotulo: 'Quantidade de meses (1 a 720)', valor: this.meses, mascara: false },
  ];
  protected readonly resultado = signal<ReturnType<typeof calcularInvestimento> | null>(null);
  protected readonly erro = signal('');

  protected digitar(campo: (typeof this.campos)[number], e: Event) {
    const input = e.target as HTMLInputElement;
    input.value = campo.mascara ? formatarDecimal(lerMascara(input.value)) : input.value.replace(/\D/g, '');
    campo.valor.set(input.value);
  }

  protected calcular(e: Event) {
    e.preventDefault();
    this.erro.set('');
    this.resultado.set(null);
    try {
      this.resultado.set(calcularInvestimento({
        inicial: lerMascara(this.inicial()),
        mensal: lerMascara(this.mensal()),
        taxa: lerMascara(this.taxa()) / 100,
        meses: Number(this.meses()),
      }));
    } catch (falha) {
      this.erro.set((falha as Error).message);
    }
  }

  protected limpar(e: Event) {
    e.preventDefault();
    for (const c of this.campos) c.valor.set(c.mascara ? '0,00' : '12');
    this.erro.set('');
    this.resultado.set(null);
  }
}
