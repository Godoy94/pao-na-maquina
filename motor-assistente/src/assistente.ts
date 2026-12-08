/**
 * Motor do assistente de receitas.
 *
 * Não usa IA externa. O fluxo é:
 *   1. normaliza a pergunta (minúsculas, sem acentos);
 *   2. descobre quais ingredientes e filtros ela cita (banana, aveia, sem glúten...);
 *   3. dá uma nota para cada receita do livro conforme o que combina;
 *   4. monta a resposta com frases prontas e devolve as receitas encontradas.
 *
 * Ele nunca inventa receitas: só devolve receitas que existem na base.
 */
import type { Receita } from './tipos';
import { normalizar, palavras, singular } from './texto';
import { INGREDIENTES } from './vocabulario';

export interface FiltrosDetectados {
  semGluten: boolean;
  semAcucar: boolean;
  integral: boolean;
  doce: boolean;
  rapido: boolean;
  tamanho: string | null; // "450 g", "600 g", "900 g"
}

export interface ReceitaEncontrada {
  receita: Receita;
  nota: number;
  /** Ingredientes da pergunta que aparecem nesta receita. */
  ingredientesEncontrados: string[];
}

export interface RespostaAssistente {
  texto: string;
  receitas: ReceitaEncontrada[];
  ingredientes: string[];
  filtros: FiltrosDetectados;
}

const LIMITE_RESULTADOS = 3;

/** Palavras de nome que sozinhas não indicam uma receita específica. */
const PALAVRAS_GENERICAS = new Set(['pao', 'receita']);

