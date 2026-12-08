import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import type { Receita } from '@pao-na-maquina/motor-assistente';
import { firstValueFrom, timeout } from 'rxjs';

import exemplo from '../../../../dados-exemplo/receitas-exemplo.json';
import { environment } from '../../environments/environment';

import { armazenamento } from './armazenamento';

export type OrigemDosDados = 'servidor' | 'cache' | 'exemplo';

const CHAVE_CACHE = 'pao-na-maquina:receitas';

/**
 * Carrega as receitas com a estratégia "offline primeiro":
 *   1. cache do aparelho (abre na hora, mesmo sem internet);
 *   2. GET /receitas no back-end para atualizar o cache;
 *   3. se nunca baixou nada, usa as receitas de exemplo que vêm com o app.
 *
 * Os dados ficam em "signals": as telas que leem receitas() se atualizam sozinhas.
 */
@Injectable({ providedIn: 'root' })
export class ReceitasService {
  private readonly http = inject(HttpClient);

  readonly receitas = signal<Receita[]>([]);
  readonly carregando = signal(true);
  readonly origem = signal<OrigemDosDados | null>(null);

  private carregamento: Promise<void> | null = null;

  /** Pode ser chamado várias vezes: só carrega uma vez. */
  carregar(): Promise<void> {
    this.carregamento ??= this.fazerCarregamento();
    return this.carregamento;
  }

  buscarPorId(id: string): Receita | undefined {
    return this.receitas().find((r) => r.id === id);
  }

  private async fazerCarregamento(): Promise<void> {
    const doCache = await armazenamento.ler<Receita[]>(CHAVE_CACHE).catch(() => null);
    if (doCache) {
      this.receitas.set(doCache);
      this.origem.set('cache');
      this.carregando.set(false);
    }
    try {
      const doServidor = await firstValueFrom(
        this.http.get<Receita[]>(`${environment.urlApi}/receitas`).pipe(timeout(8000)),
      );
      this.receitas.set(doServidor);
      this.origem.set('servidor');
      await armazenamento.salvar(CHAVE_CACHE, doServidor);
    } catch {
      // Sem internet ou back-end desligado. Se também não havia cache, usamos o exemplo.
      if (!doCache) {
        this.receitas.set(exemplo.receitas as Receita[]);
        this.origem.set('exemplo');
      }
    } finally {
      this.carregando.set(false);
    }
  }
}
