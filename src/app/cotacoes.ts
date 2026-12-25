import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { timeout } from 'rxjs';

export interface Cotacao {
  bid: string;
  pctChange: string;
  create_date: string;
}

@Injectable({ providedIn: 'root' })
export class Cotacoes {
  private readonly http = inject(HttpClient);

  /** Ex.: buscar(['USD-BRL']) → { USDBRL: { bid, pctChange } } */
  buscar(pares: string[]) {
    return this.http
      .get<Record<string, Cotacao>>(`https://economia.awesomeapi.com.br/last/${pares.join(',')}`, { cache: 'no-store' })
      .pipe(timeout(10_000));
  }
}
