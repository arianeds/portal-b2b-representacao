import json
import random
from pathlib import Path

PASTA_DADOS = Path(__file__).resolve().parent.parent / "dados"

random.seed(42)

representadas = [
    {"id": 1, "nome": "Alfa Ferragens", "cor": "#00875F"},
    {"id": 2, "nome": "Beta Porcelanato", "cor": "#1F6FEB"},
    {"id": 3, "nome": "Gama Fechaduras", "cor": "#D97706"},
]

itens_por_marca = {
    1: ["Dobradiça 3\"", "Puxador Alumínio", "Parafuso Sextavado", "Cantoneira Reforçada", "Trinco Fio Redondo", "Corrente Galvanizada"],
    2: ["Porcelanato Polido 60x60", "Porcelanato Acetinado 80x80", "Rodapé Cerâmico", "Revestimento Parede 30x60", "Porcelanato Madeira 20x120", "Argamassa AC-III"],
    3: ["Fechadura Externa", "Fechadura Banheiro", "Cadeado 40mm", "Fechadura Digital", "Cilindro Reforçado", "Tetra Chave Avulsa"],
}

produtos = []
codigo = 1000
for rep in representadas:
    for nome in itens_por_marca[rep["id"]]:
        codigo += 1
        produtos.append({
            "codigo": str(codigo),
            "representada_id": rep["id"],
            "nome": nome,
            "preco_tabela": round(random.uniform(5, 400), 2),
            "ipi": random.choice([0, 5, 6.5, 10]),
            "st": random.choice([0, 0, 7.8]),
            "multiplo": random.choice([1, 1, 6, 12]),
        })

clientes = [
    {
        "id": 1,
        "nome": "Loja Exemplo Materiais",
        "usuario": "loja1",
        "senha": "demo123",
        "liberacoes": [
            {"representada_id": 1, "desconto": 10},
            {"representada_id": 2, "desconto": 5},
        ],
    },
    {
        "id": 2,
        "nome": "Casa Modelo Construção",
        "usuario": "loja2",
        "senha": "demo123",
        "liberacoes": [
            {"representada_id": 2, "desconto": 12},
            {"representada_id": 3, "desconto": 8},
        ],
    },
    {
        "id": 3,
        "nome": "Depósito Fictício Ltda",
        "usuario": "loja3",
        "senha": "demo123",
        "liberacoes": [
            {"representada_id": 1, "desconto": 15},
            {"representada_id": 2, "desconto": 15},
            {"representada_id": 3, "desconto": 15},
        ],
    },
]

PASTA_DADOS.mkdir(exist_ok=True)

def gravar(nome_arquivo, dados):
    arquivo = PASTA_DADOS / nome_arquivo
    arquivo.write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(dados)} registros gravados em {arquivo}")

gravar("representadas.json", representadas)
gravar("produtos.json", produtos)
gravar("clientes.json", clientes)