/**
 * Lê o XML gerado pelo `pdftohtml -xml` e devolve as linhas do livro
 * na ordem de leitura.
 *
 * O livro é uma "spread" (duas páginas lado a lado) dividida em 3 colunas.
 * A ordem de leitura é: página, depois coluna da esquerda para a direita,
 * e dentro da coluna de cima para baixo.
 */
import { execFileSync } from 'node:child_process';

export interface Linha {
  texto: string;
  pagina: number; // página da spread no PDF (4 = primeira página de receitas)
  coluna: number; // 0, 1 ou 2
  topo: number;
  esquerda: number;
  fonte: string; // ex.: "Calibri-Light"
  tamanho: number;
  negrito: boolean;
  italico: boolean;
  /** true quando a linha está recuada dentro da coluna (caixas de dica laterais do livro). */
  recuada: boolean;
}

// Posição (left) onde começa cada coluna no XML. Medido no livro.
const INICIO_COLUNAS = [21, 262, 503];

function decodificar(s: string): string {
  return s
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function colunaDe(esquerda: number): number {
  let coluna = 0;
  for (let i = 0; i < INICIO_COLUNAS.length; i++) {
    if (esquerda >= INICIO_COLUNAS[i] - 12) coluna = i;
  }
  return coluna;
}

export function lerXmlDoPdf(caminhoPdf: string): string {
  return execFileSync('pdftohtml', ['-xml', '-i', '-stdout', caminhoPdf], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
}

export function extrairLinhas(xml: string): Linha[] {
  const linhas: Linha[] = [];
  const paginas = xml.split(/<page number="/).slice(1);

  for (const paginaXml of paginas) {
    const numero = Number(paginaXml.split('"')[0]);

    // O pdftohtml declara as fontes uma única vez no início do XML (não por página).
    const xmlTodo = xml;
    const fontes = new Map<string, { tamanho: number; familia: string }>();
    for (const m of xmlTodo.matchAll(/<fontspec id="(\d+)" size="(\d+)" family="([^"]+)"/g)) {
      fontes.set(m[1], { tamanho: Number(m[2]), familia: m[3].replace(/^[A-Z]+\+/, '') });
    }

    const daPagina: Linha[] = [];
    const regex = /<text top="(\d+)" left="(\d+)" width="(\d+)" height="(\d+)" font="(\d+)">([\s\S]*?)<\/text>/g;
    for (const m of paginaXml.matchAll(regex)) {
      const [, topo, esquerda, , , fonteId, bruto] = m;
      const fonte = fontes.get(fonteId) ?? { tamanho: 0, familia: '' };
      daPagina.push({
        texto: decodificar(bruto),
        pagina: numero,
        coluna: colunaDe(Number(esquerda)),
        topo: Number(topo),
        esquerda: Number(esquerda),
        fonte: fonte.familia,
        tamanho: fonte.tamanho,
        negrito: /<b>/.test(bruto),
        italico: /<i>/.test(bruto) || /Italic/i.test(fonte.familia),
        recuada: false,
      });
      const ultima = daPagina[daPagina.length - 1];
      const base = INICIO_COLUNAS[ultima.coluna];
      ultima.recuada = ultima.esquerda - base >= 15 && ultima.esquerda - base < 150;
    }

    daPagina.sort((a, b) => a.coluna - b.coluna || a.topo - b.topo || a.esquerda - b.esquerda);
    linhas.push(...juntarFragmentosDaMesmaLinha(daPagina));
  }
  return linhas;
}

/**
 * Às vezes o pdftohtml quebra uma mesma linha em vários pedaços
 * (por exemplo o hífen de uma palavra cortada aparece sozinho na borda da coluna).
 * Aqui juntamos pedaços que estão na mesma altura e na mesma coluna.
 */
function juntarFragmentosDaMesmaLinha(linhas: Linha[]): Linha[] {
  const resultado: Linha[] = [];
  for (const linha of linhas) {
    const anterior = resultado[resultado.length - 1];
    if (anterior && anterior.coluna === linha.coluna && Math.abs(anterior.topo - linha.topo) <= 2) {
      const precisaEspaco = !anterior.texto.endsWith('-') && linha.texto.trim() !== '-' && !/\s$/.test(anterior.texto);
      anterior.texto = anterior.texto + (precisaEspaco ? ' ' : '') + (linha.texto.trim() === '-' ? '-' : linha.texto);
      continue;
    }
    resultado.push({ ...linha });
  }
  return resultado;
}
