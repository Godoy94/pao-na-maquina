/**
 * Tela "Assistente": chat que responde SÓ com receitas do livro.
 * Toda a "inteligência" está no motor-assistente (sem IA externa, funciona offline).
 */
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  SUGESTOES_DO_CHAT,
  ilustracaoDaReceita,
  responder,
  tomDaReceita,
  trechosDoTexto,
  type ReceitaEncontrada,
} from '@pao-na-maquina/motor-assistente';
import { Icone } from '../../componentes/Icone';
import { Ilustracao } from '../../componentes/Ilustracao';
import { useReceitas } from '../../dados/ReceitasContexto';
import { cores, fontes, sombra } from '../../tema/cores';

interface Mensagem {
  id: number;
  autor: 'usuario' | 'assistente';
  texto: string;
  receitas?: ReceitaEncontrada[];
}

const BOAS_VINDAS: Mensagem = {
  id: 0,
  autor: 'assistente',
  texto: 'Oi! Sou o assistente do livro. Me conte o que você tem em casa e eu encontro receitas para a sua panificadora.',
};

export default function TelaAssistente() {
  const { receitas } = useReceitas();
  const [mensagens, setMensagens] = useState<Mensagem[]>([BOAS_VINDAS]);
  const [pergunta, setPergunta] = useState('');
  const rolagem = useRef<ScrollViewInstance>(null);

  function enviar(texto: string) {
    const limpo = texto.trim();
    if (!limpo) return;
    const resposta = responder(limpo, receitas);
    setMensagens((atuais) => [
      ...atuais,
      { id: atuais.length, autor: 'usuario', texto: limpo },
      { id: atuais.length + 1, autor: 'assistente', texto: resposta.texto, receitas: resposta.receitas },
    ]);
    setPergunta('');
  }

  return (
    <SafeAreaView style={estilos.tela} edges={['top']}>
      <View style={estilos.topo}>
        <View style={estilos.avatarGrande}>
          <Icone nome="spark" cor="#fff" tamanho={26} />
        </View>
        <View>
          <Text style={estilos.titulo}>Assistente de receitas</Text>
          <Text style={estilos.status}>● Responde com o livro da panificadora</Text>
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={rolagem}
          contentContainerStyle={estilos.conversa}
          onContentSizeChange={() => rolagem.current?.scrollToEnd({ animated: true })}
        >
          <View style={estilos.aviso}>
            <Icone nome="book" cor={cores.salviaEscura} tamanho={16} />
            <Text style={estilos.textoAviso}>As respostas vêm só do livro de receitas.</Text>
          </View>

          {mensagens.map((m) =>
            m.autor === 'usuario' ? (
              <View key={m.id} style={estilos.balaoUsuario}>
                <Text style={estilos.textoUsuario}>{m.texto}</Text>
              </View>
            ) : (
              <View key={m.id} style={estilos.linhaAssistente}>
                <View style={estilos.avatar}>
                  <Icone nome="spark" cor="#fff" tamanho={16} />
                </View>
                <View style={estilos.balaoAssistente}>
                  <Text style={estilos.textoAssistente}>
                    {trechosDoTexto(m.texto).map((t, i) => (
                      <Text key={i} style={t.negrito ? { fontFamily: fontes.textoPreto } : undefined}>
                        {t.texto}
                      </Text>
                    ))}
                  </Text>
                  {m.receitas?.map((e) => (
                    <Pressable key={e.receita.id} style={estilos.cartao} onPress={() => router.push(`/receita/${e.receita.id}`)}>
                      <Ilustracao tipo={ilustracaoDaReceita(e.receita)} tom={tomDaReceita(e.receita)} tamanho={52} raio={12} />
                      <View style={{ flex: 1 }}>
                        <Text style={estilos.nomeCartao}>{e.receita.nome}</Text>
                        <Text style={estilos.metaCartao}>{e.receita.ciclo ?? 'Ciclo não informado'}</Text>
                        {e.ingredientesEncontrados.length > 0 && (
                          <Text style={estilos.levaCartao}>Leva {e.ingredientesEncontrados.join(' e ')}</Text>
                        )}
                      </View>
                      <View style={estilos.seta}>
                        <Icone nome="chev" cor={cores.tinta} tamanho={16} />
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            ),
          )}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.sugestoes} style={{ flexGrow: 0 }}>
          {SUGESTOES_DO_CHAT.map((s) => (
            <Pressable key={s} style={estilos.sugestao} onPress={() => enviar(s)}>
              <Text style={estilos.textoSugestao}>{s}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={estilos.campo}>
          <Icone nome="spark" cor={cores.suave} tamanho={18} />
          <TextInput
            value={pergunta}
            onChangeText={setPergunta}
            placeholder="Pergunte sobre as receitas..."
            placeholderTextColor={cores.suave}
            style={estilos.entrada}
            onSubmitEditing={() => enviar(pergunta)}
            returnKeyType="send"
          />
          <Pressable style={estilos.enviar} onPress={() => enviar(pergunta)} accessibilityLabel="Enviar pergunta">
            <Icone nome="send" cor="#fff" tamanho={20} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 22, paddingVertical: 10 },
  avatarGrande: { width: 50, height: 50, borderRadius: 15, backgroundColor: cores.destaque, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontFamily: fontes.titulo, fontSize: 20, color: cores.tinta },
  status: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.salvia },
  conversa: { paddingHorizontal: 18, paddingBottom: 12, gap: 14 },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: cores.salviaClara, borderRadius: 12, padding: 10 },
  textoAviso: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.salviaEscura },
  balaoUsuario: { alignSelf: 'flex-end', maxWidth: '82%', backgroundColor: cores.destaque, borderRadius: 20, borderBottomRightRadius: 6, padding: 14 },
  textoUsuario: { fontFamily: fontes.textoForte, fontSize: 16, color: '#fff', lineHeight: 22 },
  linhaAssistente: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  avatar: { width: 30, height: 30, borderRadius: 9, backgroundColor: cores.destaque, alignItems: 'center', justifyContent: 'center' },
  balaoAssistente: { flex: 1, backgroundColor: cores.cartao, borderRadius: 20, borderTopLeftRadius: 6, borderWidth: 1.5, borderColor: cores.linha, padding: 14, gap: 10, ...sombra },
  textoAssistente: { fontFamily: fontes.texto, fontSize: 15.5, color: cores.tinta, lineHeight: 22 },
  cartao: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FCF4E6', borderRadius: 16, borderWidth: 1.5, borderColor: cores.linha, padding: 8 },
  nomeCartao: { fontFamily: fontes.titulo, fontSize: 16, color: cores.tinta },
  metaCartao: { fontFamily: fontes.textoForte, fontSize: 12.5, color: cores.suave },
  levaCartao: { fontFamily: fontes.textoForte, fontSize: 12.5, color: cores.salvia },
  seta: { width: 30, height: 30, borderRadius: 15, backgroundColor: cores.cartao, borderWidth: 1.5, borderColor: cores.linha, alignItems: 'center', justifyContent: 'center' },
  sugestoes: { gap: 8, paddingHorizontal: 18, paddingVertical: 8 },
  sugestao: { borderWidth: 1.5, borderColor: '#E6CFB0', backgroundColor: cores.cartao, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  textoSugestao: { fontFamily: fontes.textoForte, fontSize: 13.5, color: cores.destaqueEscuro },
  campo: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 18, marginBottom: 10, paddingLeft: 16, paddingRight: 6, height: 56, borderRadius: 18, backgroundColor: cores.cartao, borderWidth: 1.5, borderColor: cores.linha },
  entrada: { flex: 1, fontFamily: fontes.texto, fontSize: 16, color: cores.tinta },
  enviar: { width: 46, height: 44, borderRadius: 14, backgroundColor: cores.destaque, alignItems: 'center', justifyContent: 'center' },
});
