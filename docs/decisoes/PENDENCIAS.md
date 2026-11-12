# Pendências e riscos

| ID | Pendência | Responsável provável | Bloqueia |
|---|---|---|---|
| P-01 | Enunciado oficial do EAD e rubrica | Professor / grupo | Declarar conformidade acadêmica |
| P-02 | Contratos de autenticação, empresas, escopos, papéis e APIs da turma. **Sprint 1: aberta**, nenhum contrato no repositório; só impede auth real (Sprint 2+); `services/fixtures.mjs` é o ponto de troca | Equipes da turma / professor | Qualquer login real |
| P-03 | Papel administrativo: existe? É perfil do frontend? | Professor / Equipe de autenticação | HIP-03 |
| P-04 | Aprovação dos 66 critérios e dos pesos (iguais vs críticos=2) | Professor | Nota oficial |
| P-05 | Homologação humana dos oito critérios (GLB-08..11, DASH-01/03, NEG-03, RAS-06) | Pessoa humana, não IA | Nota R3 |
| P-06 | Leitor de tela e zoom real nunca executados | Humano | UX-GLB-09/10 |
| P-07 | Definir se Fornecedor e Transportadora ganham dashboards. **Sprint 1: aberta**, não bloqueia (as 7 telas atuais foram preservadas) | Grupo + professor | Sprints 4–5 |
| P-08 | R3 e R4 (e agora `site/`) estão **untracked**: existem e conferem (R3: 6 hashes OK), mas sem commit não aparecem no GitHub. **Sprint 1: aberta**, não bloqueia o trabalho local | Usuário | Links relativos no GitHub |
| P-09 | Repositório sem remote/CI/licença; deploy Vercel não feito | Usuário | Publicação |
| P-10 | Dependências de teste fora do repo (Playwright 1.62.1, axe-core, Chrome local em caminhos do Codex) | Grupo | Reprodutibilidade por terceiros |
| P-11 | Histórico Git do MicServ não inspecionado | Grupo | Só afeta a metodologia citada |
| P-12 | Manifesto citado de 609 provas, só 6 presentes no pacote reduzido | Grupo | Auditoria completa de R2 |
| P-13 | `core.autocrlf=true` converte o HTML original para CRLF na cópia de trabalho do Windows (hash local `a6756de0…`; o blob do Git mantém `b46715dc…`). Sugestão: `.gitattributes` com `referencias/* -text` e `entrega-academica/** -text` (não aplicado) | Usuário | Verificação de hash na cópia local |
| P-14 | `npm test` da raiz (fidelidade do protótipo de nove vistas): na cópia local falha por P-13 (hash do HTML em CRLF). Em cópia LF-exata de `HEAD` roda e acusa 4 de 74 comparações visuais com ≤100 px de diferença, 0 erros; causa provável: Chrome do sistema em vez do Chromium do Playwright (NÃO VERIFICADO). Raiz não foi alterada | Grupo | Reprodutibilidade do protótipo histórico |
