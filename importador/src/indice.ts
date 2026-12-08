/** Lê o índice do livro (páginas 2 e 3 da spread) para comparar com as receitas do corpo. */
import type { Linha } from './extrair-linhas';

export function extrairIndice(linhas: Linha[]): string[] {
  // tamanho < 30: ignora a palavra "RECEITAS" escrita na vertical na lateral do índice.
  const doIndice = linhas.filter((l) => (l.pagina === 2 || l.pagina === 3) && l.tamanho < 30);
  // Ordem de leitura do índice: coluna por coluna (esquerda -> direita), de cima para baixo.
  const ordenado = [...doIndice].sort((a, b) => a.pagina - b.pagina || a.coluna - b.coluna || a.topo - b.topo);

  const itens: string[] = [];
  let acumulado = '';
  for (const linha of ordenado) {
    // Remove os pontilhados " .  .  ." e o número da página
    let t = linha.texto.replace(/(\s*\.\s*){2,}/g, ' ').replace(/\s+/g, ' ').trim();
    if (!t || /^receitas$/i.test(t)) continue;
    if (acumulado) {
      t = acumulado.endsWith('-') ? acumulado.slice(0, -1) + t : `${acumulado} ${t}`;
      acumulado = '';
    }
    if (t.endsWith('-') || !/\d+\s*$/.test(t)) {
      acumulado = t;
      continue;
    }
    itens.push(t.replace(/\s*\d+\s*$/, '').trim());
  }
  return itens.filter((t) => t && !/^\(ciclo/i.test(t));
}
