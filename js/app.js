let representadas = [];
let produtos = [];

const formatarReais = valor => valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function mostrarRepresentadas() {
  const lista = document.getElementById("lista-representadas");
  representadas.forEach(rep => {
    const item = document.createElement("li");
    item.textContent = rep.nome;
    item.style.color = rep.cor;
    item.addEventListener("click", () => mostrarProdutos(rep));
    lista.appendChild(item);
  });
}

function mostrarProdutos(rep) {
  document.getElementById("titulo-produtos").textContent = "Produtos " + rep.nome;
  const corpo = document.getElementById("corpo-produtos");
  corpo.innerHTML = "";
  produtos
    .filter(p => p.representada_id === rep.id)
    .forEach(p => {
      const linha = document.createElement("tr");
      linha.innerHTML = `<td>${p.codigo}</td><td>${p.nome}</td><td>${formatarReais(p.preco_tabela)}</td><td>${p.ipi}%</td><td>${p.multiplo}</td>`;
      corpo.appendChild(linha);
    });
  document.getElementById("secao-produtos").hidden = false;
}

Promise.all([
  fetch("dados/representadas.json").then(r => r.json()),
  fetch("dados/produtos.json").then(r => r.json()),
]).then(([reps, prods]) => {
  representadas = reps;
  produtos = prods;
  mostrarRepresentadas();
});