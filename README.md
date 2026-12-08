# 🍞 Pão na Máquina

App de receitas para panificadora (máquina de pão), feito em **duas versões com o mesmo visual e as mesmas funções**:

- `react-native/` — React Native com **Expo** e TypeScript;
- `angular/` — **Ionic + Angular + Capacitor**.

Os dois apps têm as telas **Início**, **Receitas** (busca e filtros), **Detalhe da receita** (seletor 450/600/900 g, checklist de ingredientes, card "Na máquina", modo de preparo e favoritar), **Assistente** (chat) e **Favoritos**. Não há login: os favoritos ficam salvos no próprio aparelho.

> **Direitos autorais:** as receitas pertencem ao livro de receitas da panificadora e aos seus autores. Este repositório **não** contém o livro nem as receitas completas — só o código e uma pequena amostra (`dados-exemplo/receitas-exemplo.json`, 4 receitas) para desenvolvimento e testes.

## Arquitetura

```mermaid
flowchart LR
    PDF["📕 Livro em PDF<br/>(dados-privados/, fora do Git)"] -->|pdftohtml -xml| IMP["importador/<br/>PDF → JSON + relatório"]
    IMP --> JSON["dados-privados/receitas.json<br/>(100 receitas, fora do Git)"]
    EX["dados-exemplo/receitas-exemplo.json<br/>(4 receitas, no Git)"]
    JSON -->|npm run semear| DB[("Postgres<br/>docker-compose")]
    EX -.->|se não houver o completo| DB
    DB --> API["backend/ NestJS<br/>GET /receitas<br/>GET /receitas/:id"]
    API -->|baixa no 1º uso| RN["📱 react-native/<br/>Expo"]
    API -->|baixa no 1º uso| NG["📱 angular/<br/>Ionic + Capacitor"]
    RN --- CACHE1[("cache + favoritos<br/>AsyncStorage")]
    NG --- CACHE2[("cache + favoritos<br/>Capacitor Preferences")]
    MOTOR["motor-assistente/<br/>TypeScript puro, sem framework<br/>busca do chat + helpers de tela + desenhos"] --> RN
    MOTOR --> NG
```

| Pasta | O que é |
| --- | --- |
| `motor-assistente/` | Módulo TypeScript **compartilhado** pelos dois apps: o motor do chat (sem IA externa), funções de tela (filtros, tamanhos, resumo da máquina) e os desenhos SVG do mockup. Tem testes. |
| `importador/` | Script que lê o PDF e gera o JSON estruturado + um relatório das estranhezas do livro. |
| `backend/` | API NestJS + Postgres. |
| `react-native/` | App Expo (Expo Router). Também gera o APK (`npm run apk`). |
| `angular/` | App Ionic + Angular (standalone, signals) + Capacitor. |
| `dados-exemplo/` | Amostra pública com 4 receitas. |
| `dados-privados/` | **No `.gitignore`.** Coloque aqui o PDF; o importador grava aqui o JSON completo. |

## Como rodar

Pré-requisitos: Node 24+, Docker (para o Postgres) e, para o importador, o `pdftohtml` do pacote **poppler-utils** (`sudo apt install poppler-utils` ou `brew install poppler`).

### 1. Motor do assistente (compile primeiro — os apps usam a versão compilada)

```bash
cd motor-assistente
npm install        # já compila (script "prepare")
npm test
```

### 2. Importar o livro (opcional, só se você tiver o PDF)

```bash
mkdir -p dados-privados
cp /caminho/do/livro.pdf dados-privados/livro-de-receitas.pdf
cd importador
npm install
npm run importar   # gera dados-privados/receitas.json e dados-privados/relatorio-importacao.md
npm test
```

### 3. Banco e back-end

```bash
docker compose up -d          # Postgres em localhost:5432 (usuário/senha: pao/pao)
cd backend
cp .env.example .env
npm install
npm run semear                # usa dados-privados/receitas.json se existir; senão, a amostra
npm run start:dev             # http://localhost:3000/receitas
npm test && npm run test:e2e  # unitários e ponta a ponta (precisa do Postgres)
```

Endpoints:

- `GET /receitas` — filtros opcionais `?categoria=paes`, `?tag=sem-gluten`, `?busca=banana`
- `GET /receitas/:id` — uma receita (404 se não existir)
- `GET /saude` — verificação simples

### 4. App React Native (Expo)

```bash
cd react-native
npm install
cp .env.example .env          # EXPO_PUBLIC_API_URL (no emulador Android: http://10.0.2.2:3000)
npm start                     # abra no Expo Go, emulador ou aperte "w" para web
npm test && npm run lint && npm run typecheck
```

### 5. App Ionic + Angular + Capacitor

```bash
cd angular
npm install
npm start                     # http://localhost:4200
npm test && npm run lint
# Celular (Capacitor):
npm run build
npx cap add android           # ou ios (precisa de Mac)
npx cap sync && npx cap open android
```

O endereço da API fica em `angular/src/environments/`.

### 6. Gerar o APK do Android (instalar direto no celular)

O APK embute as receitas dentro do app, então funciona **100% offline**, sem back-end. Se existir `dados-privados/receitas.json`, o APK leva o livro completo; se não existir, leva só a amostra de 4 receitas. Essas receitas ficam num arquivo gerado e ignorado pelo Git (`react-native/src/dados/receitas-embutidas.json`) — nunca vão para o repositório. O app também tenta atualizar pelo back-end, mas se a API estiver fora do ar ele continua mostrando todas as receitas embutidas.

Pré-requisitos: **JDK 17** e o **Android SDK** (platform 37, build-tools 37.0.0, NDK 27.1.12297006), com as variáveis `JAVA_HOME` e `ANDROID_HOME` apontando para eles.

