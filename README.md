<p align="center">
  <img src="./assets/Logo/logo.png" alt="ConnectCar" width="140" />
</p>

<h1 align="center">ConnectCar</h1>

<p align="center">
  Conectando quem precisa enviar a quem já está na estrada.
</p>

<p align="center">
  <a href="https://expo.dev"><img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white" /></a>
  <a href="https://reactnative.dev"><img alt="React Native 0.88" src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=061a23" /></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript 6" src="https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white" /></a>
  <a href="https://docs.expo.dev/router/introduction/"><img alt="Expo Router 58" src="https://img.shields.io/badge/Expo%20Router-58-000020?logo=expo&logoColor=white" /></a>
  <a href="https://docs.expo.dev/versions/latest/sdk/sqlite/"><img alt="SQLite" src="https://img.shields.io/badge/SQLite-expo--sqlite-003B57?logo=sqlite&logoColor=white" /></a>
  <a href="https://www.nativewind.dev"><img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-NativeWind%20%2B%20twrnc-06B6D4?logo=tailwindcss&logoColor=white" /></a>
  <a href="https://github.com/react-native-maps/react-native-maps"><img alt="react-native-maps" src="https://img.shields.io/badge/react--native--maps-1.29-4285F4?logo=googlemaps&logoColor=white" /></a>
</p>

<p align="center">
  <img alt="Plataformas" src="https://img.shields.io/badge/plataformas-iOS%20%7C%20Android%20%7C%20Web-34D399" />
  <img alt="Status" src="https://img.shields.io/badge/status-prot%C3%B3tipo%20MVP-FBBF24" />
  <img alt="Backend" src="https://img.shields.io/badge/backend-local%20(SQLite)-6B7280" />
</p>

---

## Sobre o projeto

Todos os dias caminhões cruzam o país com espaço ocioso na carroceria. O **ConnectCar** existe para
aproveitar esse espaço: o app conecta quem precisa enviar um objeto (um móvel pequeno, uma caixa, um
produto) a motoristas que já vão passar pelo mesmo caminho.

- **Para o remetente:** uma alternativa mais econômica e flexível de transporte.
- **Para o motorista:** uma forma de gerar renda extra em um percurso que ele já faria.

É uma ideia baseada em economia compartilhada e otimização de recursos, construída como um protótipo
funcional com **Expo + React Native**, dados **100% locais** e **sem nenhum serviço pago**.

> **Status:** protótipo/MVP em desenvolvimento. Não há backend, autenticação remota nem criptografia
> de senhas: os dados vivem apenas no dispositivo (ou na memória, no preview web).

## Telas

| Login | Cadastro | Esqueci a senha |
| :---: | :---: | :---: |
| <img src="./screenshots/01-login.png" alt="Tela de login" width="240" /> | <img src="./screenshots/02-cadastro.png" alt="Tela de cadastro" width="240" /> | <img src="./screenshots/03-esqueci-senha.png" alt="Tela de esqueci a senha" width="240" /> |

| Dashboard | Pedidos | Novo pedido |
| :---: | :---: | :---: |
| <img src="./screenshots/04-dashboard.png" alt="Tela de dashboard" width="240" /> | <img src="./screenshots/05-pedidos.png" alt="Tela de pedidos" width="240" /> | <img src="./screenshots/06-novo-pedido.png" alt="Tela de novo pedido" width="240" /> |

| Detalhes do pedido | Conta |
| :---: | :---: |
| <img src="./screenshots/07-detalhes-pedido.png" alt="Tela de detalhes do pedido" width="240" /> | <img src="./screenshots/08-conta.png" alt="Tela de conta" width="240" /> |

## Funcionalidades

### Implementadas (MVP)

- **Cadastro e login local:** criação de conta e autenticação com dados persistidos no dispositivo.
- **Recuperação de acesso e perfil:** redefinição de senha por e-mail cadastrado e edição de
  nome, telefone, endereço, veículo e papel.
- **Perfil por papel (motorista/remetente):** cadastro e conta com variantes para cada papel.
- **Cadastro de rotas (motorista):** registro de rota/pedido com cliente, origem e destino;
  endereços geocodificados com coordenadas reais (`lat`/`lng`) via Nominatim/OSM.
- **Busca de rotas:** filtro local por origem, destino ou cliente, sem APIs pagas.
- **Busca por proximidade:** filtro “perto de mim” com raio de 5/10/20 km e ordenação por
  distância até o ponto de coleta (Haversine), usando a localização atual do dispositivo.
- **Chat por pedido:** conversa motorista ↔ remetente no contexto do pedido (local/assíncrona).
- **Feedback pós-entrega:** avaliação de 1 a 5 estrelas, tags e comentário, persistida localmente.
- **Rating geral:** resumo agregado no perfil (média aritmética simples + contagem).
- **Navegação e web:** Expo Router com telas responsivas e fallback de mapa para o navegador.

