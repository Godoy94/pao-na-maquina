/**
 * Script de importação: PDF -> dados-privados/receitas.json + relatório.
 *
 * Uso (na pasta importador):
 *   npm run importar
 *   npm run importar -- --pdf ../dados-privados/livro-de-receitas.pdf
 *
 * O PDF e o JSON completo ficam em dados-privados/, que está no .gitignore
 * (o conteúdo do livro não vai para o repositório por direitos autorais).
 */
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { extrairLinhas, lerXmlDoPdf } from './extrair-linhas';
import { montarReceitas } from './montar-receitas';
import { atribuirCategorias, gerarTags, garantirIdsUnicos } from './classificar';
import { extrairIndice } from './indice';
import { gerarRelatorio } from './relatorio';
import type { ArquivoReceitas } from './tipos';

function argumento(nome: string): string | undefined {
  const i = process.argv.indexOf(nome);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const raiz = resolve(__dirname, '..', '..');
const pdf = resolve(argumento('--pdf') ?? resolve(raiz, 'dados-privados', 'livro-de-receitas.pdf'));
const saida = resolve(argumento('--saida') ?? resolve(raiz, 'dados-privados'));

if (!existsSync(pdf)) {
  console.error(`PDF não encontrado: ${pdf}`);
  console.error('Coloque o livro em dados-privados/livro-de-receitas.pdf ou passe --pdf <caminho>.');
  process.exit(1);
}

const linhas = extrairLinhas(lerXmlDoPdf(pdf));
const { receitas, estranhezas } = montarReceitas(linhas);
atribuirCategorias(receitas);
garantirIdsUnicos(receitas);
for (const r of receitas) r.tags = gerarTags(r);

// Estranhezas de títulos em duas linhas são falsos positivos quando o título foi juntado.
const estranhezasReais = estranhezas.filter(
  (e) => !receitas.some((r) => r.nome.startsWith(e.receita) && r.nome !== e.receita),
);

const arquivo: ArquivoReceitas = {
  fonte: 'Livro de receitas para Panificadoras',
  geradoEm: new Date().toISOString(),
  receitas,
};

mkdirSync(saida, { recursive: true });
writeFileSync(resolve(saida, 'receitas.json'), JSON.stringify(arquivo, null, 2), 'utf8');
writeFileSync(resolve(saida, 'relatorio-importacao.md'), gerarRelatorio(receitas, estranhezasReais, extrairIndice(linhas)), 'utf8');

console.log(`✔ ${receitas.length} receitas salvas em ${resolve(saida, 'receitas.json')}`);
console.log(`✔ Relatório em ${resolve(saida, 'relatorio-importacao.md')}`);