```bash
cd motor-assistente && npm install && cd ../react-native
npm install
npm run apk
# resultado: react-native/android/app/build/outputs/apk/release/app-release.apk
```

O APK sai assinado com a chave de debug (basta para instalar no próprio celular, não serve para a Play Store). Para instalar: copie o arquivo para o celular, abra-o e permita "instalar apps de fontes desconhecidas" quando o Android pedir. Android 7.0 ou mais novo.

> **Atenção:** quem tiver o APK completo tem as receitas do livro. Não publique esse arquivo.

### 7. Atualizações pelo ar (EAS Update)

O APK do React Native verifica atualizações a cada vez que abre (`checkAutomatically: ON_LOAD`). Se houver uma nova, ela é baixada em segundo plano, aparece o aviso "Nova versão baixada" (com o botão "Aplicar agora") e ela passa a valer na próxima abertura, com o aviso "Nova versão aplicada". Ninguém precisa receber APK novo.

- **Projeto Expo:** `@godoy94/pao-na-maquina` (https://expo.dev/accounts/godoy94/projects/pao-na-maquina).
- **Canal:** `production`. **Runtime version:** política `appVersion`, ou seja, igual ao `version` do `app.json` (hoje `1.1.0`). Uma atualização só chega em APKs com a mesma versão.

**O que vai pelo ar (sem APK novo):** telas, estilos, lógica em TypeScript/JavaScript, o motor do assistente, textos, imagens importadas pelo código e **as receitas embutidas** (o `receitas-embutidas.json` vai dentro do pacote da atualização).

**O que exige gerar um APK novo:** ícone e splash, permissões, nome ou pacote do app, qualquer biblioteca com código nativo (instalar ou atualizar), e a versão do Expo/React Native. Nesses casos aumente `version` (e `android.versionCode`) no `app.json`, gere o APK (`npm run apk`) e distribua — quem estiver com a versão antiga não recebe a atualização da versão nova.

**Como publicar uma atualização** (rode numa máquina que tenha `dados-privados/receitas.json`, para as 100 receitas irem junto):

```bash
cd react-native
npx eas-cli login                 # só na primeira vez (ou use a variável EXPO_TOKEN)
npx eas-cli update --channel production --environment production --message "Descreva a mudança"
```

Atalho que já prepara as receitas e **se recusa a publicar sem o livro completo** (para não trocar as 100 receitas por 4 sem querer):

```bash
npm run atualizar -- "Descreva a mudança"
```

> As receitas completas ficam no pacote da atualização, guardado na sua conta Expo (privada). Elas continuam fora do GitHub. O token da Expo nunca deve ser colocado no repositório.

## Decisões

- **Sem PDF nem receitas no Git.** O livro tem direitos autorais, então `dados-privados/` e `*.pdf` estão no `.gitignore`. O back-end semeia com o arquivo completo quando ele existe na sua máquina e, senão, com a amostra pública — por isso o CI roda sem o livro.
- **Assistente sem IA externa.** Nada de API paga nem internet: o motor normaliza a pergunta (minúsculas, sem acento, sem plural), detecta ingredientes (vocabulário próprio) e filtros ("sem glúten", "rápido", "600 g"...), dá uma nota para cada receita e responde com frases prontas + cartões. Ele **só devolve receitas que existem na base** — nunca inventa.
- **Um motor, dois apps.** O motor é TypeScript puro, sem React nem Angular, e é instalado nos dois apps como dependência local (`file:../motor-assistente`). Assim a busca, os filtros e até os desenhos são idênticos nas duas versões, e testamos uma vez só.
- **Offline primeiro.** Os apps mostram o cache do aparelho na hora, tentam atualizar pelo `GET /receitas` e, se nunca conseguiram baixar, usam a amostra que vem embutida.
- **Pesos e ciclos exatamente como no livro.** O importador não "corrige" nada. Diferenças (por exemplo, ingredientes para 600 g mas o botão QUANTIDADE DA MASSA citando 700 g) vão para `dados-privados/relatorio-importacao.md`. O card "Na máquina" mostra os botões resumidos; o texto completo continua no modo de preparo.
- **Categorias** não existem no livro: são definidas pela ordem do índice (Pães → Sem glúten e integrais → Pães doces → Bolos → Massas → Doces e geleias). As tags (`sem-gluten`, `rapido`, `doce`...) saem do nome e do ciclo.
- **Postgres com JSONB.** Cada receita é uma linha; listas de ingredientes e passos ficam em colunas `jsonb`, porque sempre são lidas inteiras.
- **Sem login.** Favoritos ficam no aparelho (AsyncStorage / Capacitor Preferences).

## Estranhezas encontradas no livro (resumo do relatório)

- 2 receitas estão no corpo do livro mas não no índice; 2 nomes têm grafia diferente entre índice e corpo (Geléia/Geleia).
- 6 receitas dizem "Ciclo Rápido", mas o passo manda apertar OPÇÕES 10 (bolo).
- Várias receitas listam ingredientes para 450/600/900 g, mas o botão QUANTIDADE DA MASSA cita 700/900/1200 g.
- As geleias usam um tamanho que não existe nos outros (750 g); "O Básico das Massas" não tem linha de ciclo; o mesmo ciclo aparece escrito de formas diferentes; "Pão Ultra Rápido" aparece duas vezes (ciclos I e II).

## Testes e CI

O GitHub Actions (`.github/workflows/ci.yml`) roda, a cada push: testes do motor, typecheck e testes do importador, lint + build + testes unitários e e2e do back-end (com um Postgres de serviço), lint + tipos + testes do app React Native e lint + testes + build do app Angular.
