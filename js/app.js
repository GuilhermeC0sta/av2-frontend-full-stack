// Protege a pagina: sem token, volta para o login.
if (!obterToken()) {
  window.location.href = "login.html";
}

const form = document.getElementById("form-lancamento");
const lista = document.getElementById("lista-lancamentos");
const listaVazia = document.getElementById("lista-vazia");
const alertaErro = document.getElementById("alerta-erro");

const campoDescricao = document.getElementById("descricao");
const campoValor = document.getElementById("valor");
const campoCategoria = document.getElementById("categoria");
const campoTipo = document.getElementById("tipo");

const elTotalReceitas = document.getElementById("total-receitas");
const elTotalDespesas = document.getElementById("total-despesas");
const elSaldoTotal = document.getElementById("saldo-total");

const btnSubmit = document.getElementById("btn-submit");
const btnCancelar = document.getElementById("btn-cancelar");
const saudacaoUsuario = document.getElementById("saudacao-usuario");
const btnLogout = document.getElementById("btn-logout");

let lancamentos = [];
// Guarda o id do lancamento em edicao (null = modo criacao).
let idEmEdicao = null;

// ===== Sessao / cabecalho =====
const usuarioLogado = obterUsuario();
if (usuarioLogado) {
  saudacaoUsuario.textContent = `Olá, ${usuarioLogado.nome}`;
}

btnLogout.addEventListener("click", () => {
  limparSessao();
  window.location.href = "login.html";
});

// ===== Helpers de UI =====
function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function mostrarAlerta(mensagem) {
  alertaErro.textContent = mensagem;
  alertaErro.classList.remove("d-none");
}

function esconderAlerta() {
  alertaErro.classList.add("d-none");
}

function validarCampos() {
  const descricao = campoDescricao.value.trim();
  const valor = parseFloat(campoValor.value);
  const categoria = campoCategoria.value;
  const tipo = campoTipo.value;

  return !(
    !descricao ||
    isNaN(valor) ||
    valor <= 0 ||
    !categoria ||
    !tipo
  );
}

function sairDoModoEdicao() {
  idEmEdicao = null;
  btnSubmit.textContent = "Adicionar lançamento";
  btnCancelar.classList.add("d-none");
}

function limparFormulario() {
  form.reset();
  esconderAlerta();
  sairDoModoEdicao();
}

// ===== Resumo =====
function atualizarResumo() {
  let totalReceitas = 0;
  let totalDespesas = 0;

  lancamentos.forEach((item) => {
    const valor = Number(item.valor);
    if (item.tipo === "receita") {
      totalReceitas += valor;
    } else {
      totalDespesas += valor;
    }
  });

  const saldo = totalReceitas - totalDespesas;

  elTotalReceitas.textContent = formatarMoeda(totalReceitas);
  elTotalDespesas.textContent = formatarMoeda(totalDespesas);
  elSaldoTotal.textContent = formatarMoeda(saldo);
  elSaldoTotal.style.color =
    saldo < 0 ? "var(--cor-despesa)" : "var(--cor-primaria)";
}

// ===== Renderizacao da lista =====
function criarItemLista(lancamento) {
  const li = document.createElement("li");
  li.className = "lancamento-item";
  li.dataset.id = lancamento.id;

  const prefixo = lancamento.tipo === "receita" ? "+" : "-";
  const tipoLabel = lancamento.tipo === "receita" ? "Receita" : "Despesa";

  li.innerHTML =
    '<div class="lancamento-info">' +
      '<span class="lancamento-descricao"></span>' +
      '<div class="lancamento-meta">' +
        '<span class="lancamento-categoria"></span>' +
        '<span class="lancamento-tipo ' + lancamento.tipo + '">' + tipoLabel + "</span>" +
      "</div>" +
    "</div>" +
    '<span class="lancamento-valor ' + lancamento.tipo + '">' +
      prefixo + " " + formatarMoeda(lancamento.valor) +
    "</span>" +
    '<div class="lancamento-acoes">' +
      '<button type="button" class="btn btn-outline-primary btn-sm btn-editar">Editar</button>' +
      '<button type="button" class="btn btn-outline-danger btn-sm btn-remover">Remover</button>' +
    "</div>";

  // Usa textContent para evitar injecao de HTML vindo dos dados.
  li.querySelector(".lancamento-descricao").textContent = lancamento.descricao;
  li.querySelector(".lancamento-categoria").textContent = lancamento.categoria;

  li.querySelector(".btn-editar").addEventListener("click", () =>
    iniciarEdicao(lancamento.id)
  );
  li.querySelector(".btn-remover").addEventListener("click", () =>
    removerLancamento(lancamento.id)
  );

  return li;
}

function renderizarLista() {
  lista.querySelectorAll(".lancamento-item").forEach((item) => item.remove());

  if (lancamentos.length === 0) {
    listaVazia.classList.remove("d-none");
    return;
  }

  listaVazia.classList.add("d-none");
  lancamentos.forEach((lancamento) => lista.appendChild(criarItemLista(lancamento)));
}

// ===== Chamadas a API =====
async function carregarLancamentos() {
  try {
    const resposta = await apiRequest("/api/lancamentos");
    lancamentos = await lerResposta(resposta);
    renderizarLista();
    atualizarResumo();
  } catch (erro) {
    mostrarAlerta(erro.message);
  }
}

async function criarLancamento(dados) {
  const resposta = await apiRequest("/api/lancamentos", {
    method: "POST",
    body: JSON.stringify(dados),
  });
  return lerResposta(resposta);
}

async function atualizarLancamento(id, dados) {
  const resposta = await apiRequest(`/api/lancamentos/${id}`, {
    method: "PUT",
    body: JSON.stringify(dados),
  });
  return lerResposta(resposta);
}

async function removerLancamento(id) {
  try {
    await apiRequest(`/api/lancamentos/${id}`, { method: "DELETE" });
    if (idEmEdicao === id) {
      limparFormulario();
    }
    await carregarLancamentos();
  } catch (erro) {
    mostrarAlerta(erro.message);
  }
}

// ===== Edicao =====
function iniciarEdicao(id) {
  const lancamento = lancamentos.find((item) => item.id === id);
  if (!lancamento) return;

  idEmEdicao = id;
  campoDescricao.value = lancamento.descricao;
  campoValor.value = Number(lancamento.valor);
  campoCategoria.value = lancamento.categoria;
  campoTipo.value = lancamento.tipo;

  btnSubmit.textContent = "Salvar alterações";
  btnCancelar.classList.remove("d-none");
  esconderAlerta();
  campoDescricao.focus();
}

btnCancelar.addEventListener("click", limparFormulario);

// ===== Submit (cria ou atualiza) =====
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  esconderAlerta();

  if (!validarCampos()) {
    mostrarAlerta("Preencha todos os campos corretamente antes de salvar.");
    return;
  }

  const dados = {
    descricao: campoDescricao.value.trim(),
    valor: parseFloat(campoValor.value),
    categoria: campoCategoria.value,
    tipo: campoTipo.value,
  };

  try {
    if (idEmEdicao) {
      await atualizarLancamento(idEmEdicao, dados);
    } else {
      await criarLancamento(dados);
    }
    limparFormulario();
    await carregarLancamentos();
  } catch (erro) {
    mostrarAlerta(erro.message);
  }
});

[campoDescricao, campoValor, campoCategoria, campoTipo].forEach((campo) => {
  campo.addEventListener("input", esconderAlerta);
});

// Carrega os lancamentos ao abrir a pagina.
carregarLancamentos();
