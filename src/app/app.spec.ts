import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Calculadora } from './paginas/calculadora';
import { Financeira } from './paginas/financeira';

describe('telas', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes)] }));

  it('soma pelos botões da calculadora', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/calculadora', Calculadora);
    const tela = harness.routeNativeElement!;
    for (const t of '7+8=') tela.querySelector<HTMLButtonElement>(`[data-tecla="${t}"]`)!.click();
    await harness.fixture.whenStable();
    expect(tela.querySelector('output')!.textContent).toBe('15');
  });

  it('calcula juros pelo formulário', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/calculadora-financeira', Financeira);
    const tela = harness.routeNativeElement!;
    for (const [id, valor] of [['inicial', '100000'], ['taxa', '100']]) {
      const campo = tela.querySelector<HTMLInputElement>(`#${id}`)!;
      campo.value = valor;
      campo.dispatchEvent(new Event('input'));
    }
    tela.querySelector('form')!.requestSubmit();
    await harness.fixture.whenStable();
    expect(tela.querySelector('dl')!.textContent).toContain('1.126,83');
  });
});
