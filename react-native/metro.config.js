// Configuração do Metro (o "empacotador" do React Native).
// O motor do assistente e o arquivo de receitas de exemplo ficam FORA desta pasta,
// então avisamos o Metro para observar a raiz do repositório também.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const raizDoRepositorio = path.resolve(__dirname, '..');
const config = getDefaultConfig(__dirname);

config.watchFolders = [raizDoRepositorio];
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules')];

module.exports = config;
