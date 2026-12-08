/** Botão quadrado arredondado branco (voltar, filtros, favoritar...). */
import { Pressable, StyleSheet } from 'react-native';
import type { NomeIcone } from '@pao-na-maquina/motor-assistente';
import { cores, sombra } from '../tema/cores';
import { Icone } from './Icone';

interface Props {
  icone: NomeIcone;
  aoTocar: () => void;
  rotulo: string;
  cor?: string;
  preenchido?: boolean;
}

export function BotaoRedondo({ icone, aoTocar, rotulo, cor = cores.tinta, preenchido }: Props) {
  return (
    <Pressable onPress={aoTocar} accessibilityRole="button" accessibilityLabel={rotulo} style={estilos.botao}>
      <Icone nome={icone} cor={cor} tamanho={22} preenchido={preenchido} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  botao: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: cores.cartao,
    borderWidth: 1.5,
    borderColor: cores.linha,
    alignItems: 'center',
    justifyContent: 'center',
    ...sombra,
  },
});
