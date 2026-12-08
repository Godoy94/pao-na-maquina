/**
 * Transforma a lista de linhas (em ordem de leitura) em receitas estruturadas.
 *
 * Como o livro é organizado:
 *   Título da receita            (fonte Calibri 14/15)
 *   (Ciclo ...)                  (geralmente itálico)
 *   Ingredientes para pães de 600g
 *   • ingrediente
 *   Modo de Preparo:
 *   • passo
 *
 * Uma receita pode continuar na coluna seguinte ou na página seguinte.
 */
import type { Linha } from './extrair-linhas';
import type { ConfiguracaoMaquina, GrupoIngredientes, Receita } from './tipos';

export interface Estranheza {
  receita: string;
  pagina: number;
  descricao: string;
}

const ehCiclo = (t: string) => /^\(?\s*ciclo\b/i.test(t.trim()) && /\)\s*$/.test(t.trim());

/** Títulos usam Calibri 14 ou 15. "Modo de Preparo:" às vezes também, por isso é excluído. */
const ehTituloGrande = (l: Linha) =>
  l.tamanho >= 14 && /^Calibri$/.test(l.fonte) && !/^modo de/i.test(l.texto.trim());

const ehCabecalhoIngredientes = (t: string) =>
  /^(•\s*)?ingredientes?\b/i.test(t.trim()) && t.trim().length < 60 && !/na ordem/i.test(t);
const ehCabecalhoParte = (t: string) => /^(para\s+)?(a\s+|o\s+)?(massa|recheio|cobertura)\s*:?\s*$/i.test(t.trim());
const ehModoDePreparo = (t: string) => /^modo de (preparo|reparo)\b|^preparo\s*:/i.test(t.trim());
const ehBullet = (t: string) => /^\s*[•·]/.test(t) || /^\s*\d+\.\s*\D/.test(t);

