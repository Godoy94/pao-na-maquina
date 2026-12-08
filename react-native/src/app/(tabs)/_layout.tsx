/** Barra de abas de baixo: Início, Receitas, Assistente, Favoritos. */
import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import type { NomeIcone } from '@pao-na-maquina/motor-assistente';
import { Icone } from '../../componentes/Icone';
import { cores, fontes } from '../../tema/cores';

/** Ícone da aba. A aba ativa ganha uma "pílula" laranja clara atrás, como no mockup. */
function IconeDaAba({ nome, focused }: { nome: NomeIcone; focused: boolean }) {
  return (
    <View style={[estilos.pilula, focused && estilos.pilulaAtiva]}>
      <Icone nome={nome} cor={focused ? cores.destaqueEscuro : cores.abaInativa} tamanho={22} />
    </View>
  );
}

export default function LayoutDasAbas() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.destaqueEscuro,
        tabBarInactiveTintColor: cores.abaInativa,
        tabBarLabelStyle: { fontFamily: fontes.textoForte, fontSize: 11.5 },
        tabBarStyle: { backgroundColor: 'rgba(255,255,255,0.97)', borderTopColor: cores.linha, height: 86, paddingTop: 8 },
        sceneStyle: { backgroundColor: cores.fundo },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: ({ focused }) => <IconeDaAba nome="home" focused={focused} /> }} />
      <Tabs.Screen name="receitas" options={{ title: 'Receitas', tabBarIcon: ({ focused }) => <IconeDaAba nome="book" focused={focused} /> }} />
      <Tabs.Screen name="assistente" options={{ title: 'Assistente', tabBarIcon: ({ focused }) => <IconeDaAba nome="spark" focused={focused} /> }} />
      <Tabs.Screen name="favoritos" options={{ title: 'Favoritos', tabBarIcon: ({ focused }) => <IconeDaAba nome="heart" focused={focused} /> }} />
    </Tabs>
  );
}

const estilos = StyleSheet.create({
  pilula: { width: 44, height: 30, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  pilulaAtiva: { backgroundColor: cores.destaqueClaro },
});
