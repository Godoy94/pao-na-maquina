/** Tela "Detalhe da receita": tamanho, checklist de ingredientes, card "Na máquina" e modo de preparo. */
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import {
  DEGRADES,
  ILUSTRACOES,
  gruposDoTamanho,
  ilustracaoDaReceita,
  nomeDaCategoria,
  resumoDaMaquina,
  tamanhosDaReceita,
  tomDaReceita,
} from '@pao-na-maquina/motor-assistente';
import { BotaoRedondo } from '../../componentes/BotaoRedondo';
import { Icone } from '../../componentes/Icone';
import { Selo } from '../../componentes/Selo';
import { useFavoritos } from '../../dados/FavoritosContexto';
import { useReceitas } from '../../dados/ReceitasContexto';
import { cores, fontes, sombra } from '../../tema/cores';

export default function TelaDetalhe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { buscarPorId, carregando } = useReceitas();
  const { ehFavorito, alternar } = useFavoritos();
  const receita = buscarPorId(id);

  const tamanhos = receita ? tamanhosDaReceita(receita) : [];
  // Tamanho que a pessoa tocou. Enquanto não tocar, usamos o do meio (600 g quando existe), como no mockup.
  const [tamanhoEscolhido, setTamanhoEscolhido] = useState<string | null>(null);
  const tamanho =
    tamanhoEscolhido && tamanhos.includes(tamanhoEscolhido)
      ? tamanhoEscolhido
      : tamanhos.includes('600 g')
        ? '600 g'
        : (tamanhos[0] ?? null);
  // Itens já separados, guardados como "indiceDoGrupo-indiceDoItem".
  const [marcados, setMarcados] = useState<Set<string>>(new Set());

  if (!receita) {
    return (
      <SafeAreaView style={estilos.tela}>
        <View style={{ padding: 22, gap: 12 }}>
          <BotaoRedondo icone="back" rotulo="Voltar" aoTocar={() => router.back()} />
          <Text style={estilos.titulo}>{carregando ? 'Carregando...' : 'Receita não encontrada'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const grupos = gruposDoTamanho(receita, tamanho);
  const totalItens = grupos.reduce((soma, g) => soma + g.itens.length, 0);
  const favorito = ehFavorito(receita.id);

  function trocarTamanho(novo: string) {
    setTamanhoEscolhido(novo);
    setMarcados(new Set()); // outra lista, recomeça o checklist
  }

  function marcar(chave: string) {
    setMarcados((atual) => {
      const novo = new Set(atual);
      if (novo.has(chave)) novo.delete(chave);
      else novo.add(chave);
      return novo;
    });
  }

  function compartilhar() {
    const ingredientes = grupos.map((g) => `${g.rotulo}\n${g.itens.map((i) => `• ${i}`).join('\n')}`).join('\n\n');
    Share.share({ message: `${receita!.nome}\n\n${ingredientes}\n\n${receita!.passos.map((p, i) => `${i + 1}. ${p}`).join('\n')}` });
  }

  return (
    <SafeAreaView style={estilos.tela} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <LinearGradient colors={DEGRADES[tomDaReceita(receita)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.capa}>
          <View style={estilos.botoesCapa}>
            <BotaoRedondo icone="back" rotulo="Voltar" aoTocar={() => (router.canGoBack() ? router.back() : router.replace('/receitas'))} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <BotaoRedondo icone="share" rotulo="Compartilhar" aoTocar={compartilhar} />
              <BotaoRedondo
                icone="heart"
                rotulo={favorito ? 'Tirar dos favoritos' : 'Salvar nos favoritos'}
                cor={cores.destaque}
                preenchido={favorito}
                aoTocar={() => alternar(receita.id)}
              />
            </View>
          </View>
          <SvgXml xml={ILUSTRACOES[ilustracaoDaReceita(receita)]} width={110} height={84} style={{ alignSelf: 'center' }} />
        </LinearGradient>

        <View style={estilos.corpo}>
          <Text style={estilos.titulo}>{receita.nome}</Text>
          <View style={estilos.selos}>
            {receita.ciclo && <Selo texto={receita.ciclo} />}
            <Selo texto={nomeDaCategoria(receita.categoria)} variante="bege" />
          </View>

          {tamanhos.length > 1 && (
            <View style={estilos.segmentado} accessibilityRole="tablist">
              {tamanhos.map((t) => (
                <Pressable
                  key={t}
                  onPress={() => trocarTamanho(t)}
                  style={[estilos.segmento, t === tamanho && estilos.segmentoAtivo]}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: t === tamanho }}
                >
                  <Text style={[estilos.textoSegmento, t === tamanho && { color: cores.destaqueEscuro }]}>{t}</Text>
                </Pressable>
              ))}
            </View>
          )}

          <View style={estilos.linhaTitulo}>
            <Text style={estilos.secao}>Ingredientes{tamanho ? ` · ${tamanho}` : ''}</Text>
            <Text style={estilos.contador}>
              {marcados.size} de {totalItens} separados
            </Text>
          </View>

          <View style={estilos.cartao}>
            {grupos.map((grupo, g) => (
              <View key={g}>
                {/* Mostra o cabeçalho quando há mais de uma lista (ex.: Massa e Cobertura). */}
                {(grupos.length > 1 || !grupo.tamanho) && <Text style={estilos.rotuloGrupo}>{grupo.parte ?? grupo.rotulo}</Text>}
                {grupo.itens.map((item, i) => {
                  const chave = `${g}-${i}`;
                  const feito = marcados.has(chave);
                  return (
                    <Pressable
                      key={chave}
                      onPress={() => marcar(chave)}
                      style={estilos.item}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: feito }}
                    >
                      <View style={[estilos.caixa, feito && estilos.caixaMarcada]}>
                        {feito && <Icone nome="check" cor="#fff" tamanho={16} />}
                      </View>
                      <Text style={[estilos.textoItem, feito && estilos.itemFeito]}>{item}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>

          <View style={estilos.maquina}>
            <View style={estilos.linhaTitulo}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Icone nome="spark" cor="#FBE7D3" tamanho={20} />
                <Text style={estilos.tituloMaquina}>Na máquina</Text>
              </View>
              <Text style={estilos.conforme}>conforme o livro</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {resumoDaMaquina(receita).map((item) => (
                <View key={item.titulo} style={estilos.botaoMaquina}>
                  <Text style={estilos.tituloBotao}>{item.titulo.toUpperCase()}</Text>
                  <Text style={estilos.valorBotao}>{item.valor}</Text>
                  {item.detalhe && (
                    <Text style={estilos.detalheBotao} numberOfLines={3}>
                      {item.detalhe}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          </View>

          <View style={estilos.linhaTitulo}>
            <Text style={estilos.secao}>Modo de preparo</Text>
            <Text style={estilos.contador}>{receita.passos.length} passos</Text>
          </View>
          {receita.passos.map((passo, i) => (
            <View key={i} style={estilos.passo}>
              <View style={estilos.numero}>
                <Text style={estilos.textoNumero}>{i + 1}</Text>
              </View>
              <Text style={estilos.textoPasso}>{passo}</Text>
            </View>
          ))}

          {receita.observacoes.length > 0 && (
            <View style={estilos.dicas}>
              <Text style={estilos.tituloDicas}>Dicas do livro</Text>
              {receita.observacoes.map((o, i) => (
                <Text key={i} style={estilos.textoDica}>
                  {o}
                </Text>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  capa: { marginHorizontal: 16, borderRadius: 28, padding: 12, paddingBottom: 18, height: 160 },
  botoesCapa: { flexDirection: 'row', justifyContent: 'space-between', position: 'absolute', top: 12, left: 12, right: 12, zIndex: 1 },
  corpo: { paddingHorizontal: 22, paddingTop: 14, gap: 12 },
  titulo: { fontFamily: fontes.titulo, fontSize: 26, color: cores.tinta },
  selos: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  segmentado: { flexDirection: 'row', backgroundColor: cores.fundo2, borderRadius: 16, padding: 5 },
  segmento: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  segmentoAtivo: { backgroundColor: cores.cartao, ...sombra },
  textoSegmento: { fontFamily: fontes.textoPreto, fontSize: 15, color: cores.marrom },
  linhaTitulo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  secao: { fontFamily: fontes.titulo, fontSize: 20, color: cores.tinta },
  contador: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.suave },
  cartao: { backgroundColor: cores.cartao, borderRadius: 18, borderWidth: 1.5, borderColor: cores.linha, paddingHorizontal: 14, paddingVertical: 6 },
  rotuloGrupo: { fontFamily: fontes.textoPreto, fontSize: 13, color: cores.destaqueEscuro, marginTop: 10 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: cores.linha, borderStyle: 'dashed' },
  caixa: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#D9C4A5', alignItems: 'center', justifyContent: 'center' },
  caixaMarcada: { backgroundColor: cores.salvia, borderColor: cores.salvia },
  textoItem: { flex: 1, fontFamily: fontes.texto, fontSize: 15, color: cores.tinta },
  itemFeito: { textDecorationLine: 'line-through', color: '#B5A08A' },
  maquina: { backgroundColor: cores.marromEscuro, borderRadius: 22, padding: 14, gap: 12 },
  tituloMaquina: { fontFamily: fontes.textoPreto, fontSize: 16, color: '#fff' },
  conforme: { fontFamily: fontes.textoForte, fontSize: 12, color: '#E8CBAE' },
  botaoMaquina: { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 14, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  tituloBotao: { fontFamily: fontes.textoPreto, fontSize: 11, color: '#E8CBAE', letterSpacing: 0.5 },
  valorBotao: { fontFamily: fontes.textoPreto, fontSize: 17, color: '#FFD9A0', marginTop: 2 },
  detalheBotao: { fontFamily: fontes.texto, fontSize: 12, color: '#F3E2CF', marginTop: 2 },
  passo: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  numero: { width: 26, height: 26, borderRadius: 13, backgroundColor: cores.destaqueClaro, alignItems: 'center', justifyContent: 'center' },
  textoNumero: { fontFamily: fontes.textoPreto, fontSize: 13, color: cores.destaqueEscuro },
  textoPasso: { flex: 1, fontFamily: fontes.texto, fontSize: 15, color: cores.tinta, lineHeight: 21 },
  dicas: { backgroundColor: cores.salviaClara, borderRadius: 16, padding: 14, gap: 6 },
  tituloDicas: { fontFamily: fontes.textoPreto, fontSize: 14, color: cores.salviaEscura },
  textoDica: { fontFamily: fontes.texto, fontSize: 14, color: cores.salviaEscura, lineHeight: 20 },
});
