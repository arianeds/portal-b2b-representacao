import json
from pathlib import Path

PASTA_DADOS = Path(__file__).resolve().parent.parent / "dados"

representadas = [
    {"id": 1, "nome": "Alfa Ferragens", "cor": "#00875F"},
    {"id": 2, "nome": "Beta Porcelanato", "cor": "#1F6FEB"},
    {"id": 3, "nome": "Gama Fechaduras", "cor": "#D97706"},
]

PASTA_DADOS.mkdir(exist_ok=True)
arquivo = PASTA_DADOS / "representadas.json"
arquivo.write_text(json.dumps(representadas, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"{len(representadas)} representadas gravadas em {arquivo}")