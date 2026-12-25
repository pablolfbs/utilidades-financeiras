import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Cotacoes } from '../cotacoes';
import { dataDaCotacao, formatarMoeda } from '../logica';

const MOEDAS = [
  { de: 'USD', para: 'BRL', nome: 'Dólar' },
  { de: 'EUR', para: 'BRL', nome: 'Euro' },
  { de: 'GBP', para: 'BRL', nome: 'Libra esterlina' },
  { de: 'ARS', para: 'BRL', nome: 'Peso argentino' },
  { de: 'BTC', para: 'BRL', nome: 'Bitcoin em reais' },
  { de: 'BTC', para: 'USD', nome: 'Bitcoin em dólares' },
];

@Component({
  template: `
    <h1 class="text-center mb-4">Cotação de moedas</h1>
    <div class="mx-auto largura">
      <div class="text-center text-body-secondary mb-3" role="status">{{ status() }}</div>
      <ul class="list-group">
        @for (l of linhas(); track l.nome) {
          <li class="list-group-item d-flex justify-content-between align-items-center gap-2">
            <span>{{ l.nome }}</span>
            <span class="text-end">
              <strong>{{ l.preco }}</strong>
              <small class="d-block" [class.text-success]="l.variacao > 0" [class.text-danger]="l.variacao < 0">{{ l.delta }}</small>
            </span>
          </li>
        }
      </ul>
      <p class="small text-body-secondary mt-3">Fonte: <a href="https://docs.awesomeapi.com.br/api-de-moedas">AwesomeAPI</a>. Atualiza a cada minuto.</p>
    </div>
  `,
})
export class Cotacao {
  private readonly cotacoes = inject(Cotacoes);
  protected readonly linhas = signal<{ nome: string; preco: string; variacao: number; delta: string }[]>([]);
  protected readonly status = signal('Carregando…');

  constructor() {
    this.atualizar();
    const relogio = setInterval(() => { if (!document.hidden) this.atualizar(); }, 60_000);
    inject(DestroyRef).onDestroy(() => clearInterval(relogio));
  }

  private atualizar() {
    this.cotacoes.buscar(MOEDAS.map((m) => `${m.de}-${m.para}`)).subscribe({
      next: (dados) => {
        this.linhas.set(MOEDAS.map(({ de, para, nome }) => {
          const c = dados[de + para];
          const variacao = Number(c.pctChange);
          const seta = variacao > 0 ? '▲ +' : variacao < 0 ? '▼ ' : '';
          return {
            nome,
            variacao,
            // o peso vale centavos: 4 casas
            preco: formatarMoeda(Number(c.bid), para, de === 'ARS' ? 4 : 2),
            delta: `${seta}${variacao.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}%`,
          };
        }));
        this.status.set(`Cotação do dólar de ${dataDaCotacao(dados['USDBRL'].create_date)} · consultada às ${new Date().toLocaleTimeString('pt-BR')}`);
      },
      error: () => this.status.set(this.linhas().length
        ? 'Sem conexão com a fonte; mostrando as últimas cotações recebidas.'
        : 'Não foi possível carregar as cotações. Nova tentativa em um minuto.'),
    });
  }
}
