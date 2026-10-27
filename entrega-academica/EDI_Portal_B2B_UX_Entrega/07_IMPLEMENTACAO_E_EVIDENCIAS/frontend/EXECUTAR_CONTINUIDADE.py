"""Pipeline local sem interação: testes, build, 66 IDs, provas e ZIP.

Uso: python EXECUTAR_CONTINUIDADE.py
Retorno: 0 sem pendências; 1 provas/falhas registradas; 2 infraestrutura.
Somente processos iniciados pelos scripts desta execução são encerrados.
"""
from pathlib import Path
import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
import shutil
import signal
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parent
STAMP = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
OUT = ROOT.parent / "CONTINUIDADE_AUTONOMA" / ("execucao-" + STAMP)
ENV = dict(os.environ, PYTHONUTF8="1", PYTHONIOENCODING="utf-8")
ENV["B2B_PYTHON"] = sys.executable


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def save(name, data):
    (OUT / name).write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--reutilizar-rodada", type=Path, help="Reutilizar somente rodada completa cujos hashes ainda coincidam")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=False)
    steps = []
    summary = dict(inicio=datetime.now(timezone.utc).isoformat(), etapas=steps,
                   qa_humano_independente=False, homologado=False, resultado=None)
    status = 2
    round_dir = None
    try:
        node = shutil.which("node")
        npm = shutil.which("npm.cmd" if os.name == "nt" else "npm")
        npx = shutil.which("npx.cmd" if os.name == "nt" else "npx")
        if not all([node, npm, npx]):
            raise RuntimeError("Node/npm/npx indisponíveis no PATH")

        def run(name, command, accepted=(0,), timeout=300):
            with (OUT / (name + ".log")).open("wb") as stream:
                try:
                    options = dict(creationflags=subprocess.CREATE_NEW_PROCESS_GROUP) if os.name == "nt" else dict(start_new_session=True)
                    p = subprocess.Popen(command, cwd=ROOT, env=ENV, stdout=stream,
                                         stderr=subprocess.STDOUT, **options)
                    code = p.wait(timeout=timeout)
                except subprocess.TimeoutExpired:
                    # Somente a árvore do processo criado nesta etapa.
                    if p.poll() is None:
                        if os.name == "nt":
                            subprocess.run(["taskkill", "/PID", str(p.pid), "/T", "/F"],
                                           stdout=stream, stderr=subprocess.STDOUT, timeout=15)
                        else:
                            os.killpg(p.pid, signal.SIGKILL)
                        p.wait(timeout=15)
                    code = 124
            steps.append(dict(etapa=name, comando=command, codigo=code))
            save("EXECUCAO.json", summary)
            print(name + ": " + str(code), flush=True)
            if code not in accepted:
                raise RuntimeError(name + " retornou " + str(code))
            return code

        run("auditoria-fontes", [sys.executable, "auditar_continuidade.py", str(OUT / "AUDITORIA_FONTES.json")])
        run("testes-pontuacao", [node, "--test", "tests/avaliacao66/scoring.test.mjs"])
        run("testes-modelo", [npm, "test"])
        probe = "const a=require('playwright/package.json'),b=require('axe-core/package.json');if(a.version!=='1.62.1'||b.version!=='4.10.3')process.exit(1);console.log(a.version,b.version)"
        code = run("verificar-dependencias", [node, "-e", probe], accepted=(0, 1))
        if code:
            run("instalacao-npm", [npm, "install", "--ignore-scripts", "--no-audit", "--no-fund",
                                  "--fetch-retries=0", "--fetch-timeout=20000"], timeout=120)
            run("validar-dependencias-instaladas", [node, "-e", probe])
        else:
            steps.append(dict(etapa="instalacao-npm", estado="REUTILIZADAS_VERSOES_FIXADAS"))
        browser_probe = "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({headless:true,...(process.env.B2B_CHROMIUM_EXECUTABLE?{executablePath:process.env.B2B_CHROMIUM_EXECUTABLE}:{})});console.log(b.version());await b.close()})().catch(e=>{console.error(e.message);process.exit(1)})"
        code = run("verificar-browser", [node, "-e", browser_probe], accepted=(0, 1), timeout=30)
        if code:
            run("instalacao-browser", [npx, "playwright", "install", "chromium"], timeout=240)
            run("validar-browser-instalado", [node, "-e", browser_probe], timeout=30)
        run("build", [sys.executable, "build.py"])
        if args.reutilizar_rodada:
            round_dir = args.reutilizar_rodada.resolve()
            if round_dir.parent != (ROOT / "evidencias-66").resolve():
                raise RuntimeError("Reutilização restrita a evidencias-66 deste frontend")
            previous = json.loads((round_dir / "RESULTADO_66.json").read_text(encoding="utf-8"))
            for name, expected in previous["baseline_anterior_execucao"]["sha256"].items():
                if sha(ROOT / name) != expected:
                    raise RuntimeError("Fonte mudou: " + name)
            proofs = json.loads((round_dir / "MANIFESTO_PROVAS.json").read_text(encoding="utf-8"))
            for item in proofs["arquivos"]:
                if sha(round_dir / item["arquivo"]) != item["sha256"]:
                    raise RuntimeError("Prova ausente/divergente: " + item["arquivo"])
            code = 1 if previous["resumo"]["criterios_nao_comprovados"] or previous["resumo"]["divergencias_observadas"] else 0
            steps.append(dict(etapa="avaliacao-66", estado="REUTILIZADA_COM_HASHES_E_PROVAS_CONFERIDOS", rodada=round_dir.name, codigo=code))
        else:
            folder = ROOT / "evidencias-66"
            before = set(folder.iterdir()) if folder.exists() else set()
            code = run("avaliacao-66", [npm, "run", "avaliar:66"], accepted=(0, 1), timeout=600)
            created = set(folder.iterdir()) - before
            if len(created) != 1:
                raise RuntimeError("Não foi possível identificar uma única rodada nova")
            round_dir = created.pop()
        d = json.loads((round_dir / "RESULTADO_66.json").read_text(encoding="utf-8"))
        if not d["execucao_iniciada"] or d["subaceites_executados"] != 132 or not d["insumos_inalterados"]:
            raise RuntimeError("Avaliação incompleta ou insumos alterados; não reutilizar limiar")
        assert d["N"] == len(d["resultados"]) == len({x["id"] for x in d["resultados"]}) == 66
        points = sum(x["nota"] for x in d["resultados"])
        assert points == d["resumo"]["pontos"]
        summary.update(rodada=str(round_dir.relative_to(ROOT)), resultado=d["resumo"],
                       versao_produto=d["versao_produto"], versao_instrumento=d["versao_instrumento"])
        complementary = run("complemento", [node, "tests/continuidade.mjs", str(OUT / "complementar")],
                            accepted=(0, 1), timeout=180)
        zoom = run("zoom-nativo", [node, "tests/zoom-real.mjs", str(OUT / "zoom-nativo")],
                   accepted=(0, 2), timeout=90)
        status = 2 if zoom == 2 else max(code, complementary)
    except Exception as e:
        summary["erro"] = str(e)
        print(str(e), file=sys.stderr, flush=True)
    finally:
        summary.update(fim=datetime.now(timezone.utc).isoformat(), codigo_final=status)
        save("EXECUCAO.json", summary)
        files = list(OUT.rglob("*"))
        if round_dir:
            files += list(round_dir.rglob("*"))
        files = sorted(p for p in files if p.is_file())
        manifest = [dict(arquivo=str(p.relative_to(ROOT.parent)).replace("\\", "/"), sha256=sha(p)) for p in files]
        save("MANIFESTO_EXECUCAO.json", dict(arquivos=manifest))
        files.append(OUT / "MANIFESTO_EXECUCAO.json")
        archive = OUT.with_suffix(".zip")
        with zipfile.ZipFile(archive, "x", zipfile.ZIP_DEFLATED) as z:
            for p in files:
                z.write(p, str(p.relative_to(ROOT.parent)))
        with zipfile.ZipFile(archive) as z:
            assert z.testzip() is None
            for p in files:
                assert hashlib.sha256(z.read(str(p.relative_to(ROOT.parent)).replace("\\", "/"))).hexdigest() == sha(p)
        archive.with_suffix(".zip.sha256").write_text(sha(archive) + "  " + archive.name + "\n", encoding="utf-8")
        print(str(archive), flush=True)
    return status


if __name__ == "__main__":
    sys.exit(main())
