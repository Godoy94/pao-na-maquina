import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { icone, type NomeIcone } from '@pao-na-maquina/motor-assistente';

import { SvgSeguroPipe } from './svg-seguro.pipe';

/** Ícone de linha da interface (mesmos desenhos do mockup e do app React Native). */
@Component({
  selector: 'app-icone',
  imports: [SvgSeguroPipe],
  template: `<span class="icone" [innerHTML]="svg() | svgSeguro"></span>`,
  styles: `
    :host {
      display: inline-flex;
    }
    .icone {
      display: inline-flex;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconeComponent {
  readonly nome = input.required<NomeIcone>();
  readonly cor = input('currentColor');
  readonly tamanho = input(22);
  readonly preenchido = input(false);

  // computed: recalcula o SVG só quando alguma entrada muda.
  readonly svg = computed(() => icone(this.nome(), this.cor(), this.tamanho(), this.preenchido()));
}
