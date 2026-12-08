/**
 * Prepara as receitas que ficam EMBUTIDAS dentro do app (funciona 100% offline).
 *
 * Copia para src/dados/receitas-embutidas.json:
 *   1. ../dados-privados/receitas.json  (livro completo, só existe na máquina de quem importou o PDF);
 *   2. senão, ../dados-exemplo/receitas-exemplo.json (amostra pública de 4 receitas).
 *
 * O arquivo gerado está no .gitignore: as receitas completas nunca vão para o GitHub.
 * Este script roda sozinho antes de start, test, lint, typecheck e do build do APK.
 */
const { copyFileSync, existsSync, readFileSync } = require('node:fs');
const { resolve } = require('node:path');

const raiz = resolve(__dirname, '..', '..');
const completo = resolve(raiz, 'dados-privados', 'receitas.json');
const amostra = resolve(raiz, 'dados-exemplo', 'receitas-exemplo.json');
const destino = resolve(__dirname, '..', 'src', 'dados', 'receitas-embutidas.json');

const origem = existsSync(completo) ? completo : amostra;
copyFileSync(origem, destino);

const total = JSON.parse(readFileSync(destino, 'utf8')).receitas.length;
const tipo = origem === completo ? 'livro completo' : 'amostra pública';
console.log(`✔ ${total} receitas embutidas no app (${tipo}).`);
