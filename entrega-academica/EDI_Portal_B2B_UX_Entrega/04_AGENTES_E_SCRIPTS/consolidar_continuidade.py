"""Consolida fatos da execução final sem alterar o instrumento ou o histórico."""
from pathlib import Path
from datetime import datetime, timezone, timedelta
import csv
import hashlib
import json
import shutil

ROOT = Path(__file__).resolve().parents[1]
FRONT = ROOT / "07_IMPLEMENTACAO_E_EVIDENCIAS/frontend"
OUT = FRONT.parent / "CONTINUIDADE_AUTONOMA"
OLD = FRONT.parent / "AVALIACAO_66_REAL/rodada_2"


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    executions = [(p, read(p)) for p in OUT.glob("execucao-*/EXECUCAO.json")]
    final = [(p, d) for p, d in executions if d.get("versao_produto") == "1.2.5" and d.get("codigo_final") == 1]
    assert final, "Execução final ainda não concluída"
    ep, execution = sorted(final)[-1]
    run = FRONT / execution["rodada"]
    result = read(run / "RESULTADO_66.json")
    assert result["subaceites_executados"] == 132 and result["insumos_inalterados"]
    manifest = read(run / "MANIFESTO_PROVAS.json")
    for item in manifest["arquivos"]:
        assert sha(run / item["arquivo"]) == item["sha256"], item["arquivo"]
    for name, expected in result["baseline_anterior_execucao"]["sha256"].items():
        assert sha(FRONT / name) == expected, name
    supplemental = read(ep.parent / "complementar/RESULTADO_COMPLEMENTAR.json")
    zoom = read(ep.parent / "zoom-nativo/ZOOM_REAL.json")
    assert all(x["status"] == "PASSOU" for x in supplemental["verificacoes"])
    assert zoom["status"] == "PASSOU" and len(zoom["rotas"]) == 7
    points = sum(x["nota"] for x in result["resultados"])
    assert points == 58 and len(result["resultados"]) == 66
    contrast = []
    for p in sorted((run / "UX-GLB-10-B").glob("contraste-*.axe.json")):
        d = read(p)
        contrast.append(dict(arquivo=p.relative_to(ROOT).as_posix(),
                             violacoes=len(d["violations"]),
                             inconclusivos=sum(len(x["nodes"]) for x in d["incomplete"]),
                             alvos=[n["target"] for x in d["incomplete"] for n in x["nodes"]]))
    incomplete = sum(x["inconclusivos"] for x in contrast)
    now = datetime.now(timezone(timedelta(hours=-3))).isoformat(timespec="seconds")
    detail = {
        "UX-GLB-08": ("toast/errors; cases.mjs:38", "DOM/aria-live e árvore AX coletados", "Anúncio efetivo por leitor de tela e confirmação manual não executados"),
        "UX-GLB-09": ("shell/closeMenu/keydown; cases.mjs:39", "Menu mobile e modal por teclado; regressões antes/depois documentadas", "Percurso completo e ordem de leitura ainda sem QA humano independente"),
        "UX-GLB-10": ("field/errors/table/CSS; cases.mjs:40", "Labels/foco/semântica automáticos e axe nas sete rotas", "Contraste com " + str(incomplete) + " nós inconclusivos e inspeção manual pendente"),
        "UX-GLB-11": ("CSS responsivo; cases.mjs:41", "21 capturas/árvores, reflow do instrumento e zoom NATIVO 200% nas sete rotas", "Legibilidade e ações completas com inspeção humana pendentes"),
        "UX-DASH-01": ("dashboard/header; cases.mjs:43", "H1 único, contexto e capturas em três resoluções", "Aceite visual manual do título/contexto pendente"),
        "UX-DASH-03": ("dashboard/flow; cases.mjs:45", "Texto ilustrativo e status do pedido independentes observados", "Interpretação visual/manual pendente"),
        "UX-NEG-03": ("negotiation/ordenarPropostas; cases.mjs:68", "Selo ilustrativo, CIF/FOB e limite de custo posto observados", "Confirmação visual/manual pendente"),
        "UX-RAS-06": ("tracking; cases.mjs:94", "Dados fictícios visíveis e nenhum link de contato externo", "Confirmação manual de dados pessoais/rotulagem pendente"),
    }
    rows = []
    for row in result["resultados"]:
        contract, evidence, gap = detail.get(row["id"], ("tests/avaliacao66/cases.mjs", "Callbacks A/B com provas próprias", ""))
        rows.append(dict(id=row["id"], titulo=row["titulo"], nota=row["nota"],
                         A=row["A"]["status"], B=row["B"]["status"],
                         tecnico_A=row["A"]["tecnico_status"], tecnico_B=row["B"]["tecnico_status"],
                         manual_A=row["A"].get("manual_pendente", False), manual_B=row["B"].get("manual_pendente", False),
                         implementacao_callback=contract, evidencia_complementar=evidence, lacuna=gap,
                         prova_A=(run.relative_to(ROOT) / (row["id"] + "-A")).as_posix(),
                         prova_B=(run.relative_to(ROOT) / (row["id"] + "-B")).as_posix()))
    with (OUT / "AVALIACAO_66_CONTINUIDADE.csv").open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]), delimiter=";")
        writer.writeheader()
        writer.writerows(rows)
    verified = dict(data=now, versao_produto="1.2.5", instrumento="2.0.1", rodada=result["rodada"],
                    execucao=ep.relative_to(ROOT).as_posix(), N=66, pontos=points, C=100 * points / 66,
                    provas_manifesto=len(manifest["arquivos"]), divergencias_hash=[],
                    verificacoes_complementares=len(supplemental["verificacoes"]), matriz_capturas=21,
                    zoom_nativo=7, contraste=contrast, qa_humano=False, homologado=False)
    (OUT / "CONSOLIDACAO_VERIFICADA.json").write_text(json.dumps(verified, ensure_ascii=False, indent=2), encoding="utf-8")
    backup = OUT / "documentos_recebidos"
    names = ["00_LEIA_PRIMEIRO.md", "GUIA_PARA_ENVIO_AO_PROFESSOR.md", "AUDITORIA_FINAL_EDI_UX.md",
             "01_ENTREGAS_EDI/04_RELATORIO_TECNICO_EXPERIMENTO.md", "06_APRESENTACAO/MATRIZ_DE_ATENDIMENTO_AO_ENUNCIADO.md",
             "03_EXPERIMENTO/09_HANDOFF_E_RETESTE.md", "07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/README.md",
             "07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/VERSAO.json"]
    for name in names:
        target = backup / name
        if not target.exists():
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / name, target)
    version_old = read(backup / "07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/VERSAO.json")
    metadata = dict(versao="1.2.5", instrumento_66="2.0.1", atualizado=now,
                    grupo_ux=version_old["grupo_ux"], commit_atual=None,
                    git="Pasta recebida sem checkout Git; commits anteriores são somente proveniência histórica",
                    rodada=result["rodada"], resultado_66_atual=(run.relative_to(FRONT) / "RESULTADO_66.json").as_posix(),
                    C_automatico=100 * points / 66, limiar_numerico_85=True, conformidade_formal=None,
                    homologado=False, insumos_inalterados=True,
                    sha256_produto={n:sha(FRONT / n) for n in ["src/app.js","src/style.css","src/model.mjs","src/fixtures.json","Portal_B2B_Demonstracao.html","package.json"]},
                    metadata_recebida_1_2_3=version_old)
    (FRONT / "VERSAO.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
    summary = """**Estado vigente da continuidade:** produto **1.2.5**, instrumento **2.0.1**. Nova avaliação exploratória local: **132 rotinas A/B, 58/66 pontos = 87,878787...%**, sem divergências automáticas e com insumos congelados intactos. Oito notas zero e críticos UX-GLB-09/10 permanecem: provas adicionais não substituem confirmações manuais nem homologação.

Reparo comprovado: menu mobile fechado recebia Tab fora da tela; menu aberto deixava foco sair para o fundo. Corrigidos visibilidade, foco e isolamento do fundo. Revisão apontou uma regressão intermediária de Escape na confirmação de formulário; foi reproduzida, corrigida e retestada na versão 1.2.5.

Passaram 26 testes do modelo, cinco da pontuação e dez verificações complementares. Foram coletadas 21 combinações de tela/resolução e zoom **nativo de 200%** nas sete rotas, com chrome.tabs.setZoom/getZoom, sem CSS zoom ou deviceScaleFactor. Axe manteve 16 nós de contraste inconclusivo; não são 16 defeitos confirmados. Anúncio efetivo por leitor de tela e QA humano não foram executados.

Detalhes, comandos, versões e lacunas: [relatório de continuidade](RELATORIO_LINK). Provas atuais completas e matriz dos 66: PASTA_LINK. Fontes recebidas e medições intermediárias preservadas. A conferência histórica de 609 arquivos é uma afirmação do material recebido: nesta pasta reduzida só seis dessas provas estavam disponíveis, íntegras; 603 estavam ausentes. A rodada nova contém suas próprias provas completas conferidas por SHA256.

**Entrega e reprodução:** demonstrar o HTML atual; executar `python EXECUTAR_CONTINUIDADE.py` a partir de frontend. O launcher não tem pause, faz build antes do congelamento, gera logs/manifesto/ZIP e retorna 1 quando há provas pendentes. O dossiê e slides anteriores retratam 1.2.3; usar também os suplementos de continuidade. Sem assinatura inventada, acesso ao EAD ou conformidade global.
"""
    import os
    for name in names[:-2]:
        p = ROOT / name
        report_link = Path(os.path.relpath(ROOT / "RELATORIO_CONTINUIDADE_AUTONOMA.md", p.parent)).as_posix()
        folder_link = Path(os.path.relpath(OUT, p.parent)).as_posix()
        prefix = "# Adendo de continuidade - 26/10/2026\n\n" + summary.replace("RELATORIO_LINK", report_link).replace("PASTA_LINK", folder_link)
        prefix += "\n\n---\n\n**Registro anterior preservado abaixo. Valores, versões e pendências referem-se à sua data; o estado vigente é o adendo acima.**\n\n"
        p.write_text(prefix + (backup / name).read_text(encoding="utf-8"), encoding="utf-8")
    readme = """# Portal B2B - frontend 1.2.5 / instrumento 2.0.1

Grupo UX: Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

Abra Portal_B2B_Demonstracao.html para demonstrar as sete telas com dados fictícios e estado em memória. Recarregar apaga os registros. Sem backend.

## Um comando, sem pause

```powershell
python EXECUTAR_CONTINUIDADE.py
```

Pré-requisitos: Python 3 e Node/npm no PATH. O launcher resolve executáveis, verifica versões fixadas de Playwright/axe, reutiliza dependências válidas, prepara Chromium quando necessário, executa os 26 testes de modelo e cinco de pontuação, faz build e só então executa os 132 callbacks em cópia congelada. Acrescenta dez verificações complementares e zoom nativo por extensão local temporária. Gera logs, códigos de saída, manifesto SHA256 e ZIP com CRC e hashes conferidos. Só encerra processos da própria execução. Não envia dados.

Saída 0: sem pendências; 1: avaliação concluída com falhas/provas pendentes; 2: impedimento de infraestrutura. Leia EXECUCAO.json e RESULTADO_66.json. Não interpretar retorno 1 como erro de instalação.

Para reutilizar uma rodada idêntica: `python EXECUTAR_CONTINUIDADE.py --reutilizar-rodada evidencias-66/NOME_DA_RODADA`. O launcher exige todos os hashes de fontes e provas iguais e 132 rotinas completas. Pasta nova de logs/provas complementares é criada. B2B_PYTHON e B2B_CHROMIUM_EXECUTABLE podem indicar executáveis já existentes; nenhum caminho pessoal está fixado no launcher.

## Resultado vigente

Produto 1.2.5 / instrumento 2.0.1: 58/66 pontos = 87,878787...%, 132 rotinas, sem divergências automáticas. Dez verificações complementares passaram. Zoom nativo 200% e 21 combinações coletados. Oito critérios seguem com zero por confirmação manual pendente; GLB-09/10 críticos bloqueiam prontidão no protocolo. Sem QA humano ou homologação formal.

Reparo do menu mobile e regressão intermediária documentados no [relatório](../../RELATORIO_CONTINUIDADE_AUTONOMA.md). JSON/CSV/capturas/traces atuais estão em evidencias-66; resumo e tentativas em ../CONTINUIDADE_AUTONOMA. O CMD original foi preservado como instrumento histórico e contém pause; use o launcher Python para execução autônoma.

Resultados 1.2.3 e 1.2.4 permanecem históricos. Os 609 arquivos da prova recebida não vieram integralmente nesta pasta reduzida. A rodada atual foi coletada localmente com provas completas. Os quatro artefatos acadêmicos e as fontes Markdown permanecem disponíveis. Backend, integrações e conformidade global não foram avaliados.
"""
    (FRONT / "README.md").write_text(readme, encoding="utf-8")
    table = "\n".join("| " + k + " | " + a + " | " + e + " | " + g + " |" for k,(a,e,g) in detail.items())
    report = f"""# Relatório de continuidade autônoma - Portal B2B UX

**Data:** {now}. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. **Operação técnica:** Codex; não representa pessoa QA nem assinatura dos integrantes. **Diretório:** C:\\Portal_B2B. Pasta recebida sem checkout Git; sem staging, commit, push ou alterações de histórico Git.

## Resultado vigente

Produto **1.2.5**, instrumento **2.0.1**, rodada `{result["rodada"]}`. Início {result["inicio"]}, fim {result["fim"]}, em UTC (America/Sao_Paulo = UTC-03). **132 rotinas executadas, 58 notas 1, oito notas 0, nenhuma meia nota; C = 100 × 58/66 = 87,878787...%.** Sem divergências automáticas; insumos congelados permaneceram iguais. {len(manifest["arquivos"])} arquivos do manifesto atual conferidos por SHA256 sem divergência.

O limiar numérico de 85% foi observado. Críticos UX-GLB-09 e UX-GLB-10 com zero bloqueiam prontidão no protocolo do grupo. Homologação formal, QA humano independente, aceite docente e conformidade global não comprovados. A nota não foi aumentada com a evidência complementar.

## Preservação e proveniência

Antes de escrever, foi criado e conferido o ZIP externo Portal_B2B_Recebido_Preservado.zip: 267 arquivos, SHA256 7f4ef24cb7a04154305e36ab299480c309afbfc8f13b59517657f073d39592d1. Fontes atuais de entrada recebidas: 27 iguais à baseline histórica; package-lock.json ausente no recebimento. Após npm install das versões fixadas, o lock gerado também coincidiu com o hash histórico, completando 28 entradas iguais antes dos reparos.

Dos 609 itens do manifesto histórico da rodada 1.2.3, só seis arquivos estavam presentes, sem divergências. Não foi repetida a conferência integral histórica; 603 provas estavam ausentes. O anexo RESULTADOS_66_20261026_083352.zip citado nos documentos não foi fornecido nesta pasta. Não foi fabricado nem substituído por arquivo homônimo. A nova rodada tem suas próprias provas, sem reconstruir o anexo antigo.

Documentos recebidos substituídos por adendos têm cópias em CONTINUIDADE_AUTONOMA/documentos_recebidos. Originais das sete imagens, quatro entregas acadêmicas, inventário, rubricas, protocolo, fixture e instrumento foram preservados.

## Investigação e reparos

BUG-MENU-01, reproduzido no produto 1.2.3: em 390×844, Tab alcançava links fora da tela no menu fechado e saía do menu aberto para controles sob a sobreposição. Causa comprovada: posicionamento CSS fora da tela mantinha elementos focáveis; abertura não isolava o fundo nem continha Tab. Correção em src/style.css e src/app.js: visibility no menu recolhido; fundo inert; role dialog temporário; Tab/Shift+Tab circulam; Escape retorna ao gatilho; mudança de breakpoint restaura estado.

Revisão técnica separada encontrou BUG-MENU-02 no reparo intermediário 1.2.4: com demanda alterada e confirmação de navegação aberta, Escape era consumido pelo menu e deixava a confirmação aberta. Reproduzido em revisao-confirmacao-antes; corrigido em 1.2.5 dando prioridade ao dialog aberto. Teste específico passou na execução final. Revisão posterior estática: zero novos achados; não equivale a QA humano.

Funções monetárias, model.mjs, fixtures, IDs, datas e demais fluxos de negócio não foram alterados. Nenhuma correção foi reaplicada ao instrumento 2.0.1, à ordenação de propostas ou ao payload de demanda.

## Oito lacunas investigadas

Cada linha combina rubrica A/B original, implementação/callback, prova possível e limite. Notas mantidas em zero no CSV automático; matriz complementar dos 66 disponível separadamente.

| ID | Implementação/callback | Evidência técnica adicional | Ainda sem comprovação |
|---|---|---|---|
{table}

## Comandos e resultados reais

- `node --test tests/avaliacao66/scoring.test.mjs`: 5/5 passaram.
- `npm test`: 26/26 passaram.
- `npm install --ignore-scripts --no-audit --no-fund`: primeira tentativa sem avanço no sandbox, cancelada; tentativa offline retornou ENOTCACHED para axe-core. Repetição autorizada com --fetch-retries=0 --fetch-timeout=20000 instalou três pacotes; versões Playwright 1.62.1 e axe 4.10.3 confirmadas.
- `npx playwright install chromium`: tentativa no sandbox retornou ENOTFOUND cdn.playwright.dev; repetição autorizada reutilizou o Chromium 151.0.7922.34 instalado.
- Chromium no sandbox encerrou com erro de permissão; coleta real executada pelo mecanismo autorizado de execução ampliada. Resultado sem início de navegador foi registrado como infraestrutura, sem 0% inventado.
- `python build.py`: executado com PYTHONUTF8=1 antes do congelamento. HTML independente gerado.
- `npm run avaliar:66`: produto 1.2.4 e depois 1.2.5, 132 rotinas cada, retorno 1 por provas pendentes; 58/66 em ambas. Mudança de fonte justificou reteste final; a rodada 1.2.4 continua preservada.
- `python EXECUTAR_CONTINUIDADE.py`: launcher executado. Primeira tentativa teve TypeError na checagem escrita para o browser, corrigido e preservado. Execução intermediária válida também foi reutilizada uma vez com conferência de hashes; a execução final 1.2.5 gerou provas novas.
- `node tests/continuidade.mjs`: dez verificações finais passaram, inclusive confirmação de formulário; 21 capturas e árvores acessíveis.
- `node tests/zoom-real.mjs`: zoom NATIVO 200% nas sete rotas, chrome.tabs.getZoom = 2; largura CSS 1422 para 711 com janela 1440, CSS zoom = 1. Não houve CSS zoom nem emulação de deviceScaleFactor. O perfil/extensão temporários foram próprios e removidos.

Axe registrou {incomplete} nós inconclusivos no desktop, nas sete rotas, sem violações automáticas nas regras executadas. Coleta complementar inicial em viewport mobile produziu mais nós inconclusivos; não foi comparada como se tivesse o mesmo viewport. Não são defeitos confirmados nem certificação WCAG. Árvore AX/aria-live comprova exposição técnica, não anúncio efetivo por leitor de tela.

## Histórico preservado e interpretação

Suíte selecionada: 19/33, 31/33, 33/33 no produto 1.2.2. Avaliação ampla 1.2.2/2.0.0: 51/66 (77,27% bruto), com defeitos de instrumento e dois defeitos reais de produto. Reteste 1.2.3/2.0.1: 58/66 histórico. Continuidade 1.2.4 e final 1.2.5: 58/66, com reparo real de teclado sem inflação da nota.

A melhora histórica 51 para 58 não é atribuída apenas ao produto: o instrumento também mudou. Nesta continuidade o instrumento não mudou. Uma execução corrigida não se transforma em R1 formal, réplica independente ou evidência causal da eficácia do template.

## Entrega e reprodução

Arquivo demonstrável: frontend/Portal_B2B_Demonstracao.html. Um comando a partir de frontend: `python EXECUTAR_CONTINUIDADE.py`. Logs e códigos: `{ep.relative_to(ROOT).as_posix()}`. Provas completas finais: `{run.relative_to(ROOT).as_posix()}`. Matriz: CONTINUIDADE_AUTONOMA/AVALIACAO_66_CONTINUIDADE.csv. Resumo conferido: CONSOLIDACAO_VERIFICADA.json.

Launcher preserva CMD e instrumento originais, não contém caminho pessoal fixo e só encerra árvore de processo própria quando necessário. Produz ZIP com teste CRC e hashes; manifestos não se incluem a si mesmos para evitar dependência circular. Pacote final acadêmico contém fontes, documentos, provas novas e suplementos; node_modules e ZIPs internos duplicados são omitidos do pacote final. npm restaura dependências fixadas.

PDFs/slides recebidos continuam identificados pela versão original. Suplementos datados de continuidade devem acompanhá-los. O modelo Markdown permanece obrigatório e editável.

## Limites e pendências externas

Anúncio efetivo por leitor de tela; revisão humana das rubricas, semântica/contraste e legibilidade; identificação de QA independente e parecer; aprovação real do recorte/decisões; contribuições da dupla com atribuição verificável; fonte original/EAD; anexo histórico ausente. Não foram inventadas assinaturas, participação ou acesso ao professor. Não foram implementados backend, autenticação, pagamentos, GPS ou integrações.

Skills subagent-orchestration, caveman, writing-plans, systematic-debugging e verification-before-completion aplicadas. token-economy, memory-management e context-mode não localizadas; busca/leitura direcionadas aplicadas como equivalente possível. Memória específica deste projeto não localizada; nenhuma decisão de FULL/MINI/Eonix transferida. Revisão por subagente foi técnica, não humana.
"""
    (ROOT / "RELATORIO_CONTINUIDADE_AUTONOMA.md").write_text(report, encoding="utf-8")
    print(json.dumps(verified, ensure_ascii=True))


if __name__ == "__main__":
    main()
