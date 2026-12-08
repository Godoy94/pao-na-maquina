/**
 * Fonte das receitas do app.
 *
 * Estratégia "offline primeiro":
 *   1. as receitas EMBUTIDAS no app (receitas-embutidas.json, preparado por scripts/preparar-receitas.js)
 *      são o ponto de partida e estão sempre disponíveis, sem internet;
 *   2. o cache do aparelho e o back-end (GET /receitas) podem acrescentar ou atualizar receitas,
 *      mas NUNCA tiram as embutidas: se a API estiver fora do ar, o app continua completo.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Receita } from '@pao-na-maquina/motor-assistente';
import embutidas from './receitas-embutidas.json';

const CHAVE_CACHE = 'pao-na-maquina:receitas';
const URL_API = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export type OrigemDosDados = 'servidor' | 'cache' | 'embutido';

/** Receitas que vêm dentro do app (livro completo no APK; amostra de 4 em builds públicos). */
export function receitasEmbutidas(): Receita[] {
  return (embutidas as { receitas: Receita[] }).receitas;
}

/**
 * Junta as receitas embutidas com as de outra fonte (cache ou servidor).
 * Se o id existe nas duas, vale a da outra fonte (mais nova); as embutidas que ela não tem continuam.
 */
export function mesclar(base: Receita[], novas: Receita[]): Receita[] {
  const porId = new Map(base.map((r) => [r.id, r]));
  for (const receita of novas) porId.set(receita.id, receita);
  return [...porId.values()];
}

export async function lerDoCache(): Promise<Receita[] | null> {
  const texto = await AsyncStorage.getItem(CHAVE_CACHE);
  return texto ? (JSON.parse(texto) as Receita[]) : null;
}

/** Baixa todas as receitas (GET /receitas) e salva no cache. Dá erro se o servidor não responder. */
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
