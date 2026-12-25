import { Component, computed, inject, signal } from '@angular/core';
import { Cotacoes } from '../cotacoes';
import { MOEDAS, Moeda, converter, dataDaCotacao, formatarDecimal, lerMascara } from '../logica';

type Lado = 'de' | 'para';

@Component({
  template: `
    <h1 class="text-center mb-4">Conversor de moedas</h1>
    <div class="mx-auto largura">
      <div class="row g-3 align-items-end">
        @for (lado of lados; track lado) {
          @if (lado === 'para') {
            <div class="col-md-auto text-center">
              <button type="button" class="btn btn-outline-secondary" aria-label="Inverter moedas" (click)="inverter()">⇄</button>
            </div>
          }
          <div class="col-md">
            <label [for]="'moeda-' + lado" class="form-label">{{ lado === 'de' ? 'De' : 'Para' }}</label>
            <select [id]="'moeda-' + lado" class="form-select mb-2" (change)="trocar(lado, $event)">
              @for (m of moedas; track m[0]) {
                <option [value]="m[0]" [selected]="moeda[lado]() === m[0]">{{ m[1] }} ({{ m[0] }})</option>
              }
            </select>
            <input class="form-control" inputmode="numeric" autocomplete="off" [attr.aria-label]="'Valor: ' + (lado === 'de' ? 'De' : 'Para')"
              [value]="valores()[lado]" (input)="digitar(lado, $event)">
          </div>
        }
      </div>
      <div class="text-body-secondary mt-3" role="status">{{ status() }}</div>
    </div>
  `,
})
export class Conversor {
  protected readonly lados: Lado[] = ['de', 'para'];
  protected readonly moedas = Object.entries(MOEDAS);
  protected readonly moeda = { de: signal<Moeda>('USD'), para: signal<Moeda>('BRL') };
  private readonly digitado = signal<{ lado: Lado; texto: string }>({ lado: 'de', texto: '1,00' });
  private readonly emReais = signal<Record<Moeda, number> | null>(null);
  protected readonly status = signal('Carregando cotações…');

  protected readonly valores = computed(() => {
    const { lado, texto } = this.digitado();
    const outro: Lado = lado === 'de' ? 'para' : 'de';
    const taxas = this.emReais();
    const convertido = taxas
      ? formatarDecimal(converter(lerMascara(texto), this.moeda[lado](), this.moeda[outro](), taxas), 6)
      : '0,00';
    return { [lado]: texto, [outro]: convertido } as Record<Lado, string>;
  });

  constructor() {
    const estrangeiras = ['USD', 'EUR', 'GBP', 'ARS'] as const;
    inject(Cotacoes).buscar(estrangeiras.map((m) => `${m}-BRL`)).subscribe({
      next: (dados) => {
        const em = (m: string) => Number(dados[`${m}BRL`].bid);
        this.emReais.set({ BRL: 1, USD: em('USD'), EUR: em('EUR'), GBP: em('GBP'), ARS: em('ARS') });
        this.status.set(`Cotação do dólar de ${dataDaCotacao(dados['USDBRL'].create_date)}`);
      },
      error: () => this.status.set('Não foi possível carregar as cotações. Recarregue a página para tentar de novo.'),
    });
  }

  protected digitar(lado: Lado, e: Event) {
    const input = e.target as HTMLInputElement;
    input.value = formatarDecimal(lerMascara(input.value));
    this.digitado.set({ lado, texto: input.value });
  }

  protected trocar(lado: Lado, e: Event) {
    this.moeda[lado].set((e.target as HTMLSelectElement).value as Moeda);
  }

  protected inverter() {
    const de = this.moeda.de();
    this.moeda.de.set(this.moeda.para());
    this.moeda.para.set(de);
  }
}
