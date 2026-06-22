---
description: "Task list — Gerenciamento de Tarefas/Tickets (TaskFlow MVP)"
---

# Tasks: Gerenciamento de Tarefas/Tickets (TaskFlow MVP)

**Input**: Design documents from `/specs/001-task-management/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/openapi.yaml

**Status**: ✅ TODAS as 28 tarefas implementadas e validadas (14/14 testes passando + smoke test).

**Tests**: INCLUÍDOS — a Constituição (Princípio III) torna testes automatizados não-negociáveis.

**Organization**: Tarefas agrupadas por user story para implementação/teste independentes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependências pendentes)
- **[Story]**: User story a que a tarefa pertence (US1, US2, US3)
- Caminhos de arquivo exatos incluídos nas descrições

## Path Conventions

Projeto Node único na raiz: `src/`, `public/`, `tests/`, `data/` (ver plan.md → Project Structure).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicialização do projeto e estrutura base

- [x] T001 Criar a estrutura de diretórios conforme plan.md: `src/domain/`, `src/repository/`, `src/services/`, `src/api/`, `public/`, `tests/unit/`, `tests/integration/`, `data/`
- [x] T002 Inicializar `package.json` na raiz (ESM `"type":"module"`, scripts `start`=`node src/server.js` e `test`=`node --test`, `engines.node` >= 20) e instalar Express
- [x] T003 [P] Criar `data/.gitkeep` e confirmar que `data/*.json` está ignorado no `.gitignore`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Núcleo compartilhado por todas as user stories

**⚠️ CRITICAL**: Nenhuma user story começa antes desta fase concluída

- [x] T004 Implementar a entidade e validação da Task em `src/domain/task.js`: enums de status (`aberta`/`em andamento`/`concluída`) e prioridade (`baixa`/`média`/`alta`), defaults (status=`aberta`, priority=`média`), validação de `title` não vazio, e helpers `createTask(input)` / `applyUpdate(task, patch)` que setam `id`, `createdAt`, `updatedAt`
- [x] T005 [P] Implementar erros padronizados em `src/api/errors.js`: classe `DomainError` com `code`, mapa `code → HTTP` (`VALIDATION_ERROR`→400, `INVALID_STATUS`/`INVALID_PRIORITY`→422, `NOT_FOUND`→404) e serialização `{ "error": { "code", "message" } }`
- [x] T006 [P] Implementar logger estruturado (JSON) em `src/api/logger.js` para eventos (create/update/delete) e erros
- [x] T007 Implementar repositório JSON em `src/repository/jsonTaskRepository.js` (`readAll`, `insert`, `findById`, `update`, `delete`) com leitura/escrita atômica em `data/tasks.json` (depende de T004)
- [x] T008 Montar app base em `src/app.js` (`express.json()`, servir estático `public/`, montar `src/api/router.js` em `/api/tasks`, middleware de erro usando `errors.js`) + entrypoint `src/server.js` (porta via `PORT`, default 3000) + `src/api/router.js` com `express.Router()` vazio (depende de T005, T006)

**Checkpoint**: Fundação pronta — user stories podem começar

---

## Phase 3: User Story 1 - Registrar e listar tarefas (Priority: P1) 🎯 MVP

**Goal**: Criar uma tarefa e vê-la na lista; rejeitar criação sem título.

**Independent Test**: Criar uma tarefa via API/UI e confirmar que ela aparece na listagem com os dados informados; criar sem título e receber erro 400.

### Tests for User Story 1 ⚠️ (escrever primeiro, devem FALHAR antes da implementação)

- [x] T009 [P] [US1] Teste de integração em `tests/integration/api.test.js`: `POST /api/tasks` → 201 (status=`aberta`, `id`/`createdAt` presentes), `GET /api/tasks` lista a criada, `GET /api/tasks/:id` retorna a tarefa, `POST` sem título → 400 `VALIDATION_ERROR`
- [x] T010 [P] [US1] Teste unitário do serviço em `tests/unit/taskService.test.js`: `create` aplica defaults e timestamps; `list` retorna itens; `getById` inexistente lança `NOT_FOUND`

### Implementation for User Story 1

- [x] T011 [US1] Implementar `create`, `list` e `getById` em `src/services/taskService.js` (usa `domain/task.js` + repositório) (depende de T004, T007)
- [x] T012 [US1] Adicionar rotas `POST /api/tasks`, `GET /api/tasks`, `GET /api/tasks/:id` em `src/api/router.js` (depende de T011, T005)
- [x] T013 [US1] Adicionar log estruturado na criação de tarefa em `src/services/taskService.js` (Princípio V)
- [x] T014 [P] [US1] UI básica de criar e listar tarefas em `public/index.html`, `public/app.js`, `public/styles.css`

**Checkpoint**: US1 totalmente funcional e testável de forma independente (MVP entregável)

---

## Phase 4: User Story 2 - Atualizar e encerrar tarefas (Priority: P2)

**Goal**: Editar dados, mudar status (ex.: concluir) e remover tarefas.

**Independent Test**: Concluir uma tarefa e confirmar `status` e `updatedAt` atualizados; remover e confirmar que sai da lista; atualizar/remover id inexistente → 404.

### Tests for User Story 2 ⚠️

- [x] T015 [P] [US2] Teste de integração em `tests/integration/api.test.js`: `PATCH /api/tasks/:id` muda status e `updatedAt`; `DELETE /api/tasks/:id` → 204; `PATCH`/`DELETE` id inexistente → 404 `NOT_FOUND`; status inválido → 422
- [x] T016 [P] [US2] Teste unitário em `tests/unit/taskService.test.js` para `update` (patch parcial, `updatedAt` recalculado) e `remove`

### Implementation for User Story 2

- [x] T017 [US2] Implementar `update` (patch parcial, valida enums, recalcula `updatedAt`, `NOT_FOUND`) e `remove` em `src/services/taskService.js` (depende de T011)
- [x] T018 [US2] Adicionar rotas `PATCH /api/tasks/:id` e `DELETE /api/tasks/:id` em `src/api/router.js` (depende de T017)
- [x] T019 [P] [US2] UI para editar/concluir e remover tarefa em `public/index.html`, `public/app.js`

**Checkpoint**: US1 e US2 funcionam de forma independente

---

## Phase 5: User Story 3 - Filtrar e priorizar (Priority: P3)

**Goal**: Filtrar a lista por status, prioridade e responsável (combináveis).

**Independent Test**: Cadastrar tarefas variadas e confirmar que cada filtro (e combinações) retorna o subconjunto correto; filtro sem resultado → lista vazia.

### Tests for User Story 3 ⚠️

- [x] T020 [P] [US3] Teste de integração em `tests/integration/api.test.js`: `GET /api/tasks?status=...`, `?assignee=...&priority=...` combinados, e filtro sem resultados → `[]`
- [x] T021 [P] [US3] Teste unitário de filtro em `tests/unit/taskService.test.js`

### Implementation for User Story 3

- [x] T022 [US3] Implementar filtros combináveis (status, priority, assignee) em `list` de `src/services/taskService.js` (depende de T011)
- [x] T023 [US3] Suportar query params de filtro na rota `GET /api/tasks` em `src/api/router.js` (depende de T022)
- [x] T024 [P] [US3] Controles de filtro na UI em `public/index.html`, `public/app.js`

**Checkpoint**: Todas as user stories funcionando de forma independente

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Melhorias que afetam várias stories

- [x] T025 [P] Escrever `README.md` na raiz (visão geral, como rodar/testar, links para `specs/001-task-management/`)
- [x] T026 [P] Validar performance de listagem/filtros com ~1.000 tarefas (SC-002) via teste/medição em `tests/`
- [x] T027 Executar `specs/001-task-management/quickstart.md` ponta a ponta e corrigir divergências
- [x] T028 [P] Revisão final: formato de erro consistente e logs em todas as operações (Princípios II e V)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Fase 1)**: sem dependências — começa imediatamente
- **Foundational (Fase 2)**: depende do Setup — BLOQUEIA todas as user stories
- **User Stories (Fases 3-5)**: dependem da Fase 2; depois podem ir em paralelo ou em ordem P1→P2→P3
- **Polish (Fase 6)**: depende das stories desejadas concluídas

### User Story Dependencies

- **US1 (P1)**: após Foundational — sem dependência de outras stories (MVP)
- **US2 (P2)**: após Foundational — usa o serviço/rotas criados, mas é testável de forma independente
- **US3 (P3)**: após Foundational — estende `list`, testável de forma independente

### Within Each User Story

- Testes escritos e FALHANDO antes da implementação
- Domain/model antes do service; service antes das rotas; core antes da integração de UI

### Parallel Opportunities

- Setup: T003 [P]
- Foundational: T005 e T006 [P] (arquivos distintos)
- Por story: os testes [P] juntos; a UI [P] em paralelo à lógica quando em arquivos distintos
- Stories diferentes podem ser tocadas por pessoas diferentes após a Fase 2

---

## Parallel Example: User Story 1

```bash
# Testes da US1 juntos (escrever primeiro, devem falhar):
Task: "T009 Teste de integração em tests/integration/api.test.js"
Task: "T010 Teste unitário em tests/unit/taskService.test.js"
```

---

## Implementation Strategy

### MVP First (somente US1)

1. Fase 1: Setup
2. Fase 2: Foundational (CRÍTICO — bloqueia tudo)
3. Fase 3: US1
4. **PARE e VALIDE**: testar US1 isoladamente
5. Demonstrar/entregar (MVP!)

### Incremental Delivery

1. Setup + Foundational → fundação pronta
2. + US1 → testar → demo (MVP)
3. + US2 → testar → demo
4. + US3 → testar → demo

---

## Notes

- [P] = arquivos diferentes, sem dependências
- [Story] mapeia a tarefa à user story para rastreabilidade
- Verificar que os testes falham antes de implementar
- Commitar após cada tarefa ou grupo lógico
- Total de tarefas: **28** (Setup 3 · Foundational 5 · US1 6 · US2 5 · US3 5 · Polish 4)
