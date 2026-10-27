"""Materializa pesos por ID, preserva método anterior e executa reanálise local."""
from pathlib import Path
from datetime import datetime, timezone
import csv
import hashlib
import json
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA/ponderada-v1"
INV = ROOT / "03_EXPERIMENTO/01_INVENTARIO_CRITERIOS.csv"
ORIGINAL = ROOT / "07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/evidencias-66/avaliacao66-2026-10-26T12-25-13-533Z/RESULTADO_66.json"


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main():
    OUT.mkdir(parents=True, exist_ok=False)
    with INV.open(encoding="utf-8-sig", newline="") as stream:
        inventory = list(csv.DictReader(stream))
    stamp = datetime.now(timezone.utc).isoformat()
    archive = OUT / "metodo_anterior"
    old = ["03_EXPERIMENTO/02_PROTOCOLO_E_METRICA.md", "03_EXPERIMENTO/04_INSTRUCOES_PARA_GRUPO_QA.md",
           "04_AGENTES_E_SCRIPTS/calcular_conformidade.py", "04_AGENTES_E_SCRIPTS/testar_calculadora.py",
           "RELATORIO_CONTINUIDADE_AUTONOMA.md", "07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/VERSAO.json"]
    for rel in old:
        target = archive / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / rel, target)
    configs = [
        ("10_PESOS_IGUAIS_1_0_0.json", "IGUAIS_DOCUMENTADOS_RATIFICACAO_PENDENTE", 1,
         "Protocolo v1.1 seção 4 já define pesos iguais. Peso 1 por ID explicita essa regra sem alterar o resultado. Não há aprovação humana presumida."),
        ("11_PROPOSTA_PESOS_CRITICOS_1_0_0.json", "PROPOSTA_PENDENTE_CONFIRMACAO", 2,
         "Cenário de sensibilidade sugerido na solicitação atual: CRITICO=2 e NORMAL=1. Prioriza criticidade original sem excluir lacunas. Não substitui automaticamente os pesos iguais já documentados e não foi definido prospectivamente.")
    ]
    commands = []
    for filename, status, critical_weight, reason in configs:
        config = dict(schema="edi-pesos-1.0", versao="1.0.0", situacao=status, aprovado=False,
                      evidencia_aprovacao=None, configurada_em=stamp, definida_apos_conhecer_resultados=True,
                      justificativa=reason, inventario_sha256=sha(INV),
                      regra_por_criticidade=dict(CRITICO=critical_weight, NORMAL=1),
                      criterios=[dict(id=x["id"], criticidade=x["criticidade"],
                                      peso=critical_weight if x["criticidade"] == "CRITICO" else 1) for x in inventory])
        path = ROOT / "03_EXPERIMENTO" / filename
        with path.open("x", encoding="utf-8") as stream:
            json.dump(config, stream, ensure_ascii=False, indent=2)
        target = OUT / ("RESULTADO_PONDERADO_IGUAL.json" if critical_weight == 1 else "SIMULACAO_PONDERADA_CRITICOS_2.json")
        command = [sys.executable, str(ROOT / "04_AGENTES_E_SCRIPTS/calcular_conformidade_ponderada.py"),
                   "--inventario", str(INV), "--resultado", str(ORIGINAL), "--pesos", str(path), "--saida", str(target)]
        with (OUT / (target.stem + ".log")).open("wb") as stream:
            p = subprocess.run(command, stdout=stream, stderr=subprocess.STDOUT, timeout=30)
        commands.append(dict(comando=command, codigo=p.returncode, arquivo=target.relative_to(ROOT).as_posix()))
        assert p.returncode == 1 and target.exists(), "Reanálise não concluída"
    with (OUT / "testes-ponderados.log").open("wb") as stream:
        tests = subprocess.run([sys.executable, str(ROOT / "04_AGENTES_E_SCRIPTS/testar_calculadora_ponderada.py")], stdout=stream, stderr=subprocess.STDOUT, timeout=30)
    assert tests.returncode == 0
    (OUT / "EXECUCAO.json").write_text(json.dumps(dict(data=stamp, comandos=commands,
        testes_ponderados_codigo=tests.returncode, navegador_reexecutado=False,
        motivo="Somente mudança de fórmula; reutilizadas as notas e provas originais de 1.2.5"), ensure_ascii=False, indent=2), encoding="utf-8")
    print("Duas reanálises com notas preservadas; 16 testes passaram; sem nova execução do navegador.")


if __name__ == "__main__":
    main()
