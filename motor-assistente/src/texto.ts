/** Funções de texto usadas pelo motor. Sem dependências externas. */

/** Minúsculas, sem acentos e sem pontuação. "Pão, Aveia!" -> "pao aveia" */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Palavras muito comuns que não ajudam a achar receitas. */
const PALAVRAS_IGNORADAS = new Set([
  'a', 'o', 'as', 'os', 'um', 'uma', 'uns', 'umas', 'de', 'da', 'do', 'das', 'dos', 'e', 'ou',
  'em', 'no', 'na', 'nos', 'nas', 'com', 'sem', 'para', 'pra', 'por', 'que', 'qual', 'quais',
  'eu', 'me', 'meu', 'minha', 'tenho', 'tem', 'ter', 'quero', 'queria', 'gostaria', 'fazer',
  'faco', 'faz', 'receita', 'receitas', 'alguma', 'algum', 'algo', 'hoje', 'aqui', 'la',
  'posso', 'poderia', 'me', 'indica', 'indique', 'sugere', 'sugira', 'da', 'ai', 'voce',
  'oi', 'ola', 'bom', 'dia', 'tarde', 'noite', 'eh', 'e', 'ser', 'sao', 'esta', 'estou',
]);

export function palavras(texto: string): string[] {
  return normalizar(texto)
    .split(' ')
    .filter((p) => p.length > 1 && !PALAVRAS_IGNORADAS.has(p));
}

/** Tira o plural simples: "bananas" -> "banana", "paes" -> "pao", "limoes" -> "limao". */
export function singular(palavra: string): string {
  if (palavra.endsWith('oes') && palavra.length > 4) return palavra.slice(0, -3) + 'ao';
  if (palavra.endsWith('aes') && palavra.length > 4) return palavra.slice(0, -3) + 'ao';
  if (palavra.endsWith('ns') && palavra.length > 4) return palavra.slice(0, -2) + 'm';
  // Plural irregular: "pasteis" -> "pastel"
  if (palavra.endsWith('eis') && palavra.length > 4) return palavra.slice(0, -3) + 'el';
  if (palavra.endsWith('s') && !palavra.endsWith('ss') && palavra.length > 3) return palavra.slice(0, -1);
  return palavra;
}
