/** Botão de filtro em formato de pílula (ativo = laranja). */
import { Pressable, StyleSheet, Text } from 'react-native';
import { cores, fontes } from '../tema/cores';

interface Props {
  texto: string;
  ativo?: boolean;
  aoTocar: () => void;
}

export function Chip({ texto, ativo = false, aoTocar }: Props) {
  return (
    <Pressable
      onPress={aoTocar}
      accessibilityRole="button"
      accessibilityState={{ selected: ativo }}
      style={[estilos.chip, ativo && estilos.ativo]}
    >
      <Text style={[estilos.texto, ativo && estilos.textoAtivo]}>{texto}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: cores.cartao,
    borderWidth: 1.5,
    borderColor: cores.linha,
  },
  ativo: { backgroundColor: cores.destaque, borderColor: cores.destaque },
  texto: { fontFamily: fontes.textoForte, fontSize: 14, color: cores.tinta },
  textoAtivo: { color: '#fff' },
});
