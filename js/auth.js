// Se ja estiver logado, vai direto para a aplicacao.
if (obterToken()) {
  window.location.href = "index.html";
}

const tabLogin = document.getElementById("tab-login");
const tabCadastro = document.getElementById("tab-cadastro");
const formLogin = document.getElementById("form-login");
const formCadastro = document.getElementById("form-cadastro");
const alertaAuth = document.getElementById("alerta-auth");

function mostrarErro(mensagem) {
  alertaAuth.textContent = mensagem;
  alertaAuth.classList.remove("d-none");
}

function esconderErro() {
  alertaAuth.classList.add("d-none");
}

// Alterna entre as abas de login e cadastro.
function trocarAba(abaAtiva, formAtivo) {
  [tabLogin, tabCadastro].forEach((t) => t.classList.remove("active"));
  abaAtiva.classList.add("active");

  [formLogin, formCadastro].forEach((f) => f.classList.add("d-none"));
  formAtivo.classList.remove("d-none");

  esconderErro();
}

tabLogin.addEventListener("click", () => trocarAba(tabLogin, formLogin));
tabCadastro.addEventListener("click", () => trocarAba(tabCadastro, formCadastro));

// Login
formLogin.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  esconderErro();

  const email = document.getElementById("login-email").value.trim();
  const senha = document.getElementById("login-senha").value;

  try {
    const resposta = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, senha }),
    });
    const dados = await lerResposta(resposta);

    salvarSessao(dados.token, dados.usuario);
    window.location.href = "index.html";
  } catch (erro) {
    mostrarErro(erro.message);
  }
});

// Cadastro
formCadastro.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  esconderErro();

  const nome = document.getElementById("cadastro-nome").value.trim();
  const email = document.getElementById("cadastro-email").value.trim();
  const senha = document.getElementById("cadastro-senha").value;

  try {
    const resposta = await apiRequest("/api/auth/registrar", {
      method: "POST",
      body: JSON.stringify({ nome, email, senha }),
    });
    const dados = await lerResposta(resposta);

    salvarSessao(dados.token, dados.usuario);
    window.location.href = "index.html";
  } catch (erro) {
    mostrarErro(erro.message);
  }
});
