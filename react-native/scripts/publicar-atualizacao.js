/**
 * Publica uma atualização pelo ar (EAS Update) no canal "production".
 *
 * Uso (dentro de react-native/):
 *   npm run atualizar -- "Mensagem da atualização"
 *
 * IMPORTANTE: as receitas ficam embutidas no pacote da atualização. Por isso este script
 * se recusa a publicar se o livro completo (dados-privados/receitas.json) não estiver nesta
 * máquina — senão a atualização trocaria as 100 receitas do app pelas 4 da amostra.
 */
const { existsSync } = require('node:fs');
const { resolve } = require('node:path');
const { spawnSync } = require('node:child_process');

const completo = resolve(__dirname, '..', '..', 'dados-privados', 'receitas.json');
const permitirAmostra = process.argv.includes('--permitir-amostra');

if (!existsSync(completo) && !permitirAmostra) {
  console.error('✖ dados-privados/receitas.json não encontrado nesta máquina.');
  console.error('  Publicar assim mandaria só as 4 receitas de exemplo para os celulares.');
  console.error('  (Se é isso mesmo que você quer, rode de novo com --permitir-amostra.)');
  process.exit(1);
}

const mensagem = process.argv.slice(2).filter((a) => a !== '--permitir-amostra').join(' ') || 'Atualização';

// Gera src/dados/receitas-embutidas.json (livro completo) antes de empacotar.
const preparo = spawnSync('node', [resolve(__dirname, 'preparar-receitas.js')], { stdio: 'inherit' });
if (preparo.status !== 0) process.exit(preparo.status ?? 1);

const publicar = spawnSync(
  'npx',
  ['--yes', 'eas-cli@latest', 'update', '--channel', 'production', '--message', mensagem, '--environment', 'production', '--non-interactive'],
  { stdio: 'inherit', shell: process.platform === 'win32' },
);
process.exit(publicar.status ?? 1);
