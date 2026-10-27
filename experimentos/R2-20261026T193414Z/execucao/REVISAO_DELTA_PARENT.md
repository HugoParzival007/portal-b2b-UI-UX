# Revisão direcionada do produto congelado R2

Responsável: parent, após endpoint do gerador e sem escrita no produto. O avaliador dos 66 critérios mantém seu papel separado. A skill/ferramenta code-review-graph não foi localizada; esta é revisão por busca de símbolos, leitura dirigida e execução de caso mínimo, sem alegar grafo construído.

## Dependências e escopo observado

- `index.html` carrega `app.js` e `styles.css` locais.
- `app.js` importa validadores/cálculos de `domain.mjs` e carrega `fixtures.json` pelo próprio servidor.
- `server.mjs` usa apenas módulos nativos Node, escuta em 127.0.0.1 e permite servir uma lista fixa de cinco arquivos; rotas de interface retornam o HTML para reload.
- Não foram encontradas chamadas de negócio remotas, eval ou armazenamento persistente no recorte examinado. O seletor de perfil é demonstração, não autorização de servidor.
- Interpolações de entrada nos campos usam a função `esc`. Esta verificação dirigida não é auditoria completa de segurança.
- O parent executou novamente os 37 testes de domínio do produto final: 37 aprovados, zero falhas. Esse resultado não pontua os 66 requisitos e não substitui o navegador.

## Achado reproduzível fora dos valores das fixtures

**P3 — `produto/domain.mjs`, função `orderTotals`, linhas 17–20:** os subtotais individuais são protegidos em `lineTotal`, mas a soma dos subtotais e a adição de frete não verificam se o resultado continua inteiro seguro. Exemplo sintético executado pelo parent:

```javascript
orderTotals([
  { qtd_milesimos: 1000, preco_centavos: Number.MAX_SAFE_INTEGER },
  { qtd_milesimos: 1000, preco_centavos: 2 }
], 0)
```

Esperado matemático em centavos: `9007199254740993`. Resultado Number: `9007199254740992`; `Number.isSafeInteger(total)` é false. Isso comprova uma limitação da função para somas extremas; não demonstra erro nos valores pequenos das fixtures nem altera retrospectivamente o critério de aceite ou a pontuação.

Melhoria proposta para futura M1: somar em BigInt e rejeitar/converter somente depois de conferir o intervalo seguro, incluindo frete. Nenhuma correção foi aplicada nesta rodada, pois o produto já estava congelado. Não se adicionou esse caso ao denominador 66 depois da geração.

## Limitações

Revisão dirigida de dependências, renderização/entrada, finanças e servidor. Não representa leitura humana de todos os fluxos, conformidade WCAG, homologação ou cobertura de segurança global. As verificações comportamentais por ID pertencem ao relatório do avaliador. O achado adicional deve permanecer separado dessa medição para evitar mudança posterior de critérios.
