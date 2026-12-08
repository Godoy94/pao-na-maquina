/** Tela "Favoritos": receitas salvas neste aparelho. */
import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CartaoReceita } from '../../componentes/CartaoReceita';
import { Chip } from '../../componentes/Chip';
import { Icone } from '../../componentes/Icone';
import { useFavoritos } from '../../dados/FavoritosContexto';
import { useReceitas } from '../../dados/ReceitasContexto';
import { cores, fontes } from '../../tema/cores';

export default function TelaFavoritos() {
  const { receitas } = useReceitas();
  const { favoritos } = useFavoritos();
  const lista = receitas.filter((r) => favoritos.includes(r.id));

  return (
    <SafeAreaView style={estilos.tela} edges={['top']}>
      <FlatList
        data={lista}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => <CartaoReceita receita={item} />}
        contentContainerStyle={estilos.conteudo}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListHeaderComponent={
          <View style={{ marginBottom: 16 }}>
            <Text style={estilos.titulo}>Favoritos</Text>
            <Text style={estilos.subtitulo}>Ficam salvos só neste aparelho</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={estilos.vazio}>
            <View style={estilos.circulo}>
              <Icone nome="heart" cor={cores.destaque} tamanho={30} />
            </View>
            <Text style={estilos.textoVazio}>Você ainda não salvou nenhuma receita.</Text>
            <Text style={estilos.dica}>Toque no coração de uma receita para guardá-la aqui.</Text>
            <Chip texto="Ver receitas" ativo aoTocar={() => router.push('/receitas')} />
          </View>
        }
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 22, paddingBottom: 32 },
  titulo: { fontFamily: fontes.titulo, fontSize: 28, color: cores.tinta },
  subtitulo: { fontFamily: fontes.texto, fontSize: 14, color: cores.suave },
  vazio: { alignItems: 'center', gap: 10, marginTop: 40 },
  circulo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: cores.destaqueClaro,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoVazio: { fontFamily: fontes.titulo, fontSize: 18, color: cores.tinta, textAlign: 'center' },
  dica: { fontFamily: fontes.texto, fontSize: 14, color: cores.suave, textAlign: 'center', marginBottom: 6 },
});
