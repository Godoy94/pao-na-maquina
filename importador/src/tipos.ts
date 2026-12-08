/** Tipos do arquivo de receitas gerado pelo importador. */

export type CategoriaId =
  | 'paes'
  | 'sem-gluten-integrais'
  | 'paes-doces'
  | 'bolos'
  | 'massas'
  | 'doces-geleias';

/** Uma lista de ingredientes. Uma receita pode ter várias (uma por tamanho, ou massa/recheio/cobertura). */
export interface GrupoIngredientes {
  /** Cabeçalho exatamente como está no livro, ex.: "Ingredientes para pães de 600g". */
  rotulo: string;
  /** "450 g", "600 g", "900 g" ou outro peso escrito no livro (ex.: "750 g"). null quando o livro não diz. */
  tamanho: string | null;
  /** "Massa", "Recheio", "Cobertura"... quando a receita separa as listas por parte. */
  parte: string | null;
  itens: string[];
}

/** Configurações da máquina citadas no modo de preparo (texto copiado do livro). */
export interface ConfiguracaoMaquina {
  opcoes: string | null;
  quantidadeMassa: string | null;
  cor: string | null;
}

export interface Receita {
  id: string;
  nome: string;
  /** Ex.: "Ciclo Normal ou Sanduíche" (sem os parênteses). null quando o livro não informa. */
  ciclo: string | null;
  categoria: CategoriaId;
  gruposIngredientes: GrupoIngredientes[];
  /** Passos do modo de preparo, na ordem do livro (inclui os passos de botões da máquina). */
  passos: string[];
  /** Dicas, observações e caixas de texto laterais. */
  observacoes: string[];
  maquina: ConfiguracaoMaquina;
  /** Marcadores usados pelos filtros e pelo assistente, ex.: "sem-gluten", "rapido". */
  tags: string[];
  /** Página da spread do PDF onde a receita começa. */
  pagina: number;
}

export interface ArquivoReceitas {
  fonte: string;
  geradoEm: string;
  receitas: Receita[];
}
