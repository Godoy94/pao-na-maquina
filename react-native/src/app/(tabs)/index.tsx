/** Tela "Início": saudação, busca, chamada para o assistente, categorias e destaque do dia. */
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import {
  CATEGORIAS,
  ILUSTRACOES,
  ilustracaoDaReceita,
  receitaDoDia,
  resumoDosTamanhos,
  tomDaReceita,
} from '@pao-na-maquina/motor-assistente';
import { CampoBusca } from '../../componentes/CampoBusca';
import { Icone } from '../../componentes/Icone';
import { Ilustracao } from '../../componentes/Ilustracao';
import { Selo } from '../../componentes/Selo';
import { useReceitas } from '../../dados/ReceitasContexto';
import { cores, fontes, sombra } from '../../tema/cores';

export default function TelaInicio() {
  const { receitas } = useReceitas();
  const [busca, setBusca] = useState('');
  const destaque = receitaDoDia(receitas);

  return (
    <SafeAreaView style={estilos.tela} edges={['top']}>
      <ScrollView contentContainerStyle={estilos.conteudo} showsVerticalScrollIndicator={false}>
        <View style={estilos.marca}>
          <Ilustracao tipo="pao" tom="dourado" tamanho={38} raio={11} />
          <Text style={estilos.nomeMarca}>Pão na Máquina</Text>
        </View>

        <Text style={estilos.ola}>Olá! 👋</Text>
        <Text style={estilos.pergunta}>O que vamos assar hoje?</Text>

        <CampoBusca
          valor={busca}
          aoMudar={setBusca}
          dica="Buscar receita ou ingrediente..."
          aoEnviar={() => router.push({ pathname: '/receitas', params: { busca } })}
        />

        <LinearGradient
          colors={['#8B4E2A', '#6B3A1E', '#C25A1C']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={estilos.heroi}
        >
          <View style={{ flex: 1 }}>
            <View style={estilos.etiquetaHeroi}>
              <Icone nome="spark" cor="#FBE7D3" tamanho={14} />
              <Text style={estilos.textoEtiqueta}>ASSISTENTE DE RECEITAS</Text>
            </View>
            <Text style={estilos.tituloHeroi}>Tem alguma coisa na geladeira?</Text>
            <Text style={estilos.textoHeroi}>Pergunte no chat e receba receitas do livro para a sua panificadora.</Text>
            <Pressable style={estilos.botaoHeroi} onPress={() => router.push('/assistente')} accessibilityRole="button">
              <Text style={estilos.textoBotaoHeroi} numberOfLines={1}>Conversar com o assistente</Text>
              <Icone nome="chev" cor={cores.destaqueEscuro} tamanho={18} />
            </Pressable>
          </View>
          <View style={estilos.maquina}>
            <SvgXml xml={ILUSTRACOES.maquina} width={60} height={50} />
          </View>
        </LinearGradient>

        <View style={estilos.linhaTitulo}>
          <Text style={estilos.secao}>Categorias</Text>
          <Pressable onPress={() => router.push('/receitas')}>
            <Text style={estilos.verTodas}>Ver todas</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.categorias}>
          {CATEGORIAS.map((c) => (
            <Pressable
              key={c.id}
              style={estilos.categoria}
              onPress={() => router.push({ pathname: '/receitas', params: { categoria: c.id } })}
              accessibilityRole="button"
            >
              <Ilustracao tipo={c.ilustracao} tom={c.tom} tamanho={96} raio={14} estilo={{ width: 96, height: 60 }} />
              <Text style={estilos.nomeCategoria} numberOfLines={2}>
                {c.nome}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {destaque && (
          <>
            <Text style={[estilos.secao, { marginTop: 18 }]}>Destaque do dia</Text>
            <Pressable style={estilos.destaque} onPress={() => router.push(`/receita/${destaque.id}`)}>
              <Ilustracao tipo={ilustracaoDaReceita(destaque)} tom={tomDaReceita(destaque)} tamanho={84} />
              <View style={{ flex: 1, gap: 6 }}>
                <View style={estilos.seloDestaque}>
                  <Icone nome="star" cor="#fff" tamanho={12} preenchido />
                  <Text style={estilos.textoSeloDestaque}>DESTAQUE</Text>
                </View>
                <Text style={estilos.nomeDestaque}>{destaque.nome}</Text>
                {destaque.ciclo && <Selo texto={destaque.ciclo} />}
                {resumoDosTamanhos(destaque) && <Selo texto={resumoDosTamanhos(destaque)!} variante="bege" />}
              </View>
            </Pressable>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 22, paddingBottom: 32, gap: 4 },
  marca: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  nomeMarca: { fontFamily: fontes.textoPreto, fontSize: 16, color: cores.tinta },
  ola: { fontFamily: fontes.titulo, fontSize: 27, color: cores.tinta },
  pergunta: { fontFamily: fontes.titulo, fontSize: 27, color: cores.destaque, marginBottom: 14 },
  heroi: { flexDirection: 'row', borderRadius: 24, padding: 18, marginTop: 16, gap: 10, ...sombra },
  etiquetaHeroi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  textoEtiqueta: { fontFamily: fontes.textoPreto, fontSize: 11, color: '#FBE7D3', letterSpacing: 0.6 },
  tituloHeroi: { fontFamily: fontes.titulo, fontSize: 22, color: '#fff', marginTop: 10 },
  textoHeroi: { fontFamily: fontes.texto, fontSize: 13.5, color: '#F7E3CF', marginTop: 4 },
  botaoHeroi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#FFF8EC',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 14,
    marginTop: 14,
  },
  textoBotaoHeroi: { fontFamily: fontes.textoPreto, fontSize: 13, color: cores.destaqueEscuro },
  maquina: {
    width: 76,
    height: 76,
    borderRadius: 18,
    backgroundColor: '#FFF3E0',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    transform: [{ rotate: '-6deg' }],
  },
  linhaTitulo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 8 },
  secao: { fontFamily: fontes.titulo, fontSize: 21, color: cores.tinta, marginBottom: 8 },
  verTodas: { fontFamily: fontes.textoPreto, fontSize: 14, color: cores.destaque },
  categorias: { gap: 10, paddingRight: 22 },
  categoria: {
    width: 116,
    padding: 8,
    borderRadius: 20,
    backgroundColor: cores.cartao,
    borderWidth: 1.5,
    borderColor: cores.linha,
    alignItems: 'center',
    gap: 8,
  },
  nomeCategoria: { fontFamily: fontes.textoForte, fontSize: 13.5, color: cores.tinta, textAlign: 'center', minHeight: 36 },
  destaque: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    padding: 14,
    borderRadius: 22,
    backgroundColor: cores.cartao,
    borderWidth: 1.5,
    borderColor: cores.linha,
    ...sombra,
  },
  seloDestaque: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: cores.destaque,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
  },
  textoSeloDestaque: { fontFamily: fontes.textoPreto, fontSize: 11.5, color: '#fff' },
  nomeDestaque: { fontFamily: fontes.titulo, fontSize: 19, color: cores.tinta },
});