### Planejadas

- Chat em tempo real com push (requer decisão de infraestrutura).
- Rating por motorista/rota e métricas avançadas.
- Separação completa das entidades “rota” e “remessa/pedido”.

## Stack

| Camada            | Tecnologia                                              |
| ----------------- | ------------------------------------------------------- |
| Base              | Expo SDK 58 + React Native 0.88 + React 19              |
| Linguagem         | TypeScript 6 (modo `strict`)                            |
| Navegação         | Expo Router 58 (rotas por arquivo)                      |
| Estilização       | NativeWind 4 + Tailwind CSS e `twrnc` em telas antigas  |
| Persistência      | `expo-sqlite` no mobile; store em memória no web        |
| Mapas             | `react-native-maps` (com fallback web em `RouteMap.web`) |
| Localização       | `expo-location` + `haversine-distance`                  |
| Animação e gestos | React Native Reanimated 4 + Gesture Handler             |
| Ícones            | `@expo/vector-icons` (Ionicons e FontAwesome5)          |
| Qualidade         | ESLint 9 (`eslint-config-expo`) + Prettier 3            |

## Persistência e autenticação local

O app não usa backend próprio. As únicas chamadas externas são as consultas opcionais de
geocoding aos provedores públicos sem chave descritos abaixo. A camada de dados fica em
`services/` e o Metro escolhe a implementação de acordo com a plataforma:

| Plataforma      | Arquivo                   | Como funciona                                                                 |
| --------------- | ------------------------- | ----------------------------------------------------------------------------- |
| iOS / Android   | `services/database.ts`    | SQLite via `expo-sqlite`, banco `connectcar_db.db` com WAL                    |
| Web             | `services/database.web.ts` | Store em memória (arrays), recriado a cada carregamento da página            |

Tabelas criadas na inicialização: `users`, `orders`, `feedbacks` e `messages`.

O login (`app/_layout.tsx`) busca o usuário por e-mail e compara a senha em texto puro, o que é suficiente
para o protótipo local, **não** para produção. No web, cadastros e pedidos desaparecem ao recarregar;
no mobile eles permanecem no SQLite do aparelho.

### Usuários de teste

`services/testUsers.ts` define os usuários de teste e a função `seedTestUsers()`, chamada uma vez na
inicialização do app (depois de `initDatabase()`), tanto no mobile quanto no web. O seed é
**idempotente**: se o e-mail já existir, o usuário é mantido como está.

Cada conta usa como senha o prefixo do próprio e-mail (o trecho antes do `@`):

| Perfil    | E-mail                      | Senha       |
| --------- | --------------------------- | ----------- |
| Motorista | `motorista@connectcar.test` | `motorista` |
| Remetente | `remetente@connectcar.test` | `remetente` |
| Motorista | `carla@connectcar.test`     | `carla`     |

A regra fica em `passwordForTestUser()` e evita credenciais literais no repositório, que costumam
disparar alertas de scanners de segredos mesmo sendo dados fictícios. Os usuários já vêm com
telefone, endereço e veículo preenchidos para facilitar testes de perfil, rotas e chat.

**Desativar o seed:** rode o app com `EXPO_PUBLIC_SEED_TEST_USERS=false`, por exemplo:

```bash
EXPO_PUBLIC_SEED_TEST_USERS=false npx expo start
```

**Recriar os usuários:**

- **Mobile:** desinstale o app (ou limpe os dados do aplicativo) e abra de novo.
- **Web:** recarregue a página. O store em memória é reiniciado e o seed roda novamente.

## Geocoding e busca por proximidade

O geocoding fica isolado em `services/geocoding.ts` e usa apenas provedores públicos **sem chave de
API** (nenhum token ou segredo no código ou em `.env`):

| Função                                      | Uso                                                               |
| ------------------------------------------- | ----------------------------------------------------------------- |
| `searchPlaces(query, { limit, near })`      | autocomplete/endereço → coordenadas (`{ label, address, lat, lng }`) |
| `reverseGeocode(lat, lng)`                  | coordenadas → endereço aproximado (usado no dashboard)            |

- **Provider padrão:** Nominatim (`https://nominatim.openstreetmap.org`), com `User-Agent`
  identificável, timeout de 8 s e `Accept-Language: pt-BR`.
- **Fallback opcional:** Photon (`https://photon.komoot.io`), acionado automaticamente se o
  Nominatim falhar (429, erro de rede ou timeout).
