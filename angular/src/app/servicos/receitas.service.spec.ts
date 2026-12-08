import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { armazenamento } from './armazenamento';
import { ReceitasService } from './receitas.service';

describe('ReceitasService', () => {
  beforeEach(() => {
    // Trocamos o armazenamento por um "falso" em memória, para o teste não depender do Capacitor.
    const memoria = new Map<string, unknown>();
    armazenamento.ler = async <T>(chave: string) => (memoria.get(chave) as T) ?? null;
    armazenamento.salvar = async (chave: string, valor: unknown) => void memoria.set(chave, valor);
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  });

  /** Espera as promessas pendentes (leitura do cache) terminarem. */
  const esperar = () => new Promise((r) => setTimeout(r, 0));

  it('baixa do servidor e guarda', async () => {
    const servico = TestBed.inject(ReceitasService);
    const http = TestBed.inject(HttpTestingController);
    const pronto = servico.carregar();
    await esperar();
    http.expectOne('http://localhost:3000/receitas').flush([{ id: 'x', nome: 'Pão X' }]);
    await pronto;
    expect(servico.origem()).toBe('servidor');
    expect(servico.buscarPorId('x')?.nome).toBe('Pão X');
  });

  it('sem servidor e sem cache, usa as receitas de exemplo', async () => {
    const servico = TestBed.inject(ReceitasService);
    const http = TestBed.inject(HttpTestingController);
    const pronto = servico.carregar();
    await esperar();
    http.expectOne('http://localhost:3000/receitas').error(new ProgressEvent('offline'));
    await pronto;
    expect(servico.origem()).toBe('exemplo');
    expect(servico.receitas().length).toBeGreaterThan(0);
  });
});
