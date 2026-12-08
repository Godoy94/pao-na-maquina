import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, NavController } from '@ionic/angular';
import {
  DEGRADES,
  ILUSTRACOES,
  gruposDoTamanho,
  ilustracaoDaReceita,
  nomeDaCategoria,
  resumoDaMaquina,
  tamanhosDaReceita,
  tomDaReceita,
} from '@pao-na-maquina/motor-assistente';

import { IconeComponent } from '../../compartilhado/icone.component';
import { SvgSeguroPipe } from '../../compartilhado/svg-seguro.pipe';
import { FavoritosService } from '../../servicos/favoritos.service';
import { ReceitasService } from '../../servicos/receitas.service';

/** Tela "Detalhe da receita": tamanho, checklist de ingredientes, card "Na máquina" e modo de preparo. */
@Component({
  selector: 'app-detalhe',
  imports: [IonContent, IconeComponent, SvgSeguroPipe],
  templateUrl: './detalhe.page.html',
  styleUrl: './detalhe.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetalhePage {
  private readonly servico = inject(ReceitasService);
  private readonly favoritos = inject(FavoritosService);
  private readonly nav = inject(NavController);
  private readonly router = inject(Router);

  /** Vem da rota /receita/:id (o Angular liga o parâmetro ao input). */
  readonly id = input.required<string>();

  readonly carregando = this.servico.carregando;
  readonly receita = computed(() => this.servico.buscarPorId(this.id()));
  readonly tamanhos = computed(() => (this.receita() ? tamanhosDaReceita(this.receita()!) : []));
  readonly tamanho = signal<string | null>(null);
  /** Itens já separados, guardados como "indiceDoGrupo-indiceDoItem". */
  readonly marcados = signal<Set<string>>(new Set());

  readonly grupos = computed(() => (this.receita() ? gruposDoTamanho(this.receita()!, this.tamanho()) : []));
  readonly totalItens = computed(() => this.grupos().reduce((soma, g) => soma + g.itens.length, 0));
  readonly maquina = computed(() => (this.receita() ? resumoDaMaquina(this.receita()!) : []));
  readonly favorito = computed(() => this.favoritos.ids().includes(this.id()));
  readonly capa = computed(() => {
    const r = this.receita();
    if (!r) return null;
    const [de, ate] = DEGRADES[tomDaReceita(r)];
    return { fundo: `linear-gradient(145deg, ${de}, ${ate})`, desenho: ILUSTRACOES[ilustracaoDaReceita(r)] };
  });
  readonly nomeDaCategoria = nomeDaCategoria;

  constructor() {
    // Quando a receita aparece, começa no tamanho do meio (600 g quando existe), como no mockup.
    effect(() => {
      const t = this.tamanhos();
      this.tamanho.set(t.includes('600 g') ? '600 g' : (t[0] ?? null));
    });
  }

  trocarTamanho(novo: string): void {
    this.tamanho.set(novo);
    this.marcados.set(new Set()); // outra lista, recomeça o checklist
  }

  marcar(chave: string): void {
    const novo = new Set(this.marcados());
    if (novo.has(chave)) novo.delete(chave);
    else novo.add(chave);
    this.marcados.set(novo);
  }

  alternarFavorito(): void {
    this.favoritos.alternar(this.id());
  }

  voltar(): void {
    this.nav.back();
  }

  async compartilhar(): Promise<void> {
    const r = this.receita();
    if (!r) return;
    const ingredientes = this.grupos()
      .map((g) => `${g.rotulo}\n${g.itens.map((i) => `• ${i}`).join('\n')}`)
      .join('\n\n');
    const texto = `${r.nome}\n\n${ingredientes}\n\n${r.passos.map((p, i) => `${i + 1}. ${p}`).join('\n')}`;
    // navigator.share abre o menu de compartilhar do celular; no computador copiamos o texto.
    if (navigator.share) await navigator.share({ title: r.nome, text: texto }).catch(() => undefined);
    else await navigator.clipboard?.writeText(texto);
  }
}