- **Limites e política de uso:** o Nominatim pede no máximo 1 requisição por segundo. Para respeitar
  isso, o cadastro de rota usa debounce de 400 ms, só busca com 3+ caracteres, pede no máximo 5
  sugestões e ignora respostas de buscas antigas. O dashboard só faz reverse geocoding quando o
  veículo se move 150 m ou a cada 60 s.
- **Falhas e modo manual:** se a busca falhar ou exceder o rate limit (HTTP 429), o app mostra um
  aviso e mantém o campo editável para digitação manual; a lista de sugestões fica vazia.
- **Cadastro de rota:** ao selecionar uma sugestão, o app preenche o endereço e as coordenadas reais
  de coleta e entrega. O salvamento exige que as duas sugestões tenham sido selecionadas (sem
  coordenadas fixas).
- **Busca por proximidade:** a lista de pedidos mantém o filtro por texto e ganha o botão “Perto de
  mim”, com raio de 5/10/20 km. A ordenação/filtro usam a distância Haversine
  (`haversine-distance`) entre a posição atual (`expo-location`) e o ponto de coleta do pedido.
  Sem permissão de localização, o app avisa e a busca por texto continua funcionando normalmente.

Como os endpoints públicos podem mudar ou ficar instáveis, altere o provider apenas em
`services/geocoding.ts`. Em produção, considere um provider com SLA ou um proxy próprio com cache.

## Como rodar

### Pré-requisitos

- Node.js LTS (20 ou superior) e npm
- Git
- Para mobile: app **Expo Go** no celular ou emulador Android/iOS configurado
- Para build Android local: Android SDK (não é necessário para o Expo Go)

### Instalação

```bash
git clone https://github.com/josiasdev/ConnectCar.git
cd ConnectCar
npm ci --legacy-peer-deps
```

Se o `package-lock.json` estiver fora de sincronia, use `npm install --legacy-peer-deps`.

### Executando

| Alvo                          | Comando                    |
| ----------------------------- | -------------------------- |
| Dev server (Expo Go/emulador) | `npx expo start`           |
| Preview web                   | `npx expo start --web`     |
| Build Android local           | `npx expo run:android`     |
| Build iOS local (macOS)       | `npx expo run:ios`         |
| Export web estático           | `npx expo export -p web`   |

No `expo start`, escaneie o QR Code com o Expo Go ou pressione `a` (Android) / `i` (iOS). A versão
web abre em um viewport de celular (430 px), simulando o app no navegador.

> Sem backend pago e sem chave de Google Maps/Places: o mapa usa o provider padrão da plataforma e,
> no web, um fallback em `components/RouteMap/RouteMap.web.tsx`. O geocoding usa Nominatim/Photon
> públicos, também sem chave.

### Scripts do projeto

| Script           | O que faz                                                          |
| ---------------- | ------------------------------------------------------------------ |
| `npm start`      | Inicia o Expo (`expo start`)                                       |
| `npm run web`    | Inicia o preview web (`expo start --web`)                          |
| `npm run android`| Build/execução Android local (`expo run:android`)                  |
| `npm run ios`    | Build/execução iOS local (`expo run:ios`)                          |
| `npm run lint`   | ESLint + checagem de formatação com Prettier                       |
| `npm run format` | Corrige ESLint e formata com Prettier                              |
| `npm run prebuild` | Gera os projetos nativos (`expo prebuild`)                       |

Se alguma dependência do Expo entrar em conflito de versão:

```bash
npx expo install --fix
```

## Estrutura de pastas

```text
.
├── app/                  # Rotas do Expo Router
│   ├── _layout.tsx       # Providers, auth local e inicialização do banco + seed
│   ├── index.tsx         # Login
│   ├── register.tsx      # Cadastro
│   ├── forgot-password.tsx
│   └── (tabs)/           # Dashboard, pedidos, detalhes, chat e conta
├── components/           # Componentes reutilizáveis (Logo, OrderCard, RouteMap, FeedbackModal)
├── services/
│   ├── database.ts       # SQLite (mobile)
│   ├── database.web.ts   # Store em memória (web)
│   ├── geocoding.ts      # Geocoding público (Nominatim + fallback Photon, sem chave)
│   └── testUsers.ts      # Seed de usuários de teste (mobile + web)
├── types/                # Tipos de domínio (user, order, feedback, chat)
├── assets/               # Ícones, splash e logo
├── global.css            # Entrada do NativeWind
└── tailwind.config.js    # Configuração do Tailwind/NativeWind
```

## Qualidade de código

Antes de abrir um PR, rode:

```bash
npm run lint
```

E, se houver correções de estilo:

```bash
npm run format
```

## Aviso

Este repositório é um protótipo educacional. Senhas são guardadas em texto puro e os dados não saem
do dispositivo. Não use em produção sem antes adicionar um backend, hash de senhas e autenticação
adequada.
