import type { ElementRef } from '@angular/core';
import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular';
import {
  SUGESTOES_DO_CHAT,
  ilustracaoDaReceita,
  responder,
  tomDaReceita,
  trechosDoTexto,
  type ReceitaEncontrada,
  type Trecho,
} from '@pao-na-maquina/motor-assistente';

import { IconeComponent } from '../../compartilhado/icone.component';
import { IlustracaoComponent } from '../../compartilhado/ilustracao.component';
import { ReceitasService } from '../../servicos/receitas.service';

interface Mensagem {
  id: number;
  autor: 'usuario' | 'assistente';
  trechos: Trecho[];
  receitas?: ReceitaEncontrada[];
}

/**
 * Tela "Assistente": chat que responde SÓ com receitas do livro.
 * Toda a "inteligência" está no motor-assistente (sem IA externa, funciona offline).
 */
@Component({
  selector: 'app-assistente',
  imports: [IonContent, FormsModule, RouterLink, IconeComponent, IlustracaoComponent],
  templateUrl: './assistente.page.html',
  styleUrl: './assistente.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistentePage {
  private readonly servico = inject(ReceitasService);
  private readonly conteudo = viewChild(IonContent);
  private readonly campo = viewChild<ElementRef<HTMLInputElement>>('campo');

  readonly sugestoes = SUGESTOES_DO_CHAT;
  readonly pergunta = signal('');
  readonly mensagens = signal<Mensagem[]>([
    {
      id: 0,
      autor: 'assistente',
      trechos: trechosDoTexto(
        'Oi! Sou o assistente do livro. Me conte o que você tem em casa e eu encontro receitas para a sua panificadora.',
      ),
    },
  ]);

  readonly ilustracaoDaReceita = ilustracaoDaReceita;
  readonly tomDaReceita = tomDaReceita;

  enviar(texto: string): void {
    const limpo = texto.trim();
    if (!limpo) return;
    const resposta = responder(limpo, this.servico.receitas());
    const n = this.mensagens().length;
    this.mensagens.update((atuais) => [
      ...atuais,
      { id: n, autor: 'usuario', trechos: [{ texto: limpo, negrito: false }] },
      { id: n + 1, autor: 'assistente', trechos: trechosDoTexto(resposta.texto), receitas: resposta.receitas },
    ]);
    this.pergunta.set('');
    // Espera o Angular desenhar a nova mensagem e rola até o fim.
    setTimeout(() => this.conteudo()?.scrollToBottom(300));
    this.campo()?.nativeElement.blur();
  }
}
