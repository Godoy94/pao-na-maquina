import { Injectable, computed, signal } from '@angular/core';

import { armazenamento } from './armazenamento';

const CHAVE = 'pao-na-maquina:favoritos';

/** Favoritos ficam só no aparelho (o app não tem login). */
@Injectable({ providedIn: 'root' })
export class FavoritosService {
  readonly ids = signal<string[]>([]);
  readonly total = computed(() => this.ids().length);

  constructor() {
    armazenamento.ler<string[]>(CHAVE).then((salvos) => {
      if (salvos) this.ids.set(salvos);
    });
  }

  ehFavorito(id: string): boolean {
    return this.ids().includes(id);
  }

  alternar(id: string): void {
    const atuais = this.ids();
    const novos = atuais.includes(id) ? atuais.filter((f) => f !== id) : [...atuais, id];
    this.ids.set(novos);
    armazenamento.salvar(CHAVE, novos);
  }
}
