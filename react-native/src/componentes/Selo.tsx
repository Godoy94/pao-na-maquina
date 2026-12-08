/** "Badge" pequeno e arredondado: ciclo, tamanhos, tags. */
import { StyleSheet, Text, View } from 'react-native';
import { cores, fontes } from '../tema/cores';

type Variante = 'laranja' | 'bege' | 'salvia';

const CORES_DA_VARIANTE: Record<Variante, { fundo: string; texto: string }> = {
  laranja: { fundo: cores.destaqueClaro, texto: cores.destaqueEscuro },
  bege: { fundo: cores.bege, texto: cores.marrom },
  salvia: { fundo: cores.salviaClara, texto: cores.salviaEscura },
};

export function Selo({ texto, variante = 'laranja' }: { texto: string; variante?: Variante }) {
  const c = CORES_DA_VARIANTE[variante];
  return (
    <View style={[estilos.selo, { backgroundColor: c.fundo }]}>
      <Text style={[estilos.texto, { color: c.texto }]} numberOfLines={1}>
        {texto}
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  selo: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start' },
  texto: { fontFamily: fontes.textoForte, fontSize: 12 },
});
