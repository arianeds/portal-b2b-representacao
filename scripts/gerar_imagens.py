import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PASTA_SAIDA = RAIZ / "img" / "produtos"

COR_CLARA = {1: "#34d399", 2: "#60a5fa", 3: "#fbbf24"}


def piso(n):
    passo = 120 / n
    linhas = "".join(
        f'<line x1="{140 + passo * i:.0f}" y1="90" x2="{140 + passo * i:.0f}" y2="210"/>'
        f'<line x1="140" y1="{90 + passo * i:.0f}" x2="260" y2="{90 + passo * i:.0f}"/>'
        for i in range(1, n)
    )
    return f'<rect x="140" y="90" width="120" height="120" rx="6"/>{linhas}'


ICONES = {
    "1001": '<rect x="150" y="95" width="44" height="110" rx="6"/><rect x="206" y="95" width="44" height="110" rx="6"/><line x1="200" y1="88" x2="200" y2="212"/><circle cx="172" cy="125" r="5"/><circle cx="172" cy="175" r="5"/><circle cx="228" cy="125" r="5"/><circle cx="228" cy="175" r="5"/>',
    "1002": '<path d="M140 185v-45a10 10 0 0 1 10-10h100a10 10 0 0 1 10 10v45"/><line x1="125" y1="185" x2="155" y2="185"/><line x1="245" y1="185" x2="275" y2="185"/>',
    "1003": '<rect x="165" y="80" width="70" height="30" rx="4"/><rect x="185" y="110" width="30" height="110"/>' + "".join(f'<line x1="185" y1="{y}" x2="215" y2="{y + 8}"/>' for y in range(122, 210, 16)),
    "1004": '<path d="M150 90v120h110v-36h-74v-84z"/><circle cx="168" cy="115" r="6"/><circle cx="168" cy="155" r="6"/><circle cx="215" cy="192" r="6"/><circle cx="245" cy="192" r="6"/>',
    "1005": '<rect x="130" y="115" width="90" height="70" rx="8"/><rect x="220" y="137" width="60" height="26" rx="6"/><circle cx="175" cy="150" r="12"/>',
    "1006": '<rect x="110" y="125" width="80" height="50" rx="25"/><rect x="160" y="125" width="80" height="50" rx="25"/><rect x="210" y="125" width="80" height="50" rx="25"/>',
    "1007": piso(2),
    "1008": piso(3),
    "1009": '<rect x="130" y="80" width="140" height="140"/><rect x="130" y="180" width="140" height="40"/><line x1="110" y1="220" x2="290" y2="220"/>',
    "1010": '<rect x="130" y="90" width="140" height="120"/><line x1="130" y1="130" x2="270" y2="130"/><line x1="130" y1="170" x2="270" y2="170"/><line x1="200" y1="90" x2="200" y2="130"/><line x1="165" y1="130" x2="165" y2="170"/><line x1="235" y1="130" x2="235" y2="170"/><line x1="200" y1="170" x2="200" y2="210"/>',
    "1011": '<rect x="120" y="100" width="160" height="30" rx="4"/><rect x="120" y="140" width="160" height="30" rx="4"/><rect x="120" y="180" width="160" height="30" rx="4"/><line x1="140" y1="115" x2="190" y2="115"/><line x1="200" y1="155" x2="260" y2="155"/><line x1="150" y1="195" x2="210" y2="195"/>',
    "1012": '<path d="M150 95h100l12 115h-124z"/><line x1="152" y1="112" x2="248" y2="112"/><rect x="170" y="140" width="60" height="40" rx="4"/>',
    "1013": '<rect x="170" y="80" width="60" height="140" rx="12"/><line x1="200" y1="120" x2="275" y2="120"/><circle cx="200" cy="120" r="10"/><circle cx="200" cy="175" r="8"/><line x1="200" y1="183" x2="200" y2="195"/>',
    "1014": '<rect x="170" y="80" width="60" height="140" rx="12"/><line x1="200" y1="120" x2="275" y2="120"/><circle cx="200" cy="120" r="10"/><circle cx="200" cy="178" r="12"/><line x1="192" y1="178" x2="208" y2="178"/>',
    "1015": '<rect x="148" y="140" width="104" height="80" rx="10"/><path d="M168 140v-28a32 32 0 0 1 64 0v28"/><circle cx="200" cy="175" r="8"/><line x1="200" y1="183" x2="200" y2="200"/>',
    "1016": '<rect x="160" y="75" width="80" height="150" rx="12"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="5"/>' for y in (105, 125, 145) for x in (182, 200, 218)) + '<line x1="200" y1="190" x2="270" y2="190"/>',
    "1017": '<path d="M175 100a25 25 0 0 1 50 0v40l10 60h-70l10-60z"/><circle cx="200" cy="100" r="10"/><line x1="200" y1="110" x2="200" y2="125"/>',
    "1018": '<circle cx="150" cy="150" r="30"/><circle cx="150" cy="150" r="10"/><line x1="180" y1="150" x2="285" y2="150"/><line x1="240" y1="150" x2="240" y2="172"/><line x1="265" y1="150" x2="265" y2="165"/>',
}


def desenhar(produto, representada):
    cor = representada["cor"]
    clara = COR_CLARA.get(representada["id"], "#38bdf8")
    icone = ICONES.get(produto["codigo"], '<rect x="150" y="100" width="100" height="100" rx="10"/>')
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
<rect width="400" height="300" fill="#0f1d33"/>
<circle cx="200" cy="150" r="105" fill="{cor}" opacity="0.14"/>
<circle cx="200" cy="150" r="70" fill="{cor}" opacity="0.14"/>
<g fill="none" stroke="{clara}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">{icone}</g>
<text x="380" y="280" fill="#7f93ad" font-size="15" font-family="Arial, sans-serif" text-anchor="end">{produto["codigo"]}</text>
</svg>
"""


representadas = json.loads((RAIZ / "dados" / "representadas.json").read_text(encoding="utf-8"))
produtos = json.loads((RAIZ / "dados" / "produtos.json").read_text(encoding="utf-8"))
por_id = {r["id"]: r for r in representadas}

PASTA_SAIDA.mkdir(parents=True, exist_ok=True)
for produto in produtos:
    arquivo = PASTA_SAIDA / f"{produto['codigo']}.svg"
    arquivo.write_text(desenhar(produto, por_id[produto["representada_id"]]), encoding="utf-8")

print(f"{len(produtos)} imagens gravadas em {PASTA_SAIDA}")