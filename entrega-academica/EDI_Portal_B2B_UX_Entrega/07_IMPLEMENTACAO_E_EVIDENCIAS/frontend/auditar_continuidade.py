"""Audita bytes disponíveis; não converte ausência de prova em aprovação."""
from pathlib import Path
import hashlib
import json
import sys

FRONT = Path(__file__).resolve().parent
ROUND = FRONT.parent / "AVALIACAO_66_REAL" / "rodada_2"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def audit():
    original = json.loads((ROUND / "RESULTADO_66.json").read_text(encoding="utf-8"))
    sources = []
    for name, expected in original["baseline_anterior_execucao"]["sha256"].items():
        p = FRONT / name
        actual = digest(p) if p.is_file() else None
        sources.append(dict(arquivo=name, esperado=expected, atual=actual,
                            estado="AUSENTE" if actual is None else
                            "IGUAL" if actual == expected else "DIVERGENTE"))
    manifest = json.loads((ROUND / "MANIFESTO_PROVAS.json").read_text(encoding="utf-8"))
    proofs = []
    for item in manifest["arquivos"]:
        p = ROUND / item["arquivo"]
        actual = digest(p) if p.is_file() else None
        proofs.append(dict(**item, atual=actual,
                          estado="AUSENTE" if actual is None else
                          "IGUAL" if actual == item["sha256"] else "DIVERGENTE"))
    rows = original["resultados"]
    assert len(rows) == len({x["id"] for x in rows}) == 66
    points = sum(x["nota"] for x in rows)
    assert points == original["resumo"]["pontos"]
    return dict(rodada_historica=original["rodada"], fontes=sources, provas=proofs,
                resumo=dict(fontes_iguais=sum(x["estado"] == "IGUAL" for x in sources),
                            fontes_ausentes=[x["arquivo"] for x in sources if x["estado"] == "AUSENTE"],
                            fontes_divergentes=[x["arquivo"] for x in sources if x["estado"] == "DIVERGENTE"],
                            provas_iguais=sum(x["estado"] == "IGUAL" for x in proofs),
                            provas_ausentes=sum(x["estado"] == "AUSENTE" for x in proofs),
                            provas_divergentes=[x["arquivo"] for x in proofs if x["estado"] == "DIVERGENTE"],
                            N=66, pontos_historicos=points, C_historico=100 * points / 66),
                limite="Conferência atual apenas dos bytes disponíveis; a conferência histórica de 609 arquivos não foi repetida integralmente.")


if __name__ == "__main__":
    data = audit()
    if len(sys.argv) > 1:
        target = Path(sys.argv[1])
        target.parent.mkdir(parents=True, exist_ok=True)
        with target.open("x", encoding="utf-8") as stream:
            json.dump(data, stream, ensure_ascii=False, indent=2)
    print(json.dumps(data["resumo"], ensure_ascii=True))
