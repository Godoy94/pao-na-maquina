/** Tela "Receitas": busca, filtros por categoria/dieta/tamanho e a lista. */
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIAS, filtrarReceitas, nomeDaCategoria, type CategoriaId } from '@pao-na-maquina/motor-assistente';
import { BotaoRedondo } from '../../componentes/BotaoRedondo';
import { CampoBusca } from '../../componentes/CampoBusca';
import { CartaoReceita } from '../../componentes/CartaoReceita';
import { Chip } from '../../componentes/Chip';
import { useReceitas } from '../../dados/ReceitasContexto';
import { cores, fontes } from '../../tema/cores';

const FILTROS_DE_DIETA = [
  { tag: 'sem-acucar', nome: 'Sem açúcar' },
  { tag: 'sem-gluten', nome: 'Sem glúten' },
  { tag: 'integral', nome: 'Integral' },
  { tag: 'rapido', nome: 'Rápido' },
];
const TAMANHOS = ['450 g', '600 g', '900 g'];

export default function TelaReceitas() {
  const { receitas, carregando } = useReceitas();
  // A tela Início pode abrir esta com ?categoria=paes ou ?busca=banana
  const parametros = useLocalSearchParams<{ categoria?: string; busca?: string }>();

  const [categoria, setCategoria] = useState<CategoriaId | null>(null);
  const [busca, setBusca] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const [tamanho, setTamanho] = useState<string | null>(null);
  const [mostrarCategorias, setMostrarCategorias] = useState(false);

  // Quando os parâmetros da rota mudam, copiamos para os filtros.
  // (Ajustar o estado durante o render é o jeito recomendado pelo React para isso, sem useEffect.)
  const [parametrosVistos, setParametrosVistos] = useState<typeof parametros>({});
  if (parametros.categoria !== parametrosVistos.categoria || parametros.busca !== parametrosVistos.busca) {
    setParametrosVistos(parametros);
    if (parametros.categoria !== undefined) setCategoria((parametros.categoria as CategoriaId) || null);
    if (parametros.busca !== undefined) setBusca(parametros.busca);
  }

  // useMemo: só refaz o filtro quando algum valor muda.
  const lista = useMemo(
    () => filtrarReceitas(receitas, { categoria, busca, tags: tag ? [tag] : [], tamanho }),
    [receitas, categoria, busca, tag, tamanho],
  );

  const titulo = categoria ? nomeDaCategoria(categoria) : 'Receitas';

  return (
    <SafeAreaView style={estilos.tela} edges={['top']}>
      <FlatList
        data={lista}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => <CartaoReceita receita={item} />}
        contentContainerStyle={estilos.conteudo}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 12 }}>
            <View style={estilos.topo}>
              {categoria ? (
                <BotaoRedondo icone="back" rotulo="Todas as categorias" aoTocar={() => setCategoria(null)} />
              ) : null}
              <View style={{ flex: 1 }}>
                <Text style={estilos.titulo}>{titulo}</Text>
                <Text style={estilos.subtitulo}>Receitas do livro da panificadora</Text>
              </View>
              <BotaoRedondo
                icone="sliders"
                rotulo="Escolher categoria"
                aoTocar={() => setMostrarCategorias((v) => !v)}
              />
            </View>

            <CampoBusca valor={busca} aoMudar={setBusca} dica={`Buscar em ${titulo}...`} />

            {mostrarCategorias && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
                {CATEGORIAS.map((c) => (
                  <Chip
                    key={c.id}
                    texto={c.nome}
                    ativo={categoria === c.id}
                    aoTocar={() => setCategoria(categoria === c.id ? null : c.id)}
                  />
                ))}
              </ScrollView>
            )}

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips}>
              <Chip texto="Todos" ativo={!tag} aoTocar={() => setTag(null)} />
              {FILTROS_DE_DIETA.map((f) => (
                <Chip key={f.tag} texto={f.nome} ativo={tag === f.tag} aoTocar={() => setTag(tag === f.tag ? null : f.tag)} />
              ))}
            </ScrollView>

            <View style={estilos.chips}>
              <Text style={estilos.rotulo}>Tamanho:</Text>
              {TAMANHOS.map((t) => (
                <Chip key={t} texto={t} ativo={tamanho === t} aoTocar={() => setTamanho(tamanho === t ? null : t)} />
              ))}
            </View>

            <Text style={estilos.contagem}>
              Mostrando <Text style={{ fontFamily: fontes.textoPreto }}>{lista.length}</Text>{' '}
              {lista.length === 1 ? 'receita' : 'receitas'} · A–Z
            </Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={estilos.vazio}>
            {carregando ? 'Carregando receitas...' : 'Nenhuma receita com esses filtros. Que tal perguntar ao assistente?'}
          </Text>
        }
        ListFooterComponent={
          !carregando && lista.length === 0 ? (
            <View style={{ alignItems: 'center', marginTop: 12 }}>
              <Chip texto="Abrir o assistente" aoTocar={() => router.push('/assistente')} />
            </View>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 22, paddingBottom: 32 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  titulo: { fontFamily: fontes.titulo, fontSize: 28, color: cores.tinta },
  subtitulo: { fontFamily: fontes.texto, fontSize: 14, color: cores.suave },
  chips: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rotulo: { fontFamily: fontes.textoForte, fontSize: 14, color: cores.marrom },
  contagem: { fontFamily: fontes.textoForte, fontSize: 14, color: cores.tinta },
  vazio: { fontFamily: fontes.texto, fontSize: 15, color: cores.suave, textAlign: 'center', marginTop: 24 },
});
