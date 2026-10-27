"""Reanálise ponderada v1.0.0 de notas preservadas, sem homologação humana.

Não substitui a calculadora formal v1.1 nem reexecuta o navegador.
"""
import argparse
from collections import Counter
from decimal import Decimal, InvalidOperation, localcontext
from fractions import Fraction
import csv
import hashlib
import json
from pathlib import Path
import sys


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def number(value):
    if isinstance(value, bool) or not isinstance(value, (str, int, float)):
        raise ValueError("Número inválido")
    try:
        d = Decimal(str(value))
    except InvalidOperation as e:
        raise ValueError("Número inválido") from e
    if not d.is_finite():
        raise ValueError("Número não finito")
    return Fraction(d)


def text(value):
    return str(value.numerator) if value.denominator == 1 else str(value.numerator) + "/" + str(value.denominator)


def decimal(value):
    with localcontext() as context:
        context.prec = 50
        return str(Decimal(value.numerator) / Decimal(value.denominator))


def unique(rows, label):
    if not isinstance(rows, list) or len(rows) != 66:
        raise ValueError(label + ": cobertura deve conter 66 IDs")
    ids = [r.get("id") for r in rows]
    if any(not isinstance(x, str) or not x or x != x.strip() for x in ids):
        raise ValueError(label + ": ID inválido")
    if len(set(ids)) != 66:
        raise ValueError(label + ": IDs duplicados")
    return {r["id"]: r for r in rows}


def nota(a, b):
    allowed = ("PASSOU", "FALHOU", "NAO_COMPROVADO")
    if a.get("status") not in allowed or b.get("status") not in allowed:
        raise ValueError("Subaceites inválidos")
    if a["status"] != "PASSOU" or b["status"] == "NAO_COMPROVADO":
        return Fraction(0)
    if b["status"] == "PASSOU":
        return Fraction(1)
    if b.get("falha_observada") is not True:
        raise ValueError("Meia nota exige falha documentada em B")
    return Fraction(1, 2)


def recalcular(inventory, original, config):
    inv = unique(inventory, "Inventário")
    weights = unique(config.get("criterios"), "Pesos")
    results = unique(original.get("resultados"), "Notas originais")
    if set(inv) != set(weights) or set(inv) != set(results):
        raise ValueError("IDs ausentes ou extras; cobertura integral obrigatória")
    if original.get("N") != 66:
        raise ValueError("Denominador original inválido")
    for key in ("schema", "versao", "situacao", "justificativa", "configurada_em"):
        if not isinstance(config.get(key), str) or not config[key].strip():
            raise ValueError("Configuração explícita obrigatória: " + key)
    if config["schema"] != "edi-pesos-1.0":
        raise ValueError("Schema de pesos incompatível")
    if type(config.get("aprovado")) is not bool:
        raise ValueError("Situação de aprovação deve ser explícita")
    if config.get("definida_apos_conhecer_resultados") is not True:
        raise ValueError("Reanálise deve declarar conhecimento dos resultados anteriores")
    if config["aprovado"] and not config.get("evidencia_aprovacao"):
        raise ValueError("Aprovação sem evidência")
    parsed = {}
    for rid, row in inv.items():
        if row.get("criticidade") not in ("CRITICO", "NORMAL"):
            raise ValueError("Classificação original inválida")
        if weights[rid].get("criticidade") != row["criticidade"] or results[rid].get("criticidade") != row["criticidade"]:
            raise ValueError("Criticidade foi alterada: " + rid)
        weight = number(weights[rid].get("peso"))
        if weight <= 0:
            raise ValueError("Pesos devem ser estritamente positivos")
        parsed[rid] = weight
    denominator = sum(parsed.values(), Fraction(0))
    common = dict(schema="edi-reanalise-ponderada-1.0", versao_calculadora="1.0.0",
                  rodada_original=original.get("rodada"), versao_produto=original.get("versao_produto"),
                  instrumento_coleta=original.get("versao_instrumento"), N=66,
                  formula="100 * soma(peso_i * nota_i) / soma(peso_i)",
                  pesos_versao=config["versao"], pesos_situacao=config["situacao"],
                  pesos_aprovados=config["aprovado"], definida_apos_conhecer_resultados=True,
                  soma_pesos=text(denominator), homologado=False, conformidade_formal=None)
    valid = (original.get("execucao_iniciada") is True and original.get("subaceites_executados") == 132
             and original.get("insumos_inalterados") is True and original.get("erro_global") is None)
    if not valid:
        return dict(**common, situacao="SEM_MEDICAO_VALIDA", soma_pontos_ponderados=None,
                    C_ponderado=None, C_simples=None, limiar_numerico_85=None,
                    criticos_com_zero=None, barreira_criticos_satisfeita=None, resultados=[])
    rows = []
    for rid, row in inv.items():
        record = results[rid]
        score = nota(record["A"], record["B"])
        if number(record.get("nota")) != score:
            raise ValueError("Nota preservada diverge dos subaceites: " + rid)
        rows.append(dict(id=rid, criticidade=row["criticidade"], peso=text(parsed[rid]),
                         nota=decimal(score), pontos_ponderados=text(parsed[rid] * score)))
    total = sum((number(x["nota"]) for x in rows), Fraction(0))
    weighted = sum((parsed[x["id"]] * number(x["nota"]) for x in rows), Fraction(0))
    pct = 100 * weighted / denominator
    critical = [x["id"] for x in rows if x["criticidade"] == "CRITICO" and x["nota"] == "0"]
    return dict(**common, situacao="REANALISE_EXPLORATORIA" if config["aprovado"] else "SIMULACAO_SEM_APROVACAO",
                soma_notas=text(total), soma_pontos_ponderados=text(weighted),
                C_ponderado=decimal(pct), C_ponderado_fracao=text(pct),
                C_simples=decimal(100 * total / 66),
                limiar_numerico_85=(100 * weighted >= 85 * denominator),
                criticos_com_zero=critical, barreira_criticos_satisfeita=not critical,
                distribuicao_criticidade=dict(Counter(r["criticidade"] for r in inv.values())),
                resultados=rows,
                limite="Reanálise das notas originais; não altera A/B, não é nova execução de navegador nem homologação.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("inventario", "resultado", "pesos", "saida"):
        parser.add_argument("--" + name, required=True, type=Path)
    args = parser.parse_args()
    try:
        if args.saida.exists():
            raise ValueError("Saída já existe; preservar resultados anteriores")
        with args.inventario.open(encoding="utf-8-sig", newline="") as stream:
            inventory = list(csv.DictReader(stream))
        config = json.loads(args.pesos.read_text(encoding="utf-8"))
        if config.get("inventario_sha256") != sha(args.inventario):
            raise ValueError("Hash do inventário diverge da configuração")
        original = json.loads(args.resultado.read_text(encoding="utf-8"))
        output = recalcular(inventory, original, config)
        output["proveniencia_sha256"] = dict(inventario=sha(args.inventario), pesos=sha(args.pesos),
                                             resultado_original=sha(args.resultado), calculadora=sha(__file__))
        with args.saida.open("x", encoding="utf-8") as stream:
            json.dump(output, stream, ensure_ascii=False, indent=2)
    except (OSError, ValueError, KeyError, TypeError) as e:
        print("REANÁLISE INVÁLIDA: " + str(e), file=sys.stderr)
        return 2
    print(json.dumps({k:v for k,v in output.items() if k != "resultados"}, ensure_ascii=True))
    return 0 if output["pesos_aprovados"] and output["limiar_numerico_85"] and output["barreira_criticos_satisfeita"] else 1


if __name__ == "__main__":
    sys.exit(main())
