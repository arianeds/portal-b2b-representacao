let representadas = [];
let produtos = [];
let clientes = [];
let clienteAtual = null;

const formatarReais = valor => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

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
  const desconto = descontoDa(rep.id);
  document.getElementById("titulo-produtos").textContent = "Produtos " + rep.nome;
  const corpo = document.getElementById("corpo-produtos");
  corpo.innerHTML = "";
  produtos
    .filter(p => p.representada_id === rep.id)
    .forEach(p => {
      const seuPreco = p.preco_tabela * (1 - desconto / 100);
      const linha = document.createElement("tr");
      linha.innerHTML = `<td>${p.codigo}</td><td>${p.nome}</td><td>${formatarReais(p.preco_tabela)}</td><td>${desconto}%</td><td><strong>${formatarReais(seuPreco)}</strong></td><td>${p.ipi}%</td><td>${p.multiplo}</td>`;
      corpo.appendChild(linha);
    });
  document.getElementById("secao-produtos").hidden = false;
}

document.getElementById("form-login").addEventListener("submit", entrar);
document.getElementById("botao-sair").addEventListener("click", sair);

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