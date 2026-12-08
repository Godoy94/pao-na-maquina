import { Component } from '@angular/core';
import { IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import type { NomeIcone } from '@pao-na-maquina/motor-assistente';

import { IconeComponent } from '../../compartilhado/icone.component';

/** Barra de abas de baixo: Início, Receitas, Assistente, Favoritos. */
@Component({
  selector: 'app-abas',
  imports: [IonTabs, IonTabBar, IonTabButton, IonLabel, IconeComponent],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        @for (aba of abas; track aba.rota) {
          <ion-tab-button [tab]="aba.rota">
            <span class="pilula"><app-icone [nome]="aba.icone" [tamanho]="22" /></span>
            <ion-label>{{ aba.nome }}</ion-label>
          </ion-tab-button>
        }
      </ion-tab-bar>
    </ion-tabs>
  `,
  styles: `
    ion-tab-bar {
      --background: rgba(255, 255, 255, 0.97);
      --border: 1px solid var(--linha);
      height: 72px;
    }
    ion-tab-button {
      --color: #9a8470;
      --color-selected: var(--destaque-escuro);
      font-weight: 800;
    }
    ion-label {
      font-size: 11.5px;
      font-weight: 800;
      margin-top: 3px;
    }
    .pilula {
      width: 44px;
      height: 30px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .tab-selected .pilula {
      background: var(--destaque-claro);
    }
  `,
})
export class AbasPage {
  readonly abas: { rota: string; nome: string; icone: NomeIcone }[] = [
    { rota: 'inicio', nome: 'Início', icone: 'home' },
    { rota: 'receitas', nome: 'Receitas', icone: 'book' },
    { rota: 'assistente', nome: 'Assistente', icone: 'spark' },
    { rota: 'favoritos', nome: 'Favoritos', icone: 'heart' },
  ];
}
