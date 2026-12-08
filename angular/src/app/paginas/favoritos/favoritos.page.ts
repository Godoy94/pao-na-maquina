import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';

import { CartaoReceitaComponent } from '../../compartilhado/cartao-receita.component';
import { IconeComponent } from '../../compartilhado/icone.component';
import { FavoritosService } from '../../servicos/favoritos.service';
import { ReceitasService } from '../../servicos/receitas.service';

/** Tela "Favoritos": receitas salvas neste aparelho. */
@Component({
  selector: 'app-favoritos',
  imports: [IonContent, RouterLink, CartaoReceitaComponent, IconeComponent],
  template: `
    <ion-content>
      <div class="pagina">
        <h1 class="serifa">Favoritos</h1>
        <p class="subtitulo">Ficam salvos só neste aparelho</p>
        <div class="lista">
          @for (receita of lista(); track receita.id) {
            <app-cartao-receita [receita]="receita" />
          } @empty {
            <div class="vazio">
              <span class="circulo"><app-icone nome="heart" cor="#C25A1C" [tamanho]="30" /></span>
              <h2 class="serifa">Você ainda não salvou nenhuma receita.</h2>
              <p>Toque no coração de uma receita para guardá-la aqui.</p>
              <a class="chip ativo" routerLink="/abas/receitas">Ver receitas</a>
            </div>
          }
        </div>
      </div>
    </ion-content>
  `,
  styles: `
    h1 {
      font-size: 28px;
      margin: 0;
    }
    .subtitulo {
      margin: 0 0 16px;
      color: var(--suave);
      font-size: 14px;
    }
    .lista {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .vazio {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      margin-top: 40px;
      text-align: center;
    }
    .vazio h2 {
      font-size: 18px;
      margin: 0;
    }
    .vazio p {
      margin: 0 0 6px;
      color: var(--suave);
      font-size: 14px;
    }
    .vazio .chip {
      text-decoration: none;
    }
    .circulo {
      width: 72px;
      height: 72px;
      border-radius: 36px;
      background: var(--destaque-claro);
      display: flex;
      align-items: center;
      justify-content: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FavoritosPage {
  private readonly receitas = inject(ReceitasService).receitas;
  private readonly favoritos = inject(FavoritosService).ids;

  readonly lista = computed(() => this.receitas().filter((r) => this.favoritos().includes(r.id)));
}
