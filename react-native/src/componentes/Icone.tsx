/** Ícone de linha da interface (mesmos desenhos do mockup). */
import { SvgXml } from 'react-native-svg';
import { icone, type NomeIcone } from '@pao-na-maquina/motor-assistente';

interface Props {
  nome: NomeIcone;
  cor: string;
  tamanho?: number;
  preenchido?: boolean;
}

export function Icone({ nome, cor, tamanho = 22, preenchido = false }: Props) {
  return <SvgXml xml={icone(nome, cor, tamanho, preenchido)} width={tamanho} height={tamanho} />;
}
