"""Adendo metodológico posterior aos resultados; sem alterar notas ou aprovações."""
from pathlib import Path
from datetime import datetime, timezone
import json
import shutil

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "07_IMPLEMENTACAO_E_EVIDENCIAS/CONTINUIDADE_AUTONOMA/ponderada-v1"


def main():
    equal = json.loads((OUT / "RESULTADO_PONDERADO_IGUAL.json").read_text(encoding="utf-8"))
    proposal = json.loads((OUT / "SIMULACAO_PONDERADA_CRITICOS_2.json").read_text(encoding="utf-8"))
    assert equal["soma_pesos"] == "66" and proposal["soma_pesos"] == "79"
    assert proposal["soma_pontos_ponderados"] == "69"
    report = """# Reanálise por média aritmética ponderada - versão 1.0.0

**Data:** 26/10/2026. **Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade. **Produto preservado:** 1.2.5. **Coleta original:** instrumento 2.0.1, 132 rotinas; rodada avaliacao66-2026-10-26T12-25-13-533Z. **Calculadora de reanálise:** 1.0.0. **Situação:** exploratória, sem aprovação humana ou homologação.

## Fórmula e autoridade dos pesos

C_ponderado = 100 × soma(peso_i × nota_i) / soma(peso_i).

A busca documental encontrou pesos já definidos: o protocolo v1.1, seção 4, declara **pesos iguais**. Foram explicitados 66 pesos de valor 1, preservando essa distribuição. A configuração 10_PESOS_IGUAIS_1_0_0.json é a referência documentada para a reanálise; a ratificação do protocolo continua pendente.

O cenário CRITICO=2 e NORMAL=1 foi preparado separadamente em 11_PROPOSTA_PESOS_CRITICOS_1_0_0.json como **PROPOSTA PENDENTE DE CONFIRMAÇÃO**, sem substituir automaticamente os pesos existentes. Justificativa: analisar sensibilidade à criticidade original, sem excluir critérios. São 13 CRITICO e 53 NORMAL; nenhuma criticidade foi criada ou modificada.

**A mudança metodológica e a configuração explícita ocorreram depois de conhecer os resultados anteriores.** Não houve definição prospectiva, cegamento, nova geração, nova coleta ou aprovação retroativa. Nenhum peso ou nota foi ajustado para alcançar 85%.

## Comparação dos resultados

| Cenário | Pesos | Soma dos pesos | Soma dos pontos ponderados | Percentual exato | Situação |
|---|---|---|---|---|---|
| Média simples histórica | Todos iguais | 66 critérios | 58 pontos | 2900/33 = 87,878787...% | Resultado exploratório histórico |
| Reanálise ponderada com distribuição documentada | 66 pesos 1 | 66 | 58 | 2900/33 = 87,878787...% | Ratificação do protocolo pendente |
| Simulação da proposta | 13 críticos ×2; 53 normais ×1 | 79 | 69 | 6900/79 = 87,341772151898734...% | Proposta não aprovada |

Na proposta, 11 críticos comprovados somam 22 pontos; 47 normais comprovados somam 47. Dois críticos não comprovados conservam quatro unidades de peso no denominador; seis normais não comprovados conservam seis. Total: 69/79, com os 66 IDs mantidos.

O limiar numérico de 85% é observado nos dois cenários, com comparação exata antes do arredondamento. Isso não é resultado oficial aprovado. **UX-GLB-09 e UX-GLB-10 permanecem críticos com zero e bloqueiam prontidão independentemente do percentual.**

## Notas e validação

As notas originais permanecem: 1 quando A/B comprovados; 0,5 somente com A comprovado e B executado com falha documentada; 0 por falha em A ou comprovação incompleta. Oito zeros e 58 notas 1 foram preservados byte a byte no resultado original. Nenhum ID foi removido e não há meia nota nesta rodada.

A calculadora exige 66 IDs únicos em inventário, pesos e notas, cobertura exata, duas classes originais, pesos finitos e estritamente positivos, criticidade idêntica à original e nota coerente com A/B. Usa frações racionais exatas para somas e comparação do limiar. Notas não comprovadas continuam com zero e peso integral no denominador. Bloqueio anterior ao navegador, execução interrompida ou insumos alterados produzem percentual nulo, sem fabricar 0%.

Passaram **16 testes ponderados**, cobrindo pesos iguais, maior penalização de falha com peso maior, manutenção dos zeros no denominador, meia nota, cobertura/duplicação/IDs extras, pesos zero/negativos/não finitos, caso que arredonda para 85 mas permanece abaixo do limiar, bloqueio e interrupção, preservação de notas/criticidade e barreira de críticos. A primeira execução encontrou falha interna na serialização de meia nota; corrigida e retestada. A suíte formal anterior também passou: **14 testes**. A primeira tentativa dessa suíte foi impedida por permissão na pasta temporária do sandbox; o reteste usou diretório temporário do workspace sem alterar os testes.

Checagem independente por agente, somente leitura: nenhum defeito concreto encontrado nos pontos delimitados. O preset reviewer ficou indisponível por capacidade; a checagem foi feita pelo investigator disponível. Não representa QA humano.

## Preservação e execução

Instrumento 2.0.1, resultados, fórmula e calculadora simples anteriores foram preservados. Cópias do protocolo/calculadora/instruções anteriores estão em ponderada-v1/metodo_anterior. As cópias congeladas usadas no navegador permanecem intactas. A calculadora nova é calcular_conformidade_ponderada.py, separada da calculadora formal v1.1.

Um comando a partir de frontend:

python EXECUTAR_REANALISE_PONDERADA.py

O launcher novo confere os 609 arquivos de prova e hashes das fontes da rodada, executa testes ponderados, calcula ambos os cenários em pasta nova e gera ZIP/manifesto. Não inicia navegador. Foi executado e retornou 1 por pesos/aceites pendentes; isso não é falha de infraestrutura. O launcher de coleta EXECUTAR_CONTINUIDADE.py permanece disponível para alterações futuras do produto, mas a nova métrica deve ser calculada pelo launcher de reanálise após a coleta.

Arquivos: configurações 10 e 11 em 03_EXPERIMENTO; resultados JSON e logs em ponderada-v1 e reanalise-*; relatório de continuidade técnica preservado; relatório ponderado, matriz, instruções e suplementos atuais de apresentação.

## Limitações e impedimentos externos

Mesmas oito lacunas: UX-GLB-08/09/10/11, UX-DASH-01/03, UX-NEG-03 e UX-RAS-06. Anúncio efetivo por leitor de tela e inspeções humanas continuam sem comprovação. Há 16 nós de contraste inconclusivo no desktop, sem equivaler a 16 defeitos. QA independente, aceite docente, ratificação dos pesos/protocolo e fonte original do EAD permanecem pendentes. O anexo histórico completo citado no pacote não foi fornecido; as provas atuais foram coletadas localmente e estão completas.

Frontend demonstrável com dados fictícios, sem backend. Não há conformidade global ou homologação formal. Aprovar a proposta 2/1 é decisão externa; esta execução não presume aprovação.
"""
    report += "\n## Exportação e entrega\n\nSlides novos e PDF ponderados acompanham o pacote. Os suplementos simples anteriores permanecem históricos. A exportação anterior de slides precisou corrigir a propriedade de fonte e o ambiente do runtime; a validação final de layout/integridade/importação passou. A publicação local por hardlink exigiu execução autorizada fora do sandbox. PDFs e slides foram renderizados e inspecionados visualmente.\n"
    target = ROOT / "RELATORIO_REANALISE_PONDERADA.md"
    target.write_text(report, encoding="utf-8")
    note = """# Adendo metodológico - média ponderada - 26/10/2026

**Versão metodológica 1.2, exploratória e posterior ao conhecimento dos resultados.** Fórmula vigente da reanálise: **C_ponderado = 100 × soma(peso_i × nota_i) / soma(peso_i)**. As notas 1/0,5/0, criticidades e os 66 IDs permanecem.

O protocolo anterior já definia pesos iguais. A configuração explícita 10_PESOS_IGUAIS_1_0_0.json mantém peso 1 em todos os IDs: **58/66 = 87,878787...%**. A configuração 11_PROPOSTA_PESOS_CRITICOS_1_0_0.json é somente proposta CRITICO=2/NORMAL=1: **69/79 = 87,341772...%**, pendente de confirmação. Não há aprovação de pesos, homologação ou definição prospectiva presumidas.

Todos os critérios, inclusive não comprovados, mantêm peso no denominador. A comparação do limiar usa valores exatos, antes de arredondar. Bloqueio/interrupção não produz percentual. Críticos GLB-09/10 com zero continuam bloqueando prontidão separadamente do percentual. A nova análise reutiliza notas da rodada 1.2.5; não houve nova execução do navegador pela mudança da fórmula.

Calculadora atual da reanálise: **04_AGENTES_E_SCRIPTS/calcular_conformidade_ponderada.py**. Um comando em frontend: **python EXECUTAR_REANALISE_PONDERADA.py**. O instrumento/browser 2.0.1 e a calculadora formal simples anteriores são históricos preservados. Consulte RELATORIO_REANALISE_PONDERADA.md e ponderada-v1 para configuração, resultados e validação.

**Registro anterior preservado abaixo; fórmulas/percentuais simples são históricos.**

---

"""
    docs = ["00_LEIA_PRIMEIRO.md", "GUIA_PARA_ENVIO_AO_PROFESSOR.md", "AUDITORIA_FINAL_EDI_UX.md",
            "01_ENTREGAS_EDI/04_RELATORIO_TECNICO_EXPERIMENTO.md", "06_APRESENTACAO/MATRIZ_DE_ATENDIMENTO_AO_ENUNCIADO.md",
            "03_EXPERIMENTO/02_PROTOCOLO_E_METRICA.md", "03_EXPERIMENTO/04_INSTRUCOES_PARA_GRUPO_QA.md",
            "03_EXPERIMENTO/09_HANDOFF_E_RETESTE.md", "07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/README.md",
            "RELATORIO_CONTINUIDADE_AUTONOMA.md"]
    for name in docs:
        p = ROOT / name
        old = p.read_text(encoding="utf-8")
        backup = OUT / "documentos_antes_ponderacao" / name
        backup.parent.mkdir(parents=True, exist_ok=True)
        if not backup.exists():
            shutil.copyfile(p, backup)
        if not old.startswith("# Adendo metodológico"):
            p.write_text(note + old, encoding="utf-8")
    p = ROOT / "07_IMPLEMENTACAO_E_EVIDENCIAS/frontend/VERSAO.json"
    data = json.loads(p.read_text(encoding="utf-8"))
    data["analise_ponderada"] = dict(versao="1.0.0", apos_resultados=True,
        pesos_iguais=dict(soma_pesos=66, pontos=58, C=equal["C_ponderado"], configuracao="10_PESOS_IGUAIS_1_0_0.json"),
        proposta_critico_2=dict(soma_pesos=79, pontos=69, C=proposal["C_ponderado"], aprovado=False, configuracao="11_PROPOSTA_PESOS_CRITICOS_1_0_0.json"),
        homologado=False)
    p.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Relatório, protocolo, matriz, metadados e instruções atualizados; versões anteriores preservadas.")


if __name__ == "__main__":
    main()
