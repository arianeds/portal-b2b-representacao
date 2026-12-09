let representadas = [];
let produtos = [];
let clientes = [];
let clienteAtual = null;
let marcaAtual = null;
const carrinhos = {};

const formatarReais = valor => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const formatarPercentual = valor => valor.toLocaleString("pt-BR") + "%";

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
  mostrarRepresentadas();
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
      item.textContent = rep.nome;
      item.style.color = rep.cor;
      item.addEventListener("click", () => mostrarProdutos(rep));
      lista.appendChild(item);
    });
}

function mostrarProdutos(rep) {
  marcaAtual = rep;
  document.getElementById("aviso-envio").hidden = true;
  const desconto = descontoDa(rep.id);
  document.getElementById("titulo-produtos").textContent = "Produtos " + rep.nome;
  const corpo = document.getElementById("corpo-produtos");
  corpo.innerHTML = "";
  produtos
    .filter(p => p.representada_id === rep.id)
    .forEach(p => {
      const linha = document.createElement("tr");
      linha.innerHTML = `<td>${p.codigo}</td><td>${p.nome}</td><td>${formatarReais(p.preco_tabela)}</td><td>${formatarPercentual(desconto)}</td><td><strong>${formatarReais(precoCliente(p))}</strong></td><td>${formatarPercentual(p.ipi)}</td><td>${p.multiplo}</td><td></td>`;
      const campo = document.createElement("input");
      campo.type = "number";
      campo.min = p.multiplo;
      campo.step = p.multiplo;
      campo.className = "campo-qtd";
      const botao = document.createElement("button");
      botao.textContent = "Adicionar";
      botao.addEventListener("click", () => adicionar(p, campo));
      linha.lastElementChild.append(campo, botao);
      corpo.appendChild(linha);
    });
  document.getElementById("secao-produtos").hidden = false;
  mostrarCarrinho();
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
}

function enviar() {
  carrinhos[marcaAtual.id] = {};
  mostrarCarrinho();
  const aviso = document.getElementById("aviso-envio");
  aviso.textContent = `Orçamento de ${marcaAtual.nome} enviado ao representante.`;
  aviso.hidden = false;
}

document.getElementById("form-login").addEventListener("submit", entrar);
document.getElementById("botao-sair").addEventListener("click", sair);
document.getElementById("botao-enviar").addEventListener("click", enviar);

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