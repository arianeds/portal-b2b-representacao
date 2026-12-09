let representadas = [];
let produtos = [];
let clientes = [];
let clienteAtual = null;
let marcaAtual = null;
const carrinhos = {};

const formatarReais = valor => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const formatarPercentual = valor => valor.toLocaleString("pt-BR") + "%";

const iconeCaixa = `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5"/><path d="M12 12v9"/><path d="M12 12L4 7.5"/></svg>`;

function entrar(evento) {
  evento.preventDefault();
  const usuario = document.getElementById("usuario").value.trim();
  const senha = document.getElementById("senha").value;
  const cliente = clientes.find(c => c.usuario === usuario && c.senha === senha);
  if (!cliente) {
    document.getElementById("erro-login").textContent = "Usuário ou senha inválidos";
    return;
  }
  sessionStorage.setItem("clienteId", cliente.id);
  abrirPortal(cliente);
}

function abrirPortal(cliente) {
  clienteAtual = cliente;
  document.getElementById("tela-login").hidden = true;
  document.getElementById("tela-portal").hidden = false;
  document.getElementById("nome-cliente").textContent = cliente.nome;
  document.getElementById("iniciais-cliente").textContent = cliente.nome
    .split(" ")
    .slice(0, 2)
    .map(parte => parte[0])
    .join("")
    .toUpperCase();
  mostrarRepresentadas();
  atualizarContador();
}

function sair() {
  sessionStorage.removeItem("clienteId");
  location.reload();
}

function descontoDa(repId) {
  return clienteAtual.liberacoes.find(l => l.representada_id === repId).desconto;
}

function precoCliente(p) {
  return p.preco_tabela * (1 - descontoDa(p.representada_id) / 100);
}

function precoComImpostos(p) {
  return precoCliente(p) * (1 + p.ipi / 100) * (1 + p.st / 100);
}

function ajustarAoMultiplo(quantidade, multiplo) {
  return Math.ceil(quantidade / multiplo) * multiplo;
}

function mostrarRepresentadas() {
  const lista = document.getElementById("lista-representadas");
  lista.innerHTML = "";
  representadas
    .filter(rep => clienteAtual.liberacoes.some(l => l.representada_id === rep.id))
    .forEach(rep => {
      const item = document.createElement("li");
      item.className = "marca";
      item.dataset.id = rep.id;
      item.innerHTML = `<div class="sigla" style="color:${rep.cor}">${rep.nome.split(" ")[0].toUpperCase()}</div><div class="nome-marca">${rep.nome}</div>`;
      item.addEventListener("click", () => mostrarProdutos(rep));
      lista.appendChild(item);
    });
}

function mostrarProdutos(rep) {
  marcaAtual = rep;
  document.querySelectorAll(".marca").forEach(item => {
    item.classList.toggle("selecionada", Number(item.dataset.id) === rep.id);
  });
  document.getElementById("aviso-envio").hidden = true;
  document.getElementById("campo-busca").value = "";
  document.getElementById("secao-produtos").hidden = false;
  desenharProdutos();
  mostrarCarrinho();
}

function desenharProdutos() {
  const busca = document.getElementById("campo-busca").value.trim().toLowerCase();
  const lista = produtos
    .filter(p => p.representada_id === marcaAtual.id)
    .filter(p => p.codigo.includes(busca) || p.nome.toLowerCase().includes(busca));
  document.getElementById("contagem-produtos").textContent = `${lista.length} produtos`;
  const grade = document.getElementById("grade-produtos");
  grade.innerHTML = "";
  lista.forEach(p => {
    const cartao = document.createElement("div");
    cartao.className = "cartao-produto";
    cartao.innerHTML = `
      <div class="foto"><img src="img/produtos/${p.codigo}.svg" alt="${p.nome}"></div>
      <div class="info">
        <div class="marca-codigo" style="color:${marcaAtual.cor}">${marcaAtual.nome} · ${p.codigo}</div>
        <div class="nome-produto">${p.nome}</div>
        <div class="preco-tabela">${formatarReais(p.preco_tabela)}</div>
        <div class="preco-cliente">${formatarReais(precoCliente(p))}</div>
        <div class="impostos">IPI ${formatarPercentual(p.ipi)} · ST ${formatarPercentual(p.st)} · múlt. ${p.multiplo}</div>
        <div class="comprar"></div>
      </div>`;
    const campo = document.createElement("input");
    campo.type = "number";
    campo.min = p.multiplo;
    campo.step = p.multiplo;
    campo.className = "campo-qtd";
    const botao = document.createElement("button");
    botao.textContent = "Adicionar";
    botao.addEventListener("click", () => adicionar(p, campo));
    cartao.querySelector(".comprar").append(campo, botao);
    grade.appendChild(cartao);
  });
}

