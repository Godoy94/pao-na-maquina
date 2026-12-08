/**
 * Busca as receitas no back-end e guarda uma cópia no aparelho.
 *
 * Estratégia "offline primeiro":
 *   1. tenta o cache do aparelho (AsyncStorage) — abre na hora, mesmo sem internet;
 *   2. tenta baixar do back-end para atualizar o cache;
 *   3. se nunca conseguiu baixar, usa as receitas de exemplo que vêm junto com o app.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Receita } from '@pao-na-maquina/motor-assistente';
import exemplo from '../../../dados-exemplo/receitas-exemplo.json';

const CHAVE_CACHE = 'pao-na-maquina:receitas';
const URL_API = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export type OrigemDosDados = 'servidor' | 'cache' | 'exemplo';

export async function lerDoCache(): Promise<Receita[] | null> {
  const texto = await AsyncStorage.getItem(CHAVE_CACHE);
  return texto ? (JSON.parse(texto) as Receita[]) : null;
}

/** Baixa todas as receitas (GET /receitas) e salva no cache. */
export async function baixarDoServidor(tempoLimiteMs = 8000): Promise<Receita[]> {
  const controle = new AbortController();
  const relogio = setTimeout(() => controle.abort(), tempoLimiteMs);
  try {
    const resposta = await fetch(`${URL_API}/receitas`, { signal: controle.signal });
    if (!resposta.ok) throw new Error(`Servidor respondeu ${resposta.status}`);
    const receitas = (await resposta.json()) as Receita[];
    await AsyncStorage.setItem(CHAVE_CACHE, JSON.stringify(receitas));
    return receitas;
  } finally {
    clearTimeout(relogio);
  }
}

export function receitasDeExemplo(): Receita[] {
  return exemplo.receitas as Receita[];
}
