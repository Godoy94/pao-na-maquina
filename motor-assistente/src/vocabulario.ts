/**
 * Vocabulário de ingredientes.
 *
 * Cada ingrediente tem um nome de exibição (como falamos) e os termos que podem
 * aparecer na pergunta e nas receitas. Tudo já está normalizado (minúsculo, sem acento).
 *
 * Para acrescentar um ingrediente novo, basta adicionar uma linha aqui.
 */
export interface IngredienteConhecido {
  nome: string;
  termos: string[];
}

export const INGREDIENTES: IngredienteConhecido[] = [
  { nome: 'banana', termos: ['banana'] },
  { nome: 'aveia', termos: ['aveia'] },
  { nome: 'castanha', termos: ['castanha'] },
  { nome: 'chocolate', termos: ['chocolate'] },
  { nome: 'cenoura', termos: ['cenoura'] },
  { nome: 'laranja', termos: ['laranja'] },
  { nome: 'limão', termos: ['limao'] },
  { nome: 'maçã', termos: ['maca'] },
  { nome: 'goiaba', termos: ['goiaba'] },
  { nome: 'canela', termos: ['canela'] },
  { nome: 'café', termos: ['cafe'] },
  { nome: 'iogurte', termos: ['iogurte'] },
  { nome: 'queijo', termos: ['queijo'] },
  { nome: 'requeijão', termos: ['requeijao'] },
  { nome: 'alho', termos: ['alho'] },
  { nome: 'cebolinha', termos: ['cebolinha', 'cebola'] },
  { nome: 'azeitona', termos: ['azeitona'] },
  { nome: 'milho', termos: ['milho', 'fuba'] },
  { nome: 'batata', termos: ['batata'] },
  { nome: 'batata doce', termos: ['batata doce'] },
  { nome: 'mandioquinha', termos: ['mandioquinha', 'batata baroa'] },
  { nome: 'abóbora', termos: ['abobora'] },
  { nome: 'espinafre', termos: ['espinafre'] },
  { nome: 'beterraba', termos: ['beterraba'] },
  { nome: 'pesto', termos: ['pesto', 'manjericao'] },
  { nome: 'nozes', termos: ['noz', 'nozes'] },
  { nome: 'amendoim', termos: ['amendoim'] },
  { nome: 'coco', termos: ['coco'] },
  { nome: 'mel', termos: ['mel'] },
  { nome: 'erva-doce', termos: ['erva doce'] },
  { nome: 'leite', termos: ['leite'] },
  { nome: 'leite condensado', termos: ['leite condensado'] },
  { nome: 'ovos', termos: ['ovo'] },
  { nome: 'manteiga', termos: ['manteiga'] },
  { nome: 'arroz', termos: ['arroz'] },
  { nome: 'centeio', termos: ['centeio'] },
  { nome: 'linhaça', termos: ['linhaca'] },
  { nome: 'gergelim', termos: ['gergelim'] },
  { nome: 'girassol', termos: ['girassol'] },
  { nome: 'uva passa', termos: ['uva passa', 'passa'] },
  { nome: 'cereja', termos: ['cereja'] },
  { nome: 'calabresa', termos: ['calabresa'] },
  { nome: 'palmito', termos: ['palmito'] },
  { nome: 'tomate seco', termos: ['tomate seco', 'tomate'] },
  { nome: 'orégano', termos: ['oregano'] },
  { nome: 'morango', termos: ['morango'] },
  { nome: 'abacaxi', termos: ['abacaxi'] },
  { nome: 'aipim', termos: ['aipim', 'mandioca'] },
  { nome: 'doce de leite', termos: ['doce de leite'] },
  
  { nome: 'presunto', termos: ['presunto', 'peito de peru'] },
];
