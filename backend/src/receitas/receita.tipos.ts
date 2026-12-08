/**
 * Formato de uma receita na API. É o mesmo formato do JSON gerado pelo importador
 * e o mesmo usado pelo motor do assistente.
 */
export interface GrupoIngredientes {
  rotulo: string;
  tamanho: string | null;
  parte: string | null;
  itens: string[];
}

export interface ConfiguracaoMaquina {
  opcoes: string | null;
  quantidadeMassa: string | null;
  cor: string | null;
}

export interface Receita {
  id: string;
  nome: string;
  ciclo: string | null;
  categoria: string;
  gruposIngredientes: GrupoIngredientes[];
  passos: string[];
  observacoes: string[];
  maquina: ConfiguracaoMaquina;
  tags: string[];
  pagina: number;
}
