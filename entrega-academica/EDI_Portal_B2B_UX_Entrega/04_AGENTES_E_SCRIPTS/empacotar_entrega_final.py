"""Gera matriz, manifesto e ZIP final com conferência dos bytes arquivados."""
from pathlib import Path
from datetime import datetime, timezone
import csv
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA"
ARCHIVE = ROOT.parents[1] / "Portal_B2B_Entrega_Final_1_2_5_Ponderada.zip"


def sha(p):
    with p.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def read(p):
    return json.loads(p.read_text(encoding="utf-8"))


def main():
    assert not ARCHIVE.exists(), "Não sobrescrever pacote já criado"
    inventory_path = ROOT / "03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv"
    with inventory_path.open(encoding="utf-8-sig", newline="") as stream:
        inv = list(csv.DictReader(stream))
    round_dir = ROOT / "07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/evidencias-66/avaliacao66-2026-10-26T12-25-13-533Z"
    original = read(round_dir / "RESULTADO_66.json")
    assert original["subaceites_executados"] == 132 and original["insumos_inalterados"]
    for rel, expected in original["baseline_anterior_execucao"]["sha256"].items():
        assert sha(ROOT / "07_IMPLEMENTACAO_E_EVIDENCIAS/frontend" / rel) == expected, rel
    proofs = read(round_dir / "MANIFESTO_PROVAS.json")
    for item in proofs["arquivos"]:
        assert sha(round_dir / item["arquivo"]) == item["sha256"], item["arquivo"]
    equal = read(OUT / "ponderada-v1/RESULTADO_PONDERADO_IGUAL.json")
    proposal = read(OUT / "ponderada-v1/SIMULACAO_PONDERADA_CRITICOS_2.json")
    assert equal["C_ponderado_fracao"] == "2900/33"
    assert proposal["C_ponderado_fracao"] == "6900/79"
    assert not proposal["pesos_aprovados"] and proposal["soma_pesos"] == "79"
    a = {r["id"]: r for r in original["resultados"]}
    b = {r["id"]: r for r in equal["resultados"]}
    c = {r["id"]: r for r in proposal["resultados"]}
    assert len(a) == len(b) == len(c) == len(inv) == 66
    matrix = []
    for r in inv:
        rid = r["id"]
        assert a[rid]["criticidade"] == b[rid]["criticidade"] == c[rid]["criticidade"] == r["criticidade"]
        matrix.append(dict(id=rid, criticidade=r["criticidade"], nota_original=a[rid]["nota"],
            A=a[rid]["A"]["status"], B=a[rid]["B"]["status"],
            peso_documentado=b[rid]["peso"], pontos_documentados=b[rid]["pontos_ponderados"],
            peso_proposto=c[rid]["peso"], pontos_propostos=c[rid]["pontos_ponderados"],
            situacao_proposta="PENDENTE_CONFIRMACAO", prova_A=(round_dir.relative_to(ROOT) / (rid+"-A")).as_posix(),
            prova_B=(round_dir.relative_to(ROOT) / (rid+"-B")).as_posix()))
    with (OUT / "MATRIZ_PONDERADA_66.csv").open("w", encoding="utf-8-sig", newline="") as stream:
        w = csv.DictWriter(stream, fieldnames=list(matrix[0]), delimiter=";")
        w.writeheader()
        w.writerows(matrix)
    pptx = OUT / "apresentacao/entrega/Portal_B2B_Reanalise_Ponderada_1_0_0.pptx"
    receipt = read(OUT / "apresentacao/fontes-ponderada/VALIDACAO_SLIDES.json")
    assert sha(pptx) == receipt["finalSha256"]
    assert receipt["packageIntegrity"]["finding_count"] == receipt["presentationLayout"]["finding_count"] == 0
    assert receipt["firstPartyImport"]["passed"]
    note = """# Pareceres técnicos de agentes

Revisões somente técnicas, sem QA humano ou homologação.

- Investigator: localizou risco de foco no menu fechado/aberto; parent confirmou duas falhas no Chromium em verificacao-1-2-3-browser.
- Reviewer: identificou P2 no reparo intermediário, Escape consumido pelo menu durante confirmação. Parent reproduziu em revisao-confirmacao-antes. Produto 1.2.5 passou no teste novo dentro da execução final.
- Reviewer após reparo de Escape: zero novos achados concretos na leitura delimitada.
- Revisão da calculadora ponderada pelo preset reviewer não iniciou por capacidade do modelo. Investigator disponível realizou checagem estática: nenhum defeito concreto em fórmula, Fractions, cobertura, pesos, meia nota e bloqueio. Dezesseis testes executados pelo parent passaram.

Exportação PPTX retornou código de processo 1 mesmo com recibo final emitido. A entrega foi conferida por existência, SHA256 igual ao recibo, integridade, layout, importação e inspeção visual. Não foi alegada validação nativa em PowerPoint.
"""
    (OUT / "REVISAO_TECNICA_AGENTES.md").write_text(note, encoding="utf-8")
    guide = """# Entrega final - Portal B2B UX

Produto demonstrável 1.2.5, instrumento de coleta 2.0.1 e reanálise ponderada 1.0.0.

1. Leia RELATORIO_REANALISE_PONDERADA.md e seu PDF em PDF/REANALISE_PONDERADA_1_0_0.
2. Use os slides ponderados: PPTX em 07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA/apresentacao/entrega/Portal_B2B_Reanalise_Ponderada_1_0_0.pptx; PDF em PDF/REANALISE_PONDERADA_1_0_0/Slides_Reanalise_Ponderada_1_0_0.pdf.
3. Demonstre 07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/Portal_B2B_Demonstracao.html. Estado em memória; reload limpa dados.
4. Reanálise sem navegador: execute python EXECUTAR_REANALISE_PONDERADA.py a partir de frontend.
5. Os quatro artefatos acadêmicos Markdown permanecem em 01_ENTREGAS_EDI. PDF não substitui o modelo Markdown.

Média simples histórica e ponderada com pesos iguais documentados: 58/66 = 87,878787...%. Simulação CRITICO2/NORMAL1: 69/79 = 87,341772...%, pendente de confirmação e definida após conhecer resultados. Críticos GLB-09/10 continuam com zero. Sem homologação formal, QA humano, aceite docente ou conformidade global.

As novas provas completas estão no pacote, com 609 hashes da rodada final conferidos. O anexo histórico citado nos documentos recebidos não estava disponível; não é necessário para inspecionar a nova rodada, mas continua pendente para a auditoria integral daquela rodada antiga.

MANIFESTO_PACOTE_SHA256.json e MANIFESTO_PACOTE.sha256 listam os bytes incluídos. node_modules, caches Python e ZIPs internos duplicados de preparação/execução foram omitidos; os traces ZIP de cada prova foram mantidos. npm pode restaurar as dependências fixadas. PDFs e slides de versões anteriores foram preservados como históricos.
"""
    (ROOT / "ENTREGA_FINAL_LEIA.md").write_text(guide, encoding="utf-8")
    omitted = []
    files = []
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file():
            continue
        rel = p.relative_to(ROOT)
        if any(x in ("node_modules", "__pycache__", ".git") for x in rel.parts):
            continue
        if p.name in ("MANIFESTO_PACOTE_SHA256.json", "MANIFESTO_PACOTE.sha256"):
            continue
        duplicate = p.parent == OUT and (p.name.startswith("execucao-") or p.name.startswith("reanalise-")) and (p.name.endswith(".zip") or p.name.endswith(".zip.sha256"))
        if duplicate:
            omitted.append(rel.as_posix())
            continue
        files.append(p)
    rows = [dict(arquivo=p.relative_to(ROOT).as_posix(), bytes=p.stat().st_size, sha256=sha(p)) for p in files]
    manifest = ROOT / "MANIFESTO_PACOTE_SHA256.json"
    manifest.write_text(json.dumps(dict(gerado=datetime.now(timezone.utc).isoformat(), arquivos=rows,
        excluidos_duplicados=omitted, exclusoes_diretorios=["node_modules", "__pycache__", ".git"],
        nota="Manifestos não listam a si mesmos; todos os demais arquivos incluídos estão listados."), ensure_ascii=False, indent=2), encoding="utf-8")
    plain = ROOT / "MANIFESTO_PACOTE.sha256"
    plain.write_text("\n".join(x["sha256"] + "  " + x["arquivo"] for x in rows) + "\n", encoding="utf-8")
    files += [manifest, plain]
    with zipfile.ZipFile(ARCHIVE, "x", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for p in files:
            z.write(p, (Path(ROOT.name) / p.relative_to(ROOT)).as_posix())
    with zipfile.ZipFile(ARCHIVE) as z:
        assert z.testzip() is None
        assert len(z.infolist()) == len(files)
        for p in files:
            name = (Path(ROOT.name) / p.relative_to(ROOT)).as_posix()
            with z.open(name) as stream:
                assert hashlib.file_digest(stream, "sha256").hexdigest() == sha(p), name
    archive_hash = sha(ARCHIVE)
    ARCHIVE.with_suffix(".zip.sha256").write_text(archive_hash + "  " + ARCHIVE.name + "\n", encoding="utf-8")
    final = dict(arquivo=str(ARCHIVE), bytes=ARCHIVE.stat().st_size, arquivos=len(files), sha256=archive_hash,
                 crc_verificado=True, hashes_todos_verificados=True, provas_finais_conferidas=len(proofs["arquivos"]),
                 produto="1.2.5", instrumento_coleta="2.0.1", reanalise="1.0.0",
                 simples_historico="2900/33", ponderado_pesos_iguais="2900/33", simulacao_criticos_2="6900/79",
                 pesos_proposta_aprovados=False, homologado=False)
    (ARCHIVE.parent / "VERIFICACAO_ENTREGA_FINAL.json").write_text(json.dumps(final, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(final, ensure_ascii=True))


if __name__ == "__main__":
    main()
