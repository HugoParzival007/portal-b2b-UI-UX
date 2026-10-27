"""Reanalisa a rodada completa mais recente, sem iniciar navegador.

Uso: python EXECUTAR_REANALISE_PONDERADA.py
0 não significa homologação; 1 indica proposta/prova pendente; 2 impedimento.
"""
from pathlib import Path
from datetime import datetime, timezone
import hashlib
import json
import os
import subprocess
import sys
import zipfile

FRONT = Path(__file__).resolve().parent
ROOT = FRONT.parents[1]
OUT = FRONT.parent / "CONTINUIDADE_AUTONOMA" / ("reanalise-" + datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ"))


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main():
    OUT.mkdir(parents=True, exist_ok=False)
    status = 2
    summary = dict(navegador_reexecutado=False, etapas=[])
    try:
        candidates = sorted((FRONT / "evidencias-66").glob("*/RESULTADO_66.json"), reverse=True)
        valid = [(p, json.loads(p.read_text(encoding="utf-8"))) for p in candidates]
        source, data = next((p, d) for p, d in valid if d.get("execucao_iniciada") is True and d.get("subaceites_executados") == 132 and d.get("insumos_inalterados") is True and d.get("erro_global") is None)
        for rel, expected in data["baseline_anterior_execucao"]["sha256"].items():
            if sha(FRONT / rel) != expected:
                raise ValueError("Fonte atual difere da rodada mais recente: " + rel)
        proofs = json.loads((source.parent / "MANIFESTO_PROVAS.json").read_text(encoding="utf-8"))
        for item in proofs["arquivos"]:
            if sha(source.parent / item["arquivo"]) != item["sha256"]:
                raise ValueError("Prova ausente/divergente: " + item["arquivo"])
        summary.update(rodada=data["rodada"], resultado_original_sha256=sha(source), arquivos_prova_conferidos=len(proofs["arquivos"]))
        env = dict(os.environ, PYTHONUTF8="1", PYTHONIOENCODING="utf-8")
        commands = [("testes", [sys.executable, str(ROOT / "04_AGENTES_E_SCRIPTS/testar_calculadora_ponderada.py")], (0,))]
        for name, config in [("pesos-iguais", "10_PESOS_IGUAIS_1_0_0.json"), ("proposta-criticos-2", "11_PROPOSTA_PESOS_CRITICOS_1_0_0.json")]:
            commands.append((name, [sys.executable, str(ROOT / "04_AGENTES_E_SCRIPTS/calcular_conformidade_ponderada.py"),
                 "--inventario", str(ROOT / "03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv"),
                 "--resultado", str(source), "--pesos", str(ROOT / "03_EXPERIMENTO" / config),
                 "--saida", str(OUT / (name + ".json"))], (0, 1)))
        status = 0
        for name, command, allowed in commands:
            with (OUT / (name + ".log")).open("wb") as stream:
                p = subprocess.run(command, cwd=ROOT, env=env, stdout=stream, stderr=subprocess.STDOUT, timeout=30)
            summary["etapas"].append(dict(etapa=name, comando=command, codigo=p.returncode))
            if p.returncode not in allowed:
                raise ValueError(name + ": código " + str(p.returncode))
            status = max(status, p.returncode)
    except (OSError, ValueError, KeyError, TypeError, StopIteration, subprocess.TimeoutExpired) as e:
        status = 2
        summary["erro"] = str(e)
    summary["codigo_final"] = status
    (OUT / "EXECUCAO.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    manifest = dict(arquivos=[dict(arquivo=p.name, sha256=sha(p)) for p in sorted(OUT.iterdir()) if p.is_file()])
    (OUT / "MANIFESTO.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    archive = OUT.with_suffix(".zip")
    with zipfile.ZipFile(archive, "x", zipfile.ZIP_DEFLATED) as z:
        for p in OUT.iterdir():
            z.write(p, p.name)
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None
        assert all(hashlib.sha256(z.read(x["arquivo"])).hexdigest() == x["sha256"] for x in manifest["arquivos"])
    archive.with_suffix(".zip.sha256").write_text(sha(archive) + "  " + archive.name + "\n", encoding="utf-8")
    print(json.dumps(dict(out=str(OUT), codigo=status, navegador_reexecutado=False)))
    return status


if __name__ == "__main__":
    sys.exit(main())