/** Limpa espaços duplicados e espaço antes de pontuação (artefato do PDF). Não muda palavras nem números. */
export function limparEspacos(t: string): string {
  return t
    .replace(/[\u0003\u00a0]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function juntarLinhasQuebradas(anterior: string, atual: string): string {
  // Palavra cortada com hífen no fim da linha: "ins-" + "tantâneo" = "instantâneo"
  if (/[A-Za-zÀ-ÿ]-$/.test(anterior) && /^[a-zà-ÿ]/.test(atual)) {
    return anterior.slice(0, -1) + atual;
  }
  return anterior + ' ' + atual;
}

interface ReceitaBruta {
  nomePartes: string[];
  ciclo: string | null;
  pagina: number;
  grupos: GrupoIngredientes[];
  passos: string[];
  observacoes: string[];
  /** Posição da linha do título no PDF, usada para cruzar com o índice. */
  ordem: number;
}

/** Junta linhas cortadas no meio de uma palavra/frase ANTES de interpretar os cabeçalhos. */
function juntarQuebrasDeLinha(linhas: Linha[]): Linha[] {
  const saida: Linha[] = [];
  for (const linha of linhas) {
    const anterior = saida[saida.length - 1];
    if (
      anterior &&
      /[A-Za-zÀ-ÿ]-$/.test(anterior.texto.trimEnd()) &&
      /^[a-zà-ÿ]/.test(linha.texto.trim()) &&
      !ehBullet(linha.texto)
    ) {
      anterior.texto = anterior.texto.trimEnd().slice(0, -1) + linha.texto.trim();
      continue;
    }
    saida.push({ ...linha });
  }
  return saida;
}

export function montarReceitas(linhasEntrada: Linha[]): { receitas: Receita[]; estranhezas: Estranheza[] } {
  const estranhezas: Estranheza[] = [];
  const brutas: ReceitaBruta[] = [];

  // Só as páginas de receitas (a partir da 4). As páginas 2 e 3 são o índice; a 49 é a contracapa.
  const conteudo = juntarQuebrasDeLinha(linhasEntrada.filter((l) => l.pagina >= 4 && l.pagina <= 48));

  // "as" evita que o TypeScript conclua que atual é sempre null (ele é trocado dentro de iniciarReceita).
  let atual = null as ReceitaBruta | null;
  let secao: 'nenhuma' | 'ingredientes' | 'preparo' | 'observacao' = 'nenhuma';
  let grupoAtual: GrupoIngredientes | null = null;
  let ultimoItem: { lista: string[]; indice: number } | null = null;
  let caixaLateral: string[] | null = null; // linhas recuadas formam uma caixa de dica

  const fecharCaixa = () => {
    if (caixaLateral && atual) {
      let texto = '';
      for (const parte of caixaLateral) texto = texto ? juntarLinhasQuebradas(texto, parte) : parte;
      if (texto.trim()) atual.observacoes.push(limparEspacos(texto));
    }
    caixaLateral = null;
  };

  const novoGrupo = (rotulo: string) => {
    const limpo = limparEspacos(rotulo).replace(/^•\s*/, '').replace(/[.:]\s*$/, '');
    const tamanhoMatch = limpo.match(/(\d+)\s*g\b/i);
    const parteMatch = limpo.match(/\b(massa|recheio|cobertura)\b/i);
    // "Ingredientes para massas de 600g" é um tamanho, não uma parte.
    const ehParte = !!parteMatch && !/para (pães|bolos|massas|geléia|panetone)/i.test(limpo);
    grupoAtual = {
      rotulo: limpo,
      tamanho: tamanhoMatch ? `${tamanhoMatch[1]} g` : null,
      parte: ehParte ? parteMatch![1][0].toUpperCase() + parteMatch![1].slice(1).toLowerCase() : null,
      itens: [],
    };
    atual!.grupos.push(grupoAtual);
  };

  const iniciarReceita = (partes: string[], ciclo: string | null, pagina: number, ordem: number) => {
    atual = { nomePartes: partes, ciclo, pagina, grupos: [], passos: [], observacoes: [], ordem };
    brutas.push(atual);
    secao = 'nenhuma';
    grupoAtual = null;
    ultimoItem = null;
  };

  for (let i = 0; i < conteudo.length; i++) {
    const linha = conteudo[i];
    const t = limparEspacos(linha.texto);
    if (!t) continue;
    if (/^\d{1,2}$/.test(t) && linha.topo < 12) continue; // número da página

    const proxima = conteudo[i + 1] ? limparEspacos(conteudo[i + 1].texto) : '';

    // ---- Caixas laterais de dica (texto recuado) ----
    if (linha.recuada) {
      caixaLateral = caixaLateral ?? [];
      caixaLateral.push(t);
      continue;
    }
    fecharCaixa();

    // ---- Título de receita ----
    // Caso normal: fonte grande. Caso especial do livro: um título em fonte comum,
    // reconhecido porque a linha seguinte é "(Ciclo ...)".
    const proximaEhCiclo = ehCiclo(proxima);
    const tituloComum =
      proximaEhCiclo &&
      !ehBullet(t) &&
      /^(p[ãa]o|tran[çc]a|bolo|massa|pudim|gel[ée]ia)\b/i.test(t) &&
      t.length < 70;
    if ((ehTituloGrande(linha) && !ehCiclo(t)) || tituloComum) {
      // Título em duas linhas: se a "receita" anterior só tem o nome (sem ciclo e sem conteúdo),
      // esta linha é a continuação do mesmo título.
      const anterior = atual as ReceitaBruta | null;
      if (
        anterior &&
        anterior.ciclo === null &&
        anterior.grupos.length === 0 &&
        anterior.passos.length === 0 &&
        anterior.observacoes.length === 0 &&
        ehTituloGrande(linha)
      ) {
        anterior.nomePartes.push(t);
        continue;
      }
      iniciarReceita([t], null, linha.pagina, i);
      if (!proximaEhCiclo) {
        estranhezas.push({ receita: t, pagina: linha.pagina, descricao: 'Título sem a linha "(Ciclo ...)" logo abaixo.' });
      }
      continue;
    }

    // ---- Linha "(Ciclo ...)" ----
    if (ehCiclo(t)) {
      const ciclo = t.replace(/^\(|\)$/g, '').trim();
      if (atual && (atual as ReceitaBruta).ciclo === null) {
        (atual as ReceitaBruta).ciclo = ciclo;
      } else {
        estranhezas.push({
          receita: atual ? nomeDe(atual) : '?',
          pagina: linha.pagina,
          descricao: `Linha de ciclo sem título antes: "${t}"`,
        });
      }
      continue;
    }

    if (!atual) continue;

    // ---- Cabeçalhos de seção ----
    if (ehCabecalhoIngredientes(t) || ehCabecalhoParte(t)) {
      novoGrupo(t);
      secao = 'ingredientes';
      ultimoItem = null;
      continue;
    }
    if (ehModoDePreparo(t)) {
      secao = 'preparo';
      ultimoItem = null;
      if (!/^modo de preparo\s*:?\s*$/i.test(t)) {
        atual.passos.push(t); // ex.: "Modo de Preparo da cobertura:"
        ultimoItem = { lista: atual.passos, indice: atual.passos.length - 1 };
      }
      continue;
    }
    if (/^dicas\s*:?\s*$/i.test(t)) {
      secao = 'observacao';
      ultimoItem = null;
      continue;
    }

    // ---- Itens com marcador ----
    if (ehBullet(t)) {
      const item = t.replace(/^\s*[•·]\s*/, '');
      if (secao === 'ingredientes') {
        if (!grupoAtual) novoGrupo('Ingredientes');
        grupoAtual!.itens.push(item);
        ultimoItem = { lista: grupoAtual!.itens, indice: grupoAtual!.itens.length - 1 };
      } else if (secao === 'observacao') {
        atual.observacoes.push(item);
        ultimoItem = { lista: atual.observacoes, indice: atual.observacoes.length - 1 };
      } else {
        secao = 'preparo';
        atual.passos.push(item);
        ultimoItem = { lista: atual.passos, indice: atual.passos.length - 1 };
      }
      continue;
    }

    // ---- Linhas sem marcador ----
    if (/^(dicas?|obs\.?|observa[çc][ãa]o)\b/i.test(t)) {
      secao = 'observacao';
      atual.observacoes.push(t);
      ultimoItem = { lista: atual.observacoes, indice: atual.observacoes.length - 1 };
      continue;
    }
    if (ultimoItem) {
      ultimoItem.lista[ultimoItem.indice] = juntarLinhasQuebradas(ultimoItem.lista[ultimoItem.indice], t);
    } else if (secao === 'preparo') {
      atual.passos.push(t);
      ultimoItem = { lista: atual.passos, indice: atual.passos.length - 1 };
    } else {
      atual.observacoes.push(t);
      ultimoItem = { lista: atual.observacoes, indice: atual.observacoes.length - 1 };
    }
  }
  fecharCaixa();

  const receitas = brutas.map((b) => finalizar(b));
  return { receitas, estranhezas };
}

function nomeDe(b: ReceitaBruta): string {
  let nome = '';
  for (const parte of b.nomePartes) nome = nome ? juntarLinhasQuebradas(nome, parte) : parte;
  return limparEspacos(nome);
}

export function slug(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extrairMaquina(passos: string[], observacoes: string[]): ConfiguracaoMaquina {
  const tudo = [...passos, ...observacoes];
  const achar = (regex: RegExp) => {
    for (const p of tudo) {
      const m = p.match(regex);
      if (m) return limparEspacos(m[1]).replace(/[.\s]+$/, '');
    }
    return null;
  };
  return {
    opcoes: achar(/bot[ãa]o\s+OP[ÇC][ÕO]ES\s*:?\s*(.+)$/i),
    quantidadeMassa: achar(/QUANTIDADE DA MASSA\s*,?\s*(?:e\s+)?(.+)$/i),
    cor: achar(/bot[ãa]o\s+COR\s+e\s+escolher\s+(?:as\s+)?op[çc][õo]es\s*:?\s*(.+)$/i),
  };
}

/** Remove grupos vazios (ex.: "Ingredientes para pães de 900g" seguido de "Massa:"). */
function ajustarGrupos(grupos: GrupoIngredientes[]): GrupoIngredientes[] {
  const saida: GrupoIngredientes[] = [];
  for (let i = 0; i < grupos.length; i++) {
    const g = grupos[i];
    if (g.itens.length === 0) {
      // Passa o tamanho/rótulo para as partes seguintes, se elas não tiverem tamanho.
      for (let j = i + 1; j < grupos.length && grupos[j].itens.length > 0 && grupos[j].parte; j++) {
        if (!grupos[j].tamanho && g.tamanho) grupos[j].tamanho = g.tamanho;
      }
      continue;
    }
    saida.push(g);
  }
  return saida;
}

function finalizar(b: ReceitaBruta): Receita {
  const nome = nomeDe(b).replace(/\.\s*$/, '');
  const passos = b.passos.map(limparEspacos);
  const observacoes = b.observacoes.map(limparEspacos);
  return {
    id: slug(nome),
    nome,
    ciclo: b.ciclo,
    categoria: 'paes',
    gruposIngredientes: ajustarGrupos(b.grupos).map((g) => ({ ...g, itens: g.itens.map(limparEspacos) })),
    passos,
    observacoes,
    maquina: extrairMaquina(passos, observacoes),
    tags: [],
    pagina: b.pagina,
  };
}
