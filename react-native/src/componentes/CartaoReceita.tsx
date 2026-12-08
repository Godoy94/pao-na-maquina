/** Cartão de receita usado na lista e nos favoritos. */
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  NOMES_DAS_TAGS,
  ilustracaoDaReceita,
  resumoDosTamanhos,
  tomDaReceita,
  type Receita,
} from '@pao-na-maquina/motor-assistente';
import { useFavoritos } from '../dados/FavoritosContexto';
import { cores, fontes, sombra } from '../tema/cores';
import { Icone } from './Icone';
import { Ilustracao } from './Ilustracao';
import { Selo } from './Selo';

export function CartaoReceita({ receita }: { receita: Receita }) {
  const { ehFavorito, alternar } = useFavoritos();
  const favorito = ehFavorito(receita.id);
  const tamanhos = resumoDosTamanhos(receita);
  // Só mostramos tags "de dieta" no cartão, para não poluir.
  const tagsVisiveis = receita.tags.filter((t) => ['sem-gluten', 'sem-acucar', 'integral'].includes(t));

  return (
    <Pressable
      style={estilos.cartao}
      onPress={() => router.push(`/receita/${receita.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${receita.nome}`}
    >
      <Ilustracao tipo={ilustracaoDaReceita(receita)} tom={tomDaReceita(receita)} tamanho={76} />
      <View style={estilos.meio}>
        <Text style={estilos.nome} numberOfLines={2}>
          {receita.nome}
        </Text>
        <View style={estilos.selos}>
          {receita.ciclo && <Selo texto={receita.ciclo} />}
          {tamanhos && <Selo texto={tamanhos} variante="bege" />}
          {tagsVisiveis.map((t) => (
            <Selo key={t} texto={NOMES_DAS_TAGS[t]} variante="salvia" />
          ))}
        </View>
      </View>
      <Pressable
        onPress={() => alternar(receita.id)}
        style={estilos.coracao}
        accessibilityRole="button"
        accessibilityLabel={favorito ? 'Tirar dos favoritos' : 'Salvar nos favoritos'}
        hitSlop={8}
      >
        <Icone nome="heart" cor={favorito ? cores.destaque : cores.suave} tamanho={20} preenchido={favorito} />
      </Pressable>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderRadius: 20,
    backgroundColor: cores.cartao,
    borderWidth: 1.5,
    borderColor: cores.linha,
    ...sombra,
  },
  meio: { flex: 1, gap: 6 },
  nome: { fontFamily: fontes.titulo, fontSize: 18, color: cores.tinta },
  selos: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  coracao: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: cores.bege,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
