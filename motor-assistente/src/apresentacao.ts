/**
 * Funções de apoio às telas, usadas igualzinho pelos dois apps
 * (React Native e Angular). Nada aqui depende de framework.
 */
import type { CategoriaId, GrupoIngredientes, Receita } from './tipos';
import type { TipoIlustracao } from './ilustracoes';
import { normalizar } from './texto';

export const CATEGORIAS: { id: CategoriaId; nome: string; ilustracao: TipoIlustracao; tom: Tom }[] = [
  { id: 'paes', nome: 'Pães', ilustracao: 'pao', tom: 'dourado' },
  { id: 'sem-gluten-integrais', nome: 'Sem glúten e integrais', ilustracao: 'trigo', tom: 'salvia' },
  { id: 'paes-doces', nome: 'Pães doces', ilustracao: 'rosca', tom: 'rosado' },
  { id: 'bolos', nome: 'Bolos', ilustracao: 'bolo', tom: 'cacau' },
  { id: 'massas', nome: 'Massas', ilustracao: 'massa', tom: 'creme' },
  { id: 'doces-geleias', nome: 'Doces e geleias', ilustracao: 'pote', tom: 'rosado' },
];

export function nomeDaCategoria(id: CategoriaId): string {
  return CATEGORIAS.find((c) => c.id === id)?.nome ?? id;
}

/** Os mesmos degradês do mockup (common.css: .t-gold, .t-sage...). */
export type Tom = 'dourado' | 'marrom' | 'creme' | 'rosado' | 'salvia' | 'cacau';
export const DEGRADES: Record<Tom, [string, string]> = {
  dourado: ['#F9DCA6', '#EDAA55'],
  marrom: ['#C98A55', '#8B4E2A'],
  creme: ['#FCEFD6', '#F2D7A8'],
  rosado: ['#F3C7A1', '#D98A62'],
  salvia: ['#E3E9C9', '#B4C48C'],
  cacau: ['#B98462', '#6E432A'],
};

/** Escolhe o desenho da capa pelo nome e pela categoria da receita. */
export function ilustracaoDaReceita(receita: Receita): TipoIlustracao {
  const nome = normalizar(receita.nome);
  if (/frances|baguete/.test(nome)) return 'baguete';
  if (/branco|forma|sanduiche/.test(nome)) return 'fatia';
  if (/rosca|trança|tranca|caracol/.test(nome)) return 'rosca';
  if (receita.categoria === 'bolos') return 'bolo';
  if (receita.categoria === 'massas') return 'massa';
  if (receita.categoria === 'doces-geleias') return 'pote';
  return 'pao';
}

/** Tom do fundo da capa. Usa o id para que a mesma receita tenha sempre a mesma cor. */
export function tomDaReceita(receita: Receita): Tom {
  const tons: Tom[] = ['dourado', 'creme', 'rosado', 'dourado', 'marrom'];
  if (receita.categoria === 'bolos') return 'cacau';
  if (receita.categoria === 'sem-gluten-integrais') return 'salvia';
  let soma = 0;
  for (const letra of receita.id) soma += letra.charCodeAt(0);
  return tons[soma % tons.length];
}

/** Tamanhos citados nas listas de ingredientes, na ordem do livro (ex.: ["450 g", "600 g", "900 g"]). */
export function tamanhosDaReceita(receita: Receita): string[] {
  const tamanhos: string[] = [];
  for (const grupo of receita.gruposIngredientes) {
    if (grupo.tamanho && !tamanhos.includes(grupo.tamanho)) tamanhos.push(grupo.tamanho);
  }
  return tamanhos;
}

/** Texto curto para os cartões: "450 · 600 · 900 g". */
export function resumoDosTamanhos(receita: Receita): string | null {
  const tamanhos = tamanhosDaReceita(receita);
  if (tamanhos.length === 0) return null;
  return tamanhos.map((t) => t.replace(' g', '')).join(' · ') + ' g';
}

/**
 * Listas de ingredientes para o tamanho escolhido.
 * Grupos sem tamanho (ex.: "Cobertura") aparecem em qualquer tamanho.
 */
export function gruposDoTamanho(receita: Receita, tamanho: string | null): GrupoIngredientes[] {
  if (!tamanho) return receita.gruposIngredientes;
  return receita.gruposIngredientes.filter((g) => g.tamanho === tamanho || g.tamanho === null);
}

export interface ItemNaMaquina {
  titulo: string;
  valor: string;
  detalhe: string | null;
}

/**
 * Resume os botões da máquina para o card "Na máquina".
 * Ex.: "1 (normal) ou 11 (sanduíche)" vira valor "1 ou 11" e detalhe "normal ou sanduíche".
 * O texto original continua completo no modo de preparo.
 */
export function resumoDaMaquina(receita: Receita): ItemNaMaquina[] {
  const itens: ItemNaMaquina[] = [];
  const { opcoes, quantidadeMassa, cor } = receita.maquina;
  if (opcoes) itens.push({ titulo: 'Opções', ...separarParenteses(opcoes) });
  if (quantidadeMassa) {
    const semVerbo = quantidadeMassa.replace(/^escolher a op[cç][aã]o\s*/i, '');
    itens.push({ titulo: 'Quant. massa', ...separarParenteses(semVerbo) });
  }
  if (cor) itens.push({ titulo: 'Cor', valor: cor.split(/[ ,]/)[0], detalhe: cor });
  itens.push({ titulo: 'Por fim', valor: 'Iniciar', detalhe: 'INICIAR / PARAR' });
  return itens.slice(0, 3);
}

function separarParenteses(texto: string): { valor: string; detalhe: string | null } {
  const detalhes = [...texto.matchAll(/\(([^)]*)\)?/g)].map((m) => m[1].trim()).filter(Boolean);
  const valor = texto.replace(/\([^)]*\)?/g, '').replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim();
  return { valor: valor || texto, detalhe: detalhes.length ? detalhes.join(' ou ') : null };
}

export interface FiltrosDaLista {
  categoria?: CategoriaId | null;
  busca?: string;
  /** Tags exigidas, ex.: ["sem-gluten"]. */
  tags?: string[];
  /** "450 g", "600 g"... */
  tamanho?: string | null;
}

/** Filtra e ordena (A–Z) as receitas da tela "Receitas". */
export function filtrarReceitas(receitas: Receita[], filtros: FiltrosDaLista): Receita[] {
  const busca = normalizar(filtros.busca ?? '');
  return receitas
    .filter((r) => !filtros.categoria || r.categoria === filtros.categoria)
    .filter((r) => (filtros.tags ?? []).every((t) => r.tags.includes(t)))
    .filter((r) => !filtros.tamanho || tamanhosDaReceita(r).includes(filtros.tamanho))
    .filter((r) => {
      if (!busca) return true;
      // Busca no nome e nos ingredientes, sem ligar para acentos.
      const ingredientes = r.gruposIngredientes.flatMap((g) => g.itens).join(' ');
      return normalizar(`${r.nome} ${ingredientes}`).includes(busca);
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** Rótulos amigáveis para as tags mostradas nos cartões. */
export const NOMES_DAS_TAGS: Record<string, string> = {
  'sem-gluten': 'Sem glúten',
  'sem-acucar': 'Sem açúcar',
  integral: 'Integral',
  rapido: 'Rápido',
  doce: 'Doce',
};

/** Receita em destaque: muda uma vez por dia, mas é a mesma o dia todo. */
export function receitaDoDia(receitas: Receita[], data = new Date()): Receita | null {
  if (receitas.length === 0) return null;
  const dia = Math.floor(data.getTime() / 86_400_000);
  return receitas[dia % receitas.length];
}
