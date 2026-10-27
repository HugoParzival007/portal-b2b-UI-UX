# Uso e limites dos instrumentos

**Grupo UX:** Hugo Guilherme Vaz Mesquita e Eduardo Souza Andrade.

**Revisão:** 1.1 - 21/10/2026. **Situação:** pré-experimental; sem conformidade de software comprovada.

## Requisitos de execução

Python 3.9 ou superior, biblioteca padrão. Executar comandos a partir da raiz do pacote. Os scripts não geram frontend e não fazem chamadas de rede. Saídas existentes não são sobrescritas. Os geradores antigos foram desativados para impedir recriação de conteúdo desatualizado.

## Fluxo real, ainda pendente

1. Ratificar as decisões, confirmar fonte/recorte e designar QA independente.
2. Preencher `03_EXPERIMENTO/07_CONFIGURACAO_RODADA.json` com dados reais; incluir arquivo local da aprovação e snapshots do contexto.
3. Congelar antes da geração:

```bash
python 04_AGENTES_E_SCRIPTS/congelar_baseline.py --raiz . --config 03_EXPERIMENTO/07_CONFIGURACAO_RODADA.json --saida 03_EXPERIMENTO/BASELINE_R1.json
```

O arquivo distribuído está pendente e deve ser recusado. Não alterar campos para simular aprovação. A lista de insumos inclui documentos, prompt, inventário, casos, contratos, fixtures, scripts e sete imagens, além de configuração, aprovação e contexto.

4. Gerar e avaliar o frontend conforme o protocolo; copiar a avaliação em branco para um arquivo próprio de R1.
5. Criar manifesto de evidências a partir do modelo JSON, com SHA256 dos arquivos existentes, rodada, commit e revisor efetivo. Em cada linha do CSV preencher os campos abaixo.

| Campo | Regra |
|---|---|
| id | Exatamente um ID congelado por linha; todos os IDs presentes |
| nota | 1, 0.5 ou 0; vazia somente antes de encerrar avaliação |
| resultado_a / resultado_b | PASSOU, FALHOU ou NAO_COMPROVADO |
| evidencia | Caminhos relativos à raiz, separados por ponto e vírgula; arquivos vinculados ao ID no manifesto |
| avaliador | Pessoa previamente declarada no QA independente |
| observacao | Justificativa, obtido e defeitos; nunca apenas uma alegação genérica de sucesso |

1 = PASSOU/PASSOU; 0.5 = PASSOU/FALHOU; falha de A ou qualquer NAO_COMPROVADO = 0. Nota positiva exige prova. Antes de executar o experimento, não preencher notas do produto, nem mesmo zero.

6. Calcular:

```bash
python 04_AGENTES_E_SCRIPTS/calcular_conformidade.py --raiz . --baseline 03_EXPERIMENTO/BASELINE_R1.json --avaliacao caminho/avaliacao_R1.csv --evidencias caminho/evidencias_R1.json --saida caminho/calculo_R1.json
```

Substituir apenas os caminhos por arquivos reais. Código de saída 0: limiar numérico e barreira de críticos satisfeitos; 1: limiar ou barreira não satisfeitos; 2: entrada inválida. Nenhum código de saída homologa o experimento. O script não autentica assinatura nem interpreta se vídeo comprova o comportamento; essa responsabilidade é humana.

## Verificação dos próprios instrumentos

```bash
python -m unittest discover -s 04_AGENTES_E_SCRIPTS -p testar_calculadora.py -v
```

Os dados sintéticos ficam em diretório temporário e são rotulados como teste. Os resultados dessa suíte não entram no CSV de avaliação UX e não são evidência dos 85%.
