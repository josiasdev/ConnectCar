<h1 align="center">ConnectCar</h1>

Uma solução móvel para conectar pessoas que precisam enviar objetos a caminhoneiros com espaço de sobra em suas rotas, otimizando o transporte e criando novas oportunidades.

## Sobre o Projeto

Você já pensou em quantas viagens de caminhão acontecem todos os dias com espaço ocioso na carroceria? O ConnectCar nasceu da ideia de aproveitar esse espaço. O aplicativo busca ser uma ponte entre quem precisa enviar um item seja um móvel pequeno, uma caixa ou um produto.

Para o remetente, é uma forma mais econômica e flexível de transporte. Para o motorista, é uma oportunidade de gerar uma renda extra com um percurso que ele já faria. É uma ideia simples, baseada em economia compartilhada e na otimização de recursos.

## Status Atual

Este projeto está atualmente em fase de prototipagem e desenvolvimento. As funcionalidades básicas de interface e de banco de dados local estão sendo construídas como prova de conceito.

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

Atualmente, o foco está na estrutura principal do aplicativo.

#### Implementadas (MVP):

- **Cadastro e Login de Usuários:** Sistema completo para criar conta e autenticar, com dados salvos localmente no dispositivo (SQLite).
- **Recuperação de acesso e atualização de perfil:** Redefinição de senha por e-mail cadastrado e edição de nome/telefone/endereço.
- **Perfil por papel (Motorista/Remetente):** Cadastro e conta com variante de perfil para motorista e remetente.
- **Cadastro de rotas (motorista):** Registro de rota/pedido com cliente, origem e destino.
- **Busca de rotas:** Filtro local por origem, destino ou cliente (sem API paga/Google Maps).
- **Chat por pedido:** Comunicação motorista ↔ remetente no contexto do pedido (MVP local/assíncrono, sem backend pago).
- **Feedback pós-entrega:** Avaliação 1–5 estrelas, tags e comentário (padrão iFood/Uber), persistida no SQLite.
- **Rating geral (MVP):** Resumo agregado no perfil (média aritmética simples 1–5 + contagem, sem ponderação).
- **Navegação e Web:** Expo Router + telas responsivas; preview web com fallback de mapa.

#### Planejadas (evoluções):

- Geocoding/busca geográfica avançada (opcional, provider gratuito sem chave hardcoded).
- Chat em tempo real/push (requer decisão de infraestrutura).
- Rating por motorista/rota e métricas avançadas.
- Separação completa de entidades “rota” e “remessa/pedido”.

## Tecnologias Utilizadas

Este projeto foi construído com uma stack moderna, focada em uma ótima experiência tanto para o desenvolvedor quanto para o usuário final.

- **Base:** React Native com Expo
- **Linguagem:** TypeScript
- **Navegação:** Roteamento baseado em arquivos com Expo Router
- **Estilização:** Tailwind CSS (através da biblioteca `twrnc`)
- **Banco de Dados Local:** Expo SQLite
- **Animação e Gestos:** React Native Reanimated e Gesture Handler

## Como Começar

Se você quiser rodar este projeto localmente, siga os passos abaixo.

**Pré-requisitos:**

- Node.js (versão LTS recomendada)
- Git
- Um celular com o app Expo Go ou um emulador Android/iOS configurado

**Instalação:**

1.  **Clone o repositório:**

    ```bash
    git clone https://github.com/josiasdev/ConnectCar.git
    ```

2.  **Navegue até a pasta do projeto:**

    ```bash
    cd ConnectCar
    ```

3.  **Instale as dependências:**

    ```bash
    npm ci --legacy-peer-deps
    ```

    Caso não tenha o `package-lock.json` sincronizado ou prefira instalar normalmente:

    ```bash
    npm install --legacy-peer-deps
    ```

4.  **Execute o projeto (100% gratuito, sem chaves pagas):**
    - **Mobile (Expo Go / Emulador):**
      ```bash
      npx expo start
      ```
      Escaneie o QR Code com o aplicativo Expo Go no celular ou pressione `a` (Android) / `i` (iOS).
    - **Web (preview em viewport mobile):**
      ```bash
      npx expo start --web
      ```
    - **Build Android local (grátis, sem EAS):** requer Android SDK instalado.
      ```bash
      npx expo run:android
      ```
    - **Export web estático (deploy grátis em Vercel/Netlify/GitHub Pages):**
      ```bash
      npx expo export -p web
      ```

> Sem backend pago: os dados ficam no SQLite local. Sem Google Maps/Places API key: o mapa usa provider padrão e a versão web usa fallback.

5.  **Solução rápida caso alguma dependência do Expo dê conflito:**
    ```bash
    npx expo install --fix
    ```

## Estrutura de Pastas

A organização do projeto busca separar as responsabilidades de forma clara:

- `app/`: Contém todos os arquivos de rota, gerenciados pelo Expo Router.
- `components/`: Onde ficam os componentes reutilizáveis (botões, inputs, telas completas como LoginScreen, etc.).
- `services/`: Para a lógica que não é diretamente visual, como as funções de interação com o banco de dados.
- `assets/`: Para arquivos estáticos como fontes, imagens e ícones.