/** Procura um termo como palavra inteira dentro do texto (evita "mel" dentro de "melancia"). */
function contemTermo(textoNormalizado: string, termo: string): boolean {
  const escapado = termo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|\\s)${escapado}(s|es)?(\\s|$)`).test(textoNormalizado);
}

export function detectarIngredientes(pergunta: string): string[] {
  const q = normalizar(pergunta);
  const achados: string[] = [];
  for (const ing of INGREDIENTES) {
    if (ing.termos.some((t) => contemTermo(q, t))) achados.push(ing.nome);
  }
  // "batata doce" também contém "batata" e "doce": fica só o mais específico.
  return achados.filter((nome) => !achados.some((outro) => outro !== nome && outro.includes(nome)));
}

export function detectarFiltros(pergunta: string): FiltrosDetectados {
  const q = normalizar(pergunta);
  const tamanho = q.match(/\b(450|600|900)\s*(g|gramas)?\b/);
  return {
    semGluten: /sem gluten|zero gluten/.test(q),
    semAcucar: /sem acucar|zero acucar|diet/.test(q),
    integral: /\bintegra(l|is)\b/.test(q),
    doce: /\bdoce?s?\b/.test(q) && !/batata doce|doce de leite/.test(q),
    rapido: /\brapid[oa]s?\b/.test(q),
    tamanho: tamanho ? `${tamanho[1]} g` : null,
  };
}

/** Texto da receita onde procuramos ingredientes: nome + ingredientes. */
function textoDaReceita(r: Receita): string {
  return normalizar([r.nome, ...r.gruposIngredientes.flatMap((g) => g.itens)].join(' '));
}

/** Posição em que o ingrediente aparece na pergunta (para desempatar: o primeiro citado vale mais). */
function posicaoNaPergunta(pergunta: string, nome: string): number {
  const q = normalizar(pergunta);
  const posicoes = termosDoIngrediente(nome).map((t) => q.indexOf(t)).filter((p) => p >= 0);
  return posicoes.length ? Math.min(...posicoes) : Number.MAX_SAFE_INTEGER;
}

function termosDoIngrediente(nome: string): string[] {
  return INGREDIENTES.find((i) => i.nome === nome)?.termos ?? [normalizar(nome)];
}

function temTag(r: Receita, tag: string): boolean {
  return r.tags.includes(tag);
}

function temTamanho(r: Receita, tamanho: string): boolean {
  return r.gruposIngredientes.some((g) => g.tamanho === tamanho);
}

function pontuar(r: Receita, ingredientes: string[], filtros: FiltrosDetectados, palavrasPergunta: string[]): ReceitaEncontrada | null {
  let nota = 0;
  const encontrados: string[] = [];
  const texto = textoDaReceita(r);
  const nome = normalizar(r.nome);

  // Ingredientes citados na pergunta
  for (const ing of ingredientes) {
    const termos = termosDoIngrediente(ing);
    if (termos.some((t) => contemTermo(texto, t))) {
      encontrados.push(ing);
      // Ingrediente no nome da receita vale mais do que só na lista de ingredientes.
      nota += termos.some((t) => contemTermo(nome, t)) ? 4 : 3;
    }
  }
  // Se a pergunta citou ingredientes e a receita não tem nenhum, ela sai.
  if (ingredientes.length > 0 && encontrados.length === 0) return null;
  // Bônus quando a receita tem TODOS os ingredientes pedidos.
  if (ingredientes.length > 1 && encontrados.length === ingredientes.length) nota += 3;

  // Filtros
  const filtrosPedidos: [boolean, boolean][] = [
    [filtros.semGluten, temTag(r, 'sem-gluten')],
    [filtros.semAcucar, temTag(r, 'sem-acucar')],
    [filtros.integral, temTag(r, 'integral')],
    [filtros.doce, temTag(r, 'doce') || r.categoria === 'doces-geleias'],
    [filtros.rapido, temTag(r, 'rapido')],
    [filtros.tamanho !== null, filtros.tamanho !== null && temTamanho(r, filtros.tamanho)],
  ];
  for (const [pedido, atende] of filtrosPedidos) {
    if (!pedido) continue;
    if (!atende) return null; // filtro é obrigatório
    nota += 2;
  }

  // O nome da receita aparece na pergunta? Ex.: "pão de queijo" -> "Pão de Queijo".
  const palavrasNome = palavras(r.nome).map(singular);
  const palavrasQ = new Set(palavrasPergunta.map(singular));
  const nomeInteiroNaPergunta =
    palavrasNome.length > 0 && palavrasNome.every((p) => palavrasQ.has(p)) && palavrasNome.some((p) => !PALAVRAS_GENERICAS.has(p));
  if (nomeInteiroNaPergunta) nota += 6;

  // Palavras da pergunta que aparecem no nome (ex.: "croissant", "cuca", "pizza")
  if (ingredientes.length === 0 && !nomeInteiroNaPergunta) {
    for (const p of palavrasQ) {
      if (palavrasNome.includes(p) && !PALAVRAS_GENERICAS.has(p)) nota += 2;
    }
  }

  if (nota === 0) return null;
  return { receita: r, nota, ingredientesEncontrados: encontrados };
}

function listar(itens: string[]): string {
  if (itens.length <= 1) return itens.join('');
  return `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`;
}

function descreverFiltros(f: FiltrosDetectados): string[] {
  const partes: string[] = [];
  if (f.semGluten) partes.push('sem glúten');
  if (f.semAcucar) partes.push('sem açúcar');
  if (f.integral) partes.push('integrais');
  if (f.doce) partes.push('doces');
  if (f.rapido) partes.push('de ciclo rápido');
  if (f.tamanho) partes.push(`com tamanho ${f.tamanho}`);
  return partes;
}

function montarTexto(encontradas: ReceitaEncontrada[], ingredientes: string[], filtros: FiltrosDetectados): string {
  const filtrosTexto = descreverFiltros(filtros);
  const criterios = [...ingredientes, ...filtrosTexto];

  if (encontradas.length === 0) {
    if (criterios.length === 0) {
      return 'Não entendi bem. Tente dizer os ingredientes que você tem, por exemplo: "tenho banana e aveia", ou peça algo como "pão sem glúten".';
    }
    return `Não encontrei no livro nenhuma receita com ${listar(criterios)}. Tente perguntar com outros ingredientes.`;
  }

  const primeira = encontradas[0];
  // O nome vai entre ** para a tela mostrar em negrito (veja trechosDoTexto).
  const nome = `**${primeira.receita.nome}**`;

  if (ingredientes.length > 0) {
    const todos = primeira.ingredientesEncontrados.length === ingredientes.length;
    const achou = listar(primeira.ingredientesEncontrados);
    if (ingredientes.length > 1 && todos) {
      const quantos = ingredientes.length === 2 ? 'Com os dois' : 'Com todos eles';
      return `${quantos}, o livro tem o ${nome}, que leva ${achou}.${encontradas.length > 1 ? ' Veja também as outras opções abaixo.' : ''}`;
    }
    return `Encontrei no livro ${encontradas.length === 1 ? 'esta receita' : 'estas receitas'} com ${achou}. A primeira é ${nome}.`;
  }

  if (filtrosTexto.length > 0) {
    return `Estas são receitas ${listar(filtrosTexto)} do livro. Toque em uma para ver os ingredientes e o ciclo da máquina.`;
  }

  return `Encontrei ${encontradas.length === 1 ? 'esta receita' : 'estas receitas'} no livro.`;
}

/** Ponto de entrada do assistente. */
export function responder(pergunta: string, receitas: Receita[]): RespostaAssistente {
  const ingredientes = detectarIngredientes(pergunta);
  const filtros = detectarFiltros(pergunta);
  const palavrasPergunta = palavras(pergunta);

  // Para cada receita, posição do ingrediente "mais cedo" da pergunta que ela contém.
  const prioridade = (e: ReceitaEncontrada) =>
    Math.min(...e.ingredientesEncontrados.map((i) => posicaoNaPergunta(pergunta, i)), Number.MAX_SAFE_INTEGER);

  const encontradas = receitas
    .map((r) => pontuar(r, ingredientes, filtros, palavrasPergunta))
    .filter((r): r is ReceitaEncontrada => r !== null)
    .sort(
      (a, b) =>
        b.nota - a.nota ||
        prioridade(a) - prioridade(b) ||
        a.receita.nome.localeCompare(b.receita.nome, 'pt-BR'),
    )
    .slice(0, LIMITE_RESULTADOS);

  return {
    texto: montarTexto(encontradas, ingredientes, filtros),
    receitas: encontradas,
    ingredientes,
    filtros,
  };
}

export interface Trecho {
  texto: string;
  negrito: boolean;
}

/**
 * Quebra o texto da resposta em trechos normais e em negrito.
 * "Tem o **Pão de Leite**." vira [{texto:"Tem o "}, {texto:"Pão de Leite", negrito:true}, {texto:"."}].
 */
export function trechosDoTexto(texto: string): Trecho[] {
  return texto
    .split('**')
    .map((parte, i) => ({ texto: parte, negrito: i % 2 === 1 }))
    .filter((t) => t.texto.length > 0);
}

/** Sugestões mostradas acima do campo do chat. */
export const SUGESTOES_DO_CHAT = ['Tenho banana e aveia', 'Pão sem glúten', 'Qual fica pronto mais rápido?', 'Bolo de chocolate'];
