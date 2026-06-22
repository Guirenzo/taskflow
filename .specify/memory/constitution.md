<!--
SYNC IMPACT REPORT
==================
Version change: (template inicial) → 1.0.0
Bump rationale: Primeira ratificação da constituição (MAJOR inicial 1.0.0).

Princípios definidos (5):
  - I.   Especificação-Primeiro (Spec-First)
  - II.  API REST como Contrato
  - III. Testes Automatizados (NÃO-NEGOCIÁVEL)
  - IV.  Simplicidade e YAGNI
  - V.   Observabilidade e Erros Claros

Seções adicionadas:
  - Restrições Técnicas & Stack
  - Fluxo de Desenvolvimento
  - Governança

Templates verificados quanto à consistência:
  - .specify/templates/plan-template.md ......... ✅ alinhado (Constitution Check derivado deste arquivo)
  - .specify/templates/spec-template.md ......... ✅ alinhado (escopo/requisitos compatíveis)
  - .specify/templates/tasks-template.md ........ ✅ alinhado (inclui categoria de testes — Princípio III)

Follow-up TODOs: nenhum (sem placeholders diferidos).
-->

# TaskFlow Constitution

O TaskFlow é um gerenciador interno de tarefas/tickets para times pequenos de TI e Operações.
Esta constituição define os princípios não-negociáveis que governam todo o desenvolvimento do
projeto e tem precedência sobre quaisquer outras práticas ou conveniências.

## Core Principles

### I. Especificação-Primeiro (Spec-First)

Nenhuma funcionalidade é implementada sem antes passar pelo fluxo de Desenvolvimento Orientado a
Especificação (SDD): `constitution → specify → plan → tasks → implement`. A especificação é a
fonte da verdade do comportamento esperado; código sem spec correspondente é considerado dívida e
deve ser regularizado ou removido. Mudanças de comportamento começam pela atualização da spec, não
pelo código.

**Racional**: Garante rastreabilidade entre intenção e implementação e evita retrabalho por
requisitos implícitos.

### II. API REST como Contrato

Toda capacidade do sistema é exposta por uma API REST com contrato explícito e estável. Os
endpoints DEVEM usar verbos HTTP e códigos de status semânticos (200/201/204/400/404/409/422),
aceitar e devolver JSON, e ser descritos em um contrato versionado (OpenAPI). A interface de
usuário consome exclusivamente essa API — sem caminhos paralelos de acesso aos dados.

**Racional**: Um contrato único e testável permite evoluir UI, integrações e testes de forma
independente.

### III. Testes Automatizados (NÃO-NEGOCIÁVEL)

Regras de negócio e endpoints DEVEM ter testes automatizados. Uma tarefa só é considerada
"concluída" quando seus testes existem e passam. O ciclo preferencial é escrever o teste antes ou
junto da implementação (Red-Green-Refactor). A suíte de testes DEVE rodar via um único comando
(`npm test`) e estar verde antes de qualquer merge.

**Racional**: Em um sistema multiusuário de tarefas, regressões silenciosas corrompem dados e a
confiança da equipe; testes são a rede de segurança.

### IV. Simplicidade e YAGNI

Comece simples. Dependências externas são adicionadas apenas quando há necessidade concreta e
justificada. Não se constrói abstração, configuração ou generalização especulativa ("você não vai
precisar disso"). Qualquer violação de simplicidade DEVE ser registrada na tabela de Complexity
Tracking do plano, com a alternativa mais simples e o motivo da rejeição.

**Racional**: Mantém o projeto enxuto, auditável e fácil de entregar/evoluir em equipe pequena.

### V. Observabilidade e Erros Claros

O sistema DEVE produzir logs estruturados das operações relevantes (criação/alteração/remoção de
tarefas e erros) e retornar mensagens de erro acionáveis, sem vazar detalhes internos sensíveis.
Toda resposta de erro segue um formato consistente (`{ "error": { "code", "message" } }`) e usa o
código HTTP correto.

**Racional**: Facilita diagnóstico em produção e oferece feedback útil a quem consome a API.

## Restrições Técnicas & Stack

- **Runtime**: Node.js LTS (≥ 20). JavaScript/TypeScript no backend.
- **Framework HTTP**: Express (camada fina; lógica de negócio isolada da camada web).
- **Persistência**: começar com armazenamento simples (arquivo JSON ou SQLite embarcado); um banco
  externo só é introduzido sob necessidade real (Princípio IV).
- **Segurança básica**: nenhum segredo, token ou credencial é versionado no repositório; validação
  de entrada em todos os endpoints de escrita.
- **Documentação viva**: contrato OpenAPI e um `quickstart` DEVEM acompanhar cada feature.

## Fluxo de Desenvolvimento

1. O ciclo SDD é obrigatório e executado nesta ordem: **constitution → specify → plan → tasks →
   implement** (com `clarify`/`analyze`/`checklist` opcionais para reduzir risco).
2. Cada feature vive em sua própria branch e em `specs/<###-feature>/`.
3. As tarefas geradas (`tasks.md`) viram issues rastreáveis; o trabalho referencia a issue.
4. **Quality gates** antes do merge: spec atualizada, Constitution Check do plano aprovado, testes
   verdes e revisão por pares.

## Governança

Esta constituição supersede demais práticas do projeto. Emendas exigem: (a) descrição da mudança,
(b) justificativa, (c) atualização de versão segundo SemVer e (d) propagação aos templates
dependentes.

Política de versionamento da constituição:
- **MAJOR**: remoção/redefinição incompatível de princípios ou governança.
- **MINOR**: novo princípio/seção ou expansão material de orientação.
- **PATCH**: esclarecimentos, correções de texto e refinamentos não-semânticos.

Conformidade: toda PR/revisão DEVE verificar aderência aos princípios; complexidade adicional DEVE
ser justificada na tabela de Complexity Tracking do plano.

**Version**: 1.0.0 | **Ratified**: 2026-06-22 | **Last Amended**: 2026-06-22
