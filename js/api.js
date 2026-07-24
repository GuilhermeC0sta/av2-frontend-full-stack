// ===== Configuracao da API =====
// Em ambiente local usamos o backend em localhost.
// Em producao (Vercel) usamos a URL publica da API no Render.
// >>> Troque a URL de producao pela URL real do seu backend no Render. <<<
const API_URL =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:3000"
    : "https://av2-backend-full-stack.onrender.com";

// ===== Sessao (token + usuario) no localStorage =====
const CHAVE_TOKEN = "cg_token";
const CHAVE_USUARIO = "cg_usuario";

function salvarSessao(token, usuario) {
  localStorage.setItem(CHAVE_TOKEN, token);
  localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
}

function obterToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

function obterUsuario() {
  const bruto = localStorage.getItem(CHAVE_USUARIO);
  return bruto ? JSON.parse(bruto) : null;
}

function limparSessao() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_USUARIO);
}

// ===== Wrapper de requisicoes =====
// Adiciona automaticamente o header Authorization com o token JWT
// e trata os erros 401/403: nesses casos, limpa a sessao e manda
// o usuario de volta para a tela de login.
async function apiRequest(caminho, opcoes = {}) {
  const headers = Object.assign(
    { "Content-Type": "application/json" },
    opcoes.headers || {}
  );

  const token = obterToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const resposta = await fetch(`${API_URL}${caminho}`, {
    ...opcoes,
    headers,
  });

  // Token ausente/expirado (401) ou sem permissao (403):
  // encerra a sessao e redireciona para o login.
  if (resposta.status === 401 || resposta.status === 403) {
    limparSessao();
    if (!window.location.pathname.endsWith("login.html")) {
      window.location.href = "login.html";
    }
    throw new Error("Sessao expirada. Faca login novamente.");
  }

  return resposta;
}

// Le o corpo JSON e, se a resposta nao for de sucesso, lanca o erro
// com a mensagem vinda do backend.
async function lerResposta(resposta) {
  let dados = null;
  const texto = await resposta.text();
  if (texto) {
    dados = JSON.parse(texto);
  }

  if (!resposta.ok) {
    const mensagem = (dados && dados.error) || "Erro na requisicao.";
    throw new Error(mensagem);
  }

  return dados;
}
