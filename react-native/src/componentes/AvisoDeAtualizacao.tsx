/**
 * Aviso pequeno e discreto sobre atualizações pelo ar (EAS Update):
 *  - "Nova versão baixada": já foi baixada, vale na próxima abertura (ou tocando em "Aplicar agora");
 *  - "Nova versão aplicada": mostrado uma vez depois que o app abre já com a atualização.
 * Em desenvolvimento (Expo Go) e nas builds sem updates, o hook não retorna nada e o aviso não aparece.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Updates from 'expo-updates';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cores, fontes, sombra } from '../tema/cores';

const CHAVE_ULTIMA = 'pao-na-maquina:ultima-atualizacao-vista';

export function AvisoDeAtualizacao() {
  const { isUpdatePending, currentlyRunning } = Updates.useUpdates();
  const [aplicada, setAplicada] = useState(false);
  const [fechado, setFechado] = useState(false);

  // Se estamos rodando uma atualização (não a versão embutida no APK) que ainda não foi anunciada, avisa uma vez.
  useEffect(() => {
    if (currentlyRunning.isEmbeddedLaunch || !currentlyRunning.updateId) return;
    const id = currentlyRunning.updateId;
    AsyncStorage.getItem(CHAVE_ULTIMA).then((visto) => {
      if (visto !== id) {
        setAplicada(true);
        AsyncStorage.setItem(CHAVE_ULTIMA, id);
        setTimeout(() => setAplicada(false), 6000);
      }
    });
  }, [currentlyRunning.isEmbeddedLaunch, currentlyRunning.updateId]);

  if (fechado || (!aplicada && !isUpdatePending)) return null;

  return (
    <SafeAreaView style={estilos.area} edges={['top']} pointerEvents="box-none">
      <View style={estilos.faixa}>
        <Text style={estilos.texto}>
          {isUpdatePending ? 'Nova versão baixada.' : 'Nova versão aplicada ✔'}
        </Text>
        {isUpdatePending && (
          <Pressable onPress={() => Updates.reloadAsync()} accessibilityRole="button">
            <Text style={estilos.acao}>Aplicar agora</Text>
          </Pressable>
        )}
        <Pressable onPress={() => setFechado(true)} accessibilityLabel="Fechar aviso" hitSlop={8}>
          <Text style={estilos.fechar}>✕</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  area: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, paddingHorizontal: 16 },
  faixa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: cores.salviaClara,
    ...sombra,
  },
  texto: { flex: 1, fontFamily: fontes.textoForte, fontSize: 13.5, color: cores.salviaEscura },
  acao: { fontFamily: fontes.textoPreto, fontSize: 13.5, color: cores.destaqueEscuro },
  fechar: { fontFamily: fontes.textoForte, fontSize: 14, color: cores.salviaEscura },
});
