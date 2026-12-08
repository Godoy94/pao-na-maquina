import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import type { Receita } from '@pao-na-maquina/motor-assistente';

import exemplo from '../../../../../dados-exemplo/receitas-exemplo.json';
import { ReceitasService } from '../../servicos/receitas.service';

import { AssistentePage } from './assistente.page';

describe('AssistentePage', () => {
  it('responde com cartões de receitas do livro', async () => {
    await TestBed.configureTestingModule({
      imports: [AssistentePage],
      providers: [
        provideRouter([]),
        provideIonicAngular(),
        // Serviço "falso": só devolve as receitas de exemplo.
        { provide: ReceitasService, useValue: { receitas: () => exemplo.receitas as Receita[] } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AssistentePage);
    fixture.componentInstance.enviar('Tenho banana e aveia');
    fixture.detectChanges();
    await fixture.whenStable();

    const tela: HTMLElement = fixture.nativeElement;
    expect(tela.querySelector('.balao-usuario')?.textContent).toContain('banana e aveia');
    const cartoes = [...tela.querySelectorAll('.cartao strong')].map((e) => e.textContent?.trim());
    expect(cartoes).toContain('Pão de Banana, Aveia e Castanha');
  });
});
