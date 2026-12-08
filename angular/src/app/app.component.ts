import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';

import { ReceitasService } from './servicos/receitas.service';

@Component({
  selector: 'app-root',
  template: `<ion-app><ion-router-outlet /></ion-app>`,
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor() {
    // Começa a carregar as receitas assim que o app abre.
    inject(ReceitasService).carregar();
  }
}