function adicionar(p, campo) {
  const digitado = Number(campo.value);
  if (!digitado || digitado <= 0) return;
  const quantidade = ajustarAoMultiplo(digitado, p.multiplo);
  const carrinho = carrinhos[p.representada_id] ||= {};
  carrinho[p.codigo] = (carrinho[p.codigo] || 0) + quantidade;
  campo.value = "";
  document.getElementById("aviso-envio").hidden = true;
  mostrarCarrinho();
}

function remover(codigo) {
  delete carrinhos[marcaAtual.id][codigo];
  mostrarCarrinho();
}

function atualizarContador() {
  const itens = Object.values(carrinhos).reduce((soma, carrinho) => soma + Object.keys(carrinho).length, 0);
  document.getElementById("contador-orcamento").textContent = itens;
}

function mostrarCarrinho() {
  const carrinho = carrinhos[marcaAtual.id] || {};
  const corpo = document.getElementById("corpo-carrinho");
  corpo.innerHTML = "";
  let total = 0;
  Object.entries(carrinho).forEach(([codigo, quantidade]) => {
    const p = produtos.find(x => x.codigo === codigo);
    const subtotal = precoComImpostos(p) * quantidade;
    total += subtotal;
    const linha = document.createElement("tr");
    linha.innerHTML = `<td>${p.nome}</td><td>${quantidade}</td><td>${formatarReais(precoCliente(p))}</td><td>${formatarPercentual(p.ipi)}</td><td>${formatarPercentual(p.st)}</td><td>${formatarReais(precoComImpostos(p))}</td><td>${formatarReais(subtotal)}</td><td></td>`;
    const botao = document.createElement("button");
    botao.textContent = "Remover";
    botao.addEventListener("click", () => remover(codigo));
    linha.lastElementChild.appendChild(botao);
    corpo.appendChild(linha);
  });
  document.getElementById("total-carrinho").textContent = formatarReais(total);
  document.getElementById("secao-carrinho").hidden = Object.keys(carrinho).length === 0;
  atualizarContador();
}

function enviar() {
  carrinhos[marcaAtual.id] = {};
  mostrarCarrinho();
  const aviso = document.getElementById("aviso-envio");
  aviso.textContent = `Orçamento de ${marcaAtual.nome} enviado ao representante.`;
  aviso.hidden = false;
}

function irParaOrcamento() {
  const secao = document.getElementById("secao-carrinho");
  if (!secao.hidden) secao.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("form-login").addEventListener("submit", entrar);
document.getElementById("botao-sair").addEventListener("click", sair);
document.getElementById("botao-enviar").addEventListener("click", enviar);
document.getElementById("botao-orcamentos").addEventListener("click", irParaOrcamento);
document.getElementById("campo-busca").addEventListener("input", desenharProdutos);
document.getElementById("botao-olho").addEventListener("click", () => {
  const campo = document.getElementById("senha");
  campo.type = campo.type === "password" ? "text" : "password";
});

Promise.all([
  fetch("dados/representadas.json").then(r => r.json()),
  fetch("dados/produtos.json").then(r => r.json()),
  fetch("dados/clientes.json").then(r => r.json()),
]).then(([reps, prods, clis]) => {
  representadas = reps;
  produtos = prods;
  clientes = clis;
  const salvo = sessionStorage.getItem("clienteId");
  const cliente = clientes.find(c => String(c.id) === salvo);
  if (cliente) abrirPortal(cliente);
});