#!/usr/bin/env bash
# Gera um APK instalável (release) do app, com as receitas EMBUTIDAS (funciona offline).
#
# Uso (dentro de react-native/):   npm run apk
# Saída: react-native/android/app/build/outputs/apk/release/app-release.apk
#
# Requisitos: JDK 17 e Android SDK (platform 37, build-tools 37.0.0, NDK 27.1.12297006).
# Informe os caminhos com JAVA_HOME e ANDROID_HOME se eles não estiverem no ambiente.
# O APK é assinado com a chave de debug que o Gradle cria sozinho: serve para instalar
# direto no celular, mas NÃO para publicar na Play Store.
set -euo pipefail
cd "$(dirname "$0")/.."

: "${JAVA_HOME:?Defina JAVA_HOME com o caminho do JDK 17}"
: "${ANDROID_HOME:?Defina ANDROID_HOME com o caminho do Android SDK}"
export PATH="$JAVA_HOME/bin:$PATH"

# 1. Copia as receitas (livro completo se existir; senão a amostra) para dentro do app.
node scripts/preparar-receitas.js

# 2. Gera o projeto nativo (pasta android/, que não vai para o Git).
if [ ! -d android ]; then
  CI=1 npx expo prebuild --platform android --no-install
fi
echo "sdk.dir=$ANDROID_HOME" > android/local.properties

# 3. Compila. Incluímos 3 arquiteturas: celulares atuais (arm64-v8a), antigos (armeabi-v7a)
#    e emulador (x86_64). Assim um único APK serve para todos.
cd android
./gradlew assembleRelease \
  -PreactNativeArchitectures=armeabi-v7a,arm64-v8a,x86_64 \
  -Dorg.gradle.jvmargs="-Xmx2g -XX:MaxMetaspaceSize=512m"

echo
echo "✔ APK pronto: $(pwd)/app/build/outputs/apk/release/app-release.apk"
