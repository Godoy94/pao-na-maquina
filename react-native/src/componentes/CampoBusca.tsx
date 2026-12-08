import { StyleSheet, TextInput, View } from 'react-native';
import { cores, fontes, sombra } from '../tema/cores';
import { Icone } from './Icone';

interface Props {
  valor: string;
  aoMudar: (texto: string) => void;
  dica: string;
  aoEnviar?: () => void;
}

export function CampoBusca({ valor, aoMudar, dica, aoEnviar }: Props) {
  return (
    <View style={estilos.campo}>
      <Icone nome="search" cor={cores.suave} tamanho={20} />
      <TextInput
        value={valor}
        onChangeText={aoMudar}
        placeholder={dica}
        placeholderTextColor={cores.suave}
        style={estilos.entrada}
        returnKeyType="search"
        onSubmitEditing={aoEnviar}
        accessibilityLabel={dica}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    paddingHorizontal: 18,
    borderRadius: 18,
    backgroundColor: cores.cartao,
    borderWidth: 1.5,
    borderColor: cores.linha,
    ...sombra,
  },
  entrada: { flex: 1, fontFamily: fontes.texto, fontSize: 16, color: cores.tinta },
});
