/** Quadro com degradê e o desenho do pão/bolo/massa no meio. */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { DEGRADES, ILUSTRACOES, type TipoIlustracao, type Tom } from '@pao-na-maquina/motor-assistente';

interface Props {
  tipo: TipoIlustracao;
  tom: Tom;
  tamanho: number;
  raio?: number;
  estilo?: StyleProp<ViewStyle>;
}

export function Ilustracao({ tipo, tom, tamanho, raio = 16, estilo }: Props) {
  return (
    <LinearGradient
      colors={DEGRADES[tom]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[estilos.quadro, { width: tamanho, height: tamanho, borderRadius: raio }, estilo]}
    >
      <SvgXml xml={ILUSTRACOES[tipo]} width="78%" height="78%" />
    </LinearGradient>
  );
}

const estilos = StyleSheet.create({
  quadro: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
