/** Gera o relatório de importação: quantidades e estranhezas encontradas no livro (sem corrigir nada). */
import type { Receita } from './tipos';
import type { Estranheza } from './montar-receitas';
import { normalizar } from './classificar';
import { CATEGORIAS } from './classificar';

export function gerarRelatorio(receitas: Receita[], estranhezas: Estranheza[], indice: string[]): string {
  const linhas: string[] = [];
  linhas.push('# Relatório de importação do livro', '');
  linhas.push(`Receitas extraídas: **${receitas.length}**`, '');

  linhas.push('## Por categoria', '');
  for (const c of CATEGORIAS) {
    linhas.push(`- ${c.nome}: ${receitas.filter((r) => r.categoria === c.id).length}`);
  }
  linhas.push('');

  linhas.push('## Estranhezas encontradas no livro', '');
  linhas.push('Nada foi corrigido: os dados seguem exatamente o que está escrito no livro.', '');

  const problemas: string[] = [];

  // Receitas do corpo que não aparecem no índice (e vice-versa).
  // Comparamos sem acento, sem maiúsculas e sem pontuação: "Geléia" x "Geleia" conta como a mesma receita.
  const chave = (n: string) => normalizar(n).replace(/[^a-z0-9]+/g, ' ').trim();
  const nomesCorpo = receitas.map((r) => chave(r.nome));
  const nomesIndice = indice.map(chave);
  const contar = (lista: string[], n: string) => lista.filter((x) => x === n).length;
  for (const r of receitas) {
    const n = chave(r.nome);
    if (contar(nomesCorpo, n) > contar(nomesIndice, n) && !problemas.some((p) => p.startsWith(`"${r.nome}" (pág.`))) {
      problemas.push(`"${r.nome}" (pág. ${r.pagina}) está no livro, mas não aparece no índice.`);
    }
  }
  for (const n of new Set(nomesIndice)) {
    if (contar(nomesIndice, n) > contar(nomesCorpo, n)) {
      problemas.push(`"${n}" aparece no índice, mas não foi encontrada no corpo do livro.`);
    }
  }
  // Escrita diferente entre índice e corpo
  for (const r of receitas) {
    const noIndice = indice.find((n) => chave(n) === chave(r.nome));
    if (noIndice && noIndice !== r.nome && normalizar(noIndice) === normalizar(r.nome)) {
      problemas.push(`Grafia diferente: no corpo "${r.nome}", no índice "${noIndice}".`);
    }
  }

  // Ciclo x botão OPÇÕES
  for (const r of receitas) {
    if (!r.ciclo) problemas.push(`"${r.nome}" não tem a linha "(Ciclo ...)".`);
  }
  for (const r of receitas) {
    const ciclo = normalizar(r.ciclo ?? '');
    const opcoes = normalizar(r.maquina.opcoes ?? '');
    if (ciclo.includes('rapid') && opcoes.includes('bolo') && !opcoes.includes('rapid')) {
      problemas.push(`"${r.nome}" diz "${r.ciclo}", mas o passo manda pressionar OPÇÕES: ${r.maquina.opcoes}.`);
    }
  }

  // Tamanhos dos ingredientes x "QUANTIDADE DA MASSA"
  for (const r of receitas) {
    const tamanhos = r.gruposIngredientes.map((g) => g.tamanho).filter(Boolean) as string[];
    const qtd = r.maquina.quantidadeMassa ?? '';
    const citados = [...qtd.matchAll(/(\d+)\s*g/g)].map((m) => `${m[1]} g`);
    const diferentes = citados.filter((c) => !tamanhos.includes(c));
    if (tamanhos.length && diferentes.length) {
      problemas.push(
        `"${r.nome}": ingredientes para ${[...new Set(tamanhos)].join(', ')}, mas o botão QUANTIDADE DA MASSA cita ${[...new Set(citados)].join(', ')}.`,
      );
    }
  }

  // Tamanhos fora do padrão 450/600/900
  for (const r of receitas) {
    for (const g of r.gruposIngredientes) {
      if (g.tamanho && !['450 g', '600 g', '900 g'].includes(g.tamanho)) {
        problemas.push(`"${r.nome}" usa o tamanho "${g.tamanho}" ("${g.rotulo}").`);
      }
    }
  }

  const ciclos = new Map<string, string[]>();
  for (const r of receitas) {
    if (!r.ciclo) continue;
    const k = normalizar(r.ciclo);
    ciclos.set(k, [...(ciclos.get(k) ?? []), r.ciclo]);
  }
  for (const [, variantes] of ciclos) {
    const unicas = [...new Set(variantes)];
    if (unicas.length > 1) problemas.push(`O mesmo ciclo aparece escrito de formas diferentes: ${unicas.map((v) => `"${v}"`).join(', ')}.`);
  }

  // Nomes repetidos
  const porNome = new Map<string, Receita[]>();
  for (const r of receitas) porNome.set(normalizar(r.nome), [...(porNome.get(normalizar(r.nome)) ?? []), r]);
  for (const [, lista] of porNome) {
    if (lista.length > 1) {
      problemas.push(`"${lista[0].nome}" aparece ${lista.length} vezes (${lista.map((r) => r.ciclo ?? 'sem ciclo').join(' / ')}).`);
    }
  }

  for (const e of estranhezas) problemas.push(`${e.receita} (pág. ${e.pagina}): ${e.descricao}`);

  for (const p of [...new Set(problemas)]) linhas.push(`- ${p}`);
  linhas.push('');
  return linhas.join('\n');
}
