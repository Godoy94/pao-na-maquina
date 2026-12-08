import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  NOMES_DAS_TAGS,
  ilustracaoDaReceita,
  resumoDosTamanhos,
  tomDaReceita,
  type Receita,
} from '@pao-na-maquina/motor-assistente';

import { FavoritosService } from '../servicos/favoritos.service';

import { IconeComponent } from './icone.component';
import { IlustracaoComponent } from './ilustracao.component';

/** Cartão de receita usado na lista e nos favoritos. */
@Component({
  selector: 'app-cartao-receita',
  imports: [RouterLink, IconeComponent, IlustracaoComponent],
  template: `
    <a class="cartao" [routerLink]="['/receita', receita().id]" [attr.aria-label]="'Abrir ' + receita().nome">
      <app-ilustracao [tipo]="ilustracao()" [tom]="tom()" [tamanho]="76" />
      <div class="meio">
        <h3 class="serifa">{{ receita().nome }}</h3>
        <div class="selos">
          @if (receita().ciclo) {
            <span class="selo">{{ receita().ciclo }}</span>
          }
          @if (tamanhos()) {
            <span class="selo bege">{{ tamanhos() }}</span>
          }
          @for (tag of tagsVisiveis(); track tag) {
            <span class="selo salvia">{{ nomesDasTags[tag] }}</span>
          }
        </div>
      </div>
      <button
        class="coracao"
        type="button"
        (click)="alternarFavorito($event)"
        [attr.aria-label]="favorito() ? 'Tirar dos favoritos' : 'Salvar nos favoritos'"
      >
        <app-icone nome="heart" [cor]="favorito() ? '#C25A1C' : '#7E6653'" [tamanho]="20" [preenchido]="favorito()" />
      </button>
    </a>
  `,
  styles: `
    .cartao {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px;
      border-radius: 20px;
      background: var(--cartao);
      border: 1.5px solid var(--linha);
      box-shadow: var(--sombra);
      text-decoration: none;
      color: inherit;
    }
    .meio {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }
    h3 {
      margin: 0;
      font-size: 18px;
      color: var(--tinta);
    }
    .coracao {
      width: 40px;
      height: 40px;
      border-radius: 20px;
      border: 0;
      background: var(--bege);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartaoReceitaComponent {
  private readonly favoritos = inject(FavoritosService);

  readonly receita = input.required<Receita>();
  readonly nomesDasTags = NOMES_DAS_TAGS;

  readonly ilustracao = computed(() => ilustracaoDaReceita(this.receita()));
  readonly tom = computed(() => tomDaReceita(this.receita()));
  readonly tamanhos = computed(() => resumoDosTamanhos(this.receita()));
  // Só tags "de dieta" aparecem no cartão, para não poluir.
  readonly tagsVisiveis = computed(() =>
    this.receita().tags.filter((t) => ['sem-gluten', 'sem-acucar', 'integral'].includes(t)),
  );
  readonly favorito = computed(() => this.favoritos.ids().includes(this.receita().id));

  alternarFavorito(evento: Event): void {
    // Sem isto o clique no coração também abriria a receita.
    evento.preventDefault();
    evento.stopPropagation();
    this.favoritos.alternar(this.receita().id);
  }
}
