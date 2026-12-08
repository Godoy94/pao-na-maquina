/**
 * Layout raiz: carrega as fontes, liga os "provedores" de dados
 * e define a pilha de telas (abas + detalhe da receita).
 */
import { Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';
import { Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black } from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AvisoDeAtualizacao } from '../componentes/AvisoDeAtualizacao';
import { ProvedorDeFavoritos } from '../dados/FavoritosContexto';
import { ProvedorDeReceitas } from '../dados/ReceitasContexto';
import { cores } from '../tema/cores';

// Mantém a tela de abertura até as fontes carregarem (evita "piscar" a fonte padrão).
SplashScreen.preventAutoHideAsync();

export default function LayoutRaiz() {
  const [fontesProntas] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    Nunito_600SemiBold,
    Nunito_800ExtraBold,
    Nunito_900Black,
  });

  useEffect(() => {
    if (fontesProntas) SplashScreen.hideAsync();
  }, [fontesProntas]);

  if (!fontesProntas) return null;

  return (
    <ProvedorDeReceitas>
      <ProvedorDeFavoritos>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="receita/[id]" />
        </Stack>
        <AvisoDeAtualizacao />
      </ProvedorDeFavoritos>
    </ProvedorDeReceitas>
  );
}
