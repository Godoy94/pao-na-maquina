import { ChangeDetectionStrategy, Component, computed, inject, signal, type WritableSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { CATEGORIAS, filtrarReceitas, nomeDaCategoria, type CategoriaId } from '@pao-na-maquina/motor-assistente';

import { CartaoReceitaComponent } from '../../compartilhado/cartao-receita.component';
import { IconeComponent } from '../../compartilhado/icone.component';
import { ReceitasService } from '../../servicos/receitas.service';

/** Tela "Receitas": busca, filtros por categoria/dieta/tamanho e a lista. */
@Component({
  selector: 'app-receitas',
  imports: [IonContent, FormsModule, RouterLink, CartaoReceitaComponent, IconeComponent],
  templateUrl: './receitas.page.html',
  styleUrl: './receitas.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReceitasPage {
  private readonly servico = inject(ReceitasService);

  readonly categorias = CATEGORIAS;
  readonly filtrosDeDieta = [
    { tag: 'sem-acucar', nome: 'Sem açúcar' },
    { tag: 'sem-gluten', nome: 'Sem glúten' },
    { tag: 'integral', nome: 'Integral' },
    { tag: 'rapido', nome: 'Rápido' },
  ];
  readonly tamanhosDisponiveis = ['450 g', '600 g', '900 g'];

  readonly categoria = signal<CategoriaId | null>(null);
  readonly busca = signal('');
  readonly tag = signal<string | null>(null);
  readonly tamanho = signal<string | null>(null);
  readonly mostrarCategorias = signal(false);
  readonly carregando = this.servico.carregando;

  // computed refaz o filtro sozinho quando qualquer signal usado aqui muda.
  readonly lista = computed(() =>
    filtrarReceitas(this.servico.receitas(), {
      categoria: this.categoria(),
      busca: this.busca(),
      tags: this.tag() ? [this.tag()!] : [],
      tamanho: this.tamanho(),
    }),
  );
  readonly titulo = computed(() => (this.categoria() ? nomeDaCategoria(this.categoria()!) : 'Receitas'));

  constructor() {
    // A tela Início pode abrir esta com ?categoria=paes ou ?busca=banana
    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((parametros) => {
        if (parametros.has('categoria')) this.categoria.set((parametros.get('categoria') as CategoriaId) || null);
        if (parametros.has('busca')) this.busca.set(parametros.get('busca') ?? '');
      });
  }

  /** Clicar no filtro já ativo desliga o filtro. */
  alternar<T>(alvo: WritableSignal<T | null>, valor: T): void {
    alvo.set(alvo() === valor ? null : valor);
  }
}
