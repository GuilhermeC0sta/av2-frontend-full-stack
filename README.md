# Controle de Gastos — Frontend

Frontend do projeto **Controle de Gastos**, desenvolvido como Projeto Final do curso OxeTech Full Stack. É a evolução do projeto de frontend da avaliação anterior (AV1): agora, em vez de guardar os dados apenas na memória, ele consome uma **API REST** com autenticação e persistência em banco de dados.

Cada usuário faz login e gerencia suas próprias **receitas e despesas**, com totais de receitas, despesas e saldo atualizados em tempo real.

- **Backend do projeto (API):** [av2-backend-full-stack](https://github.com/GuilhermeC0sta/av2-backend-full-stack)

## Funcionalidades

- Cadastro e login de usuários (autenticação por token JWT)
- Listar, adicionar, **editar** e remover lançamentos (CRUD completo consumindo a API)
- Totais de receitas, despesas e saldo calculados automaticamente
- Sessão protegida: sem token válido, o usuário é redirecionado para a tela de login
- Tratamento de **401/403**: quando o token expira, a sessão é encerrada e o login é exibido novamente

## Tecnologias

- **HTML5** — estrutura semântica
- **CSS3** + **Bootstrap 5** — layout responsivo
- **JavaScript (Fetch API)** — consumo da API REST e manipulação do DOM

## Estrutura de arquivos

```
av2-frontend-full-stack/
├── index.html          # aplicação (lista e formulário de lançamentos)
├── login.html          # tela de login e cadastro
├── css/
│   └── style.css
└── js/
    ├── api.js          # URL da API, sessão (token) e wrapper de fetch (trata 401/403)
    ├── auth.js         # lógica da tela de login/cadastro
    └── app.js          # lógica da aplicação (CRUD consumindo a API)
```

## Configuração da URL da API

O arquivo `js/api.js` define para onde as requisições são enviadas:

- Em **localhost** aponta para `http://localhost:3000` (backend rodando na sua máquina).
- Em **produção** aponta para a URL da API publicada no Render.

Ao publicar, ajuste a URL de produção em `js/api.js` para a URL real do seu backend no Render:

```js
const API_URL =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:3000"
    : "https://SUA-API.onrender.com"; // <-- troque pela URL do seu backend
```

## Como rodar o projeto do zero (local)

Pré-requisitos: o **backend** rodando localmente (veja o README do repositório da API) e um servidor estático simples.

1. Suba o backend em `http://localhost:3000` (siga o README de [av2-backend-full-stack](https://github.com/GuilhermeC0sta/av2-backend-full-stack)).

2. Sirva o frontend. A forma mais simples é usar a extensão **Live Server** do VS Code:
   - Abra a pasta no VS Code, clique com o botão direito em `login.html` e escolha **"Open with Live Server"** (geralmente sobe em `http://127.0.0.1:5500`).

3. No backend, garanta que a variável `CORS_ORIGIN` do `.env` seja igual à origem do frontend (ex.: `http://127.0.0.1:5500`).

4. Acesse `login.html`, faça login com o usuário de teste (ou cadastre um novo) e comece a usar.

## Usuário de teste

- **Email:** `teste@teste.com`
- **Senha:** `teste123`

(Criado pelo script `db/seed.js` no backend. O cadastro de novos usuários também funciona normalmente.)

## Deploy

- Frontend publicado na **Vercel**.
- Backend publicado no **Render**.

## Autor

Guilherme Costa — Projeto Final do curso OxeTech Full Stack.
