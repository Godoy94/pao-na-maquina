/**
 * Categorias e tags.
 *
 * O livro não tem títulos de seção separando categorias. Os limites abaixo seguem
 * a ordem do índice do livro e as categorias combinadas para o app.
 */
import type { CategoriaId, Receita } from './tipos';
import { slug } from './montar-receitas';

export const CATEGORIAS: { id: CategoriaId; nome: string }[] = [
  { id: 'paes', nome: 'Pães' },
  { id: 'sem-gluten-integrais', nome: 'Sem glúten e integrais' },
  { id: 'paes-doces', nome: 'Pães doces' },
  { id: 'bolos', nome: 'Bolos' },
  { id: 'massas', nome: 'Massas' },
  { id: 'doces-geleias', nome: 'Doces e geleias' },
];

/** Primeira receita de cada categoria, na ordem do livro. */
const INICIO_DAS_CATEGORIAS: { nome: string; categoria: CategoriaId }[] = [
  { nome: 'Pão Rápido', categoria: 'paes' },
  { nome: 'Pão com Cereais sem Açúcar', categoria: 'sem-gluten-integrais' },
  { nome: 'Pão de Páscoa', categoria: 'paes-doces' },
  { nome: 'Bolo Formigueiro', categoria: 'bolos' },
  { nome: 'O Básico das Massas', categoria: 'massas' },
  { nome: 'Pudim de Leite', categoria: 'doces-geleias' },
];

export function atribuirCategorias(receitas: Receita[]): void {
  let atual: CategoriaId = 'paes';
  for (const receita of receitas) {
    const inicio = INICIO_DAS_CATEGORIAS.find((c) => slug(c.nome) === slug(receita.nome));
    if (inicio) atual = inicio.categoria;
    receita.categoria = atual;
  }
}

/** Deixa o texto minúsculo e sem acentos, para comparar palavras. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function gerarTags(receita: Receita): string[] {
  const tags = new Set<string>();
  const nome = normalizar(receita.nome);
  const ciclo = normalizar(receita.ciclo ?? '');
  const ingredientes = normalizar(receita.gruposIngredientes.flatMap((g) => g.itens).join(' | '));

  if (nome.includes('sem gluten')) tags.add('sem-gluten');
  if (nome.includes('sem acucar') || ingredientes.includes('adocante')) tags.add('sem-acucar');
  if (nome.includes('integral') || ciclo.includes('integral')) tags.add('integral');
  if (receita.categoria === 'paes-doces' || ciclo.includes('doce')) tags.add('doce');
  if (ciclo.includes('rapid')) tags.add('rapido');

  for (const grupo of receita.gruposIngredientes) {
    if (grupo.tamanho) tags.add(`tamanho-${grupo.tamanho.replace(/\s*g$/, '')}g`);
  }
  return [...tags];
}

/** IDs únicos: duas receitas "Pão Ultra Rápido" viram "...-ultra-rapido-i" e "...-ii". */
export function garantirIdsUnicos(receitas: Receita[]): void {
  const contagem = new Map<string, number>();
  for (const r of receitas) contagem.set(r.id, (contagem.get(r.id) ?? 0) + 1);
  for (const r of receitas) {
    if ((contagem.get(r.id) ?? 0) > 1 && r.ciclo) {
      const sufixo = slug(r.ciclo.replace(/^ciclo\s*/i, ''));
      r.id = `${r.id}-${sufixo}`;
    }
  }
}
