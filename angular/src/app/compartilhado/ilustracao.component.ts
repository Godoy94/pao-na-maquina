import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DEGRADES, ILUSTRACOES, type TipoIlustracao, type Tom } from '@pao-na-maquina/motor-assistente';

import { SvgSeguroPipe } from './svg-seguro.pipe';

/** Quadro com degradê e o desenho do pão/bolo/massa no meio. */
@Component({
  selector: 'app-ilustracao',
  imports: [SvgSeguroPipe],
  template: `<div
    class="quadro"
    [style.width.px]="largura() ?? tamanho()"
    [style.height.px]="tamanho()"
    [style.border-radius.px]="raio()"
    [style.background]="fundo()"
    [innerHTML]="desenho() | svgSeguro"
  ></div>`,
  styles: `
    :host {
      display: block;
      flex-shrink: 0;
    }
    .quadro {
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .quadro ::ng-deep svg {
      width: 78%;
      height: 78%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IlustracaoComponent {
  readonly tipo = input.required<TipoIlustracao>();
  readonly tom = input.required<Tom>();
  readonly tamanho = input(76);
  readonly largura = input<number | null>(null);
  readonly raio = input(16);

  readonly desenho = computed(() => ILUSTRACOES[this.tipo()]);
  readonly fundo = computed(() => {
    const [de, ate] = DEGRADES[this.tom()];
    return `linear-gradient(145deg, ${de} 0%, ${ate} 100%)`;
  });
}
