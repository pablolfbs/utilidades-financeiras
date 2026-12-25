import { calcularInvestimento, converter, estadoInicial, lerMascara, teclar } from './logica';

const digitar = (teclas: string) => [...teclas].reduce(teclar, estadoInicial);
const perto = (a: number, b: number) => expect(a).toBeCloseTo(b, 2);

test('calculadora', () => {
    const casos = {
        '2+3=': '5', '0,1+0,2=': '0,3', '2+3×4=': '20', '9÷0=': 'Erro', '7+×2=': '14',
        '200+10%=': '220', '50×10%=': '5', '5±+2=': '-3', '1,,5': '1,5', '12⌫': '1', '9÷0=7': '7', '00,5': '0,5',
        '10%5': '5', '5=3': '3', '1,0±5': '-1,05', '1234567890123+1=': '1234567890124', '200+10%+': '220',
    };
    for (const [teclas, esperado] of Object.entries(casos)) expect(digitar(teclas).visor, teclas).toBe(esperado);
    expect(digitar('8+C').expressao).toBe('');
});

test('juros compostos', () => {
    perto(calcularInvestimento({ inicial: 1000, mensal: 0, taxa: 0.01, meses: 12 }).montante, 1126.83);
    perto(calcularInvestimento({ inicial: 0, mensal: 100, taxa: 0.01, meses: 3 }).montante, 303.01);
    expect(calcularInvestimento({ inicial: 10, mensal: 10, taxa: 0, meses: 2 }).montante).toBe(30);
    for (const meses of [0, 721, 1.5]) expect(() => calcularInvestimento({ inicial: 1, mensal: 0, taxa: 0, meses })).toThrow();
});

test('máscara e conversão', () => {
    expect(lerMascara('R$ 1.234,56')).toBe(1234.56);
    expect(converter(10, 'USD', 'BRL', { USD: 5, BRL: 1, EUR: 6, GBP: 7, ARS: 0.004 })).toBe(50);
    expect(converter(50, 'BRL', 'USD', { USD: 5, BRL: 1, EUR: 6, GBP: 7, ARS: 0.004 })).toBe(10);
});
