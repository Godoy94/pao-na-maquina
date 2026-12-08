import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import {
  CATEGORIAS,
  ILUSTRACOES,
  ilustracaoDaReceita,
  receitaDoDia,
  resumoDosTamanhos,
  tomDaReceita,
} from '@pao-na-maquina/motor-assistente';

import { IconeComponent } from '../../compartilhado/icone.component';
import { IlustracaoComponent } from '../../compartilhado/ilustracao.component';
import { SvgSeguroPipe } from '../../compartilhado/svg-seguro.pipe';
import { ReceitasService } from '../../servicos/receitas.service';

/** Tela "Início": saudação, busca, chamada para o assistente, categorias e destaque do dia. */
@Component({
  selector: 'app-inicio',
  imports: [IonContent, FormsModule, RouterLink, IconeComponent, IlustracaoComponent, SvgSeguroPipe],
  templateUrl: './inicio.page.html',
  styleUrl: './inicio.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InicioPage {
  private readonly router = inject(Router);
  private readonly servico = inject(ReceitasService);

  readonly categorias = CATEGORIAS;
  readonly desenhoMaquina = ILUSTRACOES.maquina;
  readonly busca = signal('');

  readonly destaque = computed(() => receitaDoDia(this.servico.receitas()));
  readonly ilustracaoDestaque = computed(() => {
    const r = this.destaque();
    return r ? { tipo: ilustracaoDaReceita(r), tom: tomDaReceita(r), tamanhos: resumoDosTamanhos(r) } : null;
  });

  buscar(): void {
    this.router.navigate(['/abas/receitas'], { queryParams: { busca: this.busca() } });
  }
}
