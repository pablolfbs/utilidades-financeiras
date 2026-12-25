// Regras sem DOM, cobertas por logica.spec.ts

export const formatarMoeda = (valor: number, moeda = 'BRL', casas = 2) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: moeda, minimumFractionDigits: casas }).format(valor);

export const formatarDecimal = (valor: number, casasPequenas = 2) =>
  valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: valor !== 0 && Math.abs(valor) < 1 ? casasPequenas : 2 });

// Máscara de digitação: os dígitos entram pela direita, como centavos.
export const lerMascara = (texto: string) => Number(texto.replace(/\D/g, '')) / 100;

export interface Investimento {
  inicial: number;
  mensal: number;
  /** fração ao mês: 1% = 0.01 */
  taxa: number;
  meses: number;
}

/** Juros compostos com aportes no fim de cada mês. */
export function calcularInvestimento({ inicial, mensal, taxa, meses }: Investimento) {
  if (!Number.isInteger(meses) || meses < 1 || meses > 720) {
    throw new RangeError('Informe um período entre 1 e 720 meses.');
  }
  const fator = (1 + taxa) ** meses;
  const montante = inicial * fator + mensal * (taxa === 0 ? meses : (fator - 1) / taxa);
  if (!Number.isFinite(montante)) throw new RangeError('Valores grandes demais para calcular.');
  const investido = inicial + mensal * meses;
  return { investido, rendimento: montante - investido, montante };
}

export const MOEDAS = { BRL: 'Real', USD: 'Dólar', EUR: 'Euro', GBP: 'Libra', ARS: 'Peso argentino' } as const;
export type Moeda = keyof typeof MOEDAS;

/** Converte usando quanto vale, em reais, uma unidade de cada moeda. */
export const converter = (valor: number, de: Moeda, para: Moeda, emReais: Record<Moeda, number>) =>
  (valor * emReais[de]) / emReais[para];

export interface Estado {
  visor: string;
  anterior: string;
  operador: Operador | null;
  novo: boolean;
  expressao: string;
  /** o visor mostra um resultado de %: o próximo dígito o substitui */
  percentual?: boolean;
}

export const estadoInicial: Estado = { visor: '0', anterior: '', operador: null, novo: true, expressao: '' };

const OPERACOES = {
  '+': (a: number, b: number) => a + b,
  '−': (a: number, b: number) => a - b,
  '×': (a: number, b: number) => a * b,
  '÷': (a: number, b: number) => a / b,
};
type Operador = keyof typeof OPERACOES;
const ehOperador = (tecla: string): tecla is Operador => Object.hasOwn(OPERACOES, tecla);

const numero = (texto: string) => Number(texto.replace(',', '.'));
// 15 dígitos significativos escondem o erro binário (0,1 + 0,2)
const texto = (n: number) => (Number.isFinite(n) ? String(Number(n.toPrecision(15))).replace('.', ',') : 'Erro');

export function teclar(estado: Estado, tecla: string): Estado {
  if (tecla === 'C' || (estado.visor === 'Erro' && !/^[0-9,]$/.test(tecla))) return estadoInicial;
  if (estado.visor === 'Erro') estado = estadoInicial;
  const { visor, anterior, operador, novo } = estado;

  if (/^[0-9]$/.test(tecla)) {
    if (!novo && visor.replace(/\D/g, '').length >= 15) return estado;
    return { ...estado, visor: novo || estado.percentual || visor === '0' ? tecla : visor + tecla, novo: false, percentual: false };
  }
  if (tecla === ',') {
    if (novo || estado.percentual) return { ...estado, visor: '0,', novo: false, percentual: false };
    return visor.includes(',') ? estado : { ...estado, visor: visor + ',' };
  }
  if (tecla === '⌫') {
    if (novo) return estado;
    const resto = visor.slice(0, -1);
    return { ...estado, visor: resto === '' || resto === '-' ? '0' : resto };
  }
  // troca só o sinal do texto, para não perder a vírgula nem os zeros já digitados
  if (tecla === '±') {
    const trocado = visor.startsWith('-') ? visor.slice(1) : numero(visor) === 0 ? visor : `-${visor}`;
    return { ...estado, visor: trocado };
  }
  if (tecla === '%') {
    // 200 + 10% soma 10% de 200; em × e ÷, 10% vale 0,1
    const base = operador === '+' || operador === '−' ? numero(anterior) : 1;
    return { ...estado, visor: texto((base * numero(visor)) / 100), novo: false, percentual: true };
  }
  if (ehOperador(tecla)) {
    // dois operadores seguidos: vale o último
    const acumulado = operador && !novo
      ? texto(OPERACOES[operador](numero(anterior), numero(visor)))
      : operador ? anterior : visor;
    if (acumulado === 'Erro') return { ...estadoInicial, visor: 'Erro' };
    return { visor: acumulado, anterior: acumulado, operador: tecla, novo: true, expressao: `${acumulado} ${tecla}` };
  }
  if (tecla === '=' && operador) {
    const resultado = texto(OPERACOES[operador](numero(anterior), numero(visor)));
    return { ...estadoInicial, visor: resultado, expressao: `${anterior} ${operador} ${visor} =` };
  }
  // "=" sem operação encerra o número: o próximo dígito começa outro
  if (tecla === '=') return { ...estado, novo: true };
  return estado;
}

/** "2026-12-24 09:30:00" (hora de Brasília, como a API manda) → "24/12/2026 09:30" */
export const dataDaCotacao = (data: string) =>
  data.replace(/^(\d+)-(\d+)-(\d+) (\d+:\d+).*$/, '$3/$2/$1 $4');
