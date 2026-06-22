# Implementation Plan: Gerenciamento de Tarefas/Tickets (TaskFlow MVP)

**Branch**: `001-task-management` | **Date**: 2026-06-22 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-task-management/spec.md`

## Summary

Entregar o MVP do TaskFlow: um serviço que permite **criar, listar, consultar, atualizar, remover
e filtrar** tarefas/tickets internos com título, descrição, status, prioridade e responsável. A
capacidade é exposta por uma **API REST** (contrato em `contracts/openapi.yaml`) e consumida por uma
**interface web estática** simples. A persistência inicial é em **arquivo JSON** (simplicidade/YAGNI),
e a qualidade é garantida por **testes automatizados** executados com `npm test`.

## Technical Context

**Language/Version**: Node.js 20+ (JavaScript, ESM)

**Primary Dependencies**: Express 4 (camada HTTP). Nenhuma outra dependência de runtime.

**Storage**: Arquivo JSON local (`data/tasks.json`) acessado por um módulo de repositório. Banco de
dados externo deliberadamente adiado (ver Constitution Check / research.md).

**Testing**: `node:test` (runner embutido) + `node:assert`; testes de endpoint via `fetch` global
contra um servidor efêmero. Comando único: `npm test`.

**Target Platform**: Servidor Node.js (Linux/Windows); navegador moderno para a UI.

**Project Type**: Aplicação web (API backend + frontend estático no mesmo projeto).

**Performance Goals**: Listagem/filtros < 1s para até 1.000 tarefas (SC-002); criação percebida em
< 30s pelo usuário (SC-001).

**Constraints**: Sem segredos versionados; validação de entrada em toda escrita; respostas de erro
padronizadas `{ "error": { "code", "message" } }`; logs estruturados.

**Scale/Scope**: Alguns milhares de tarefas; 1 entidade (Task); ~7 endpoints; UI de 1 página.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Gate | Status |
|-----------|------|--------|
| I. Especificação-Primeiro | Existe `spec.md` aprovada antes deste plano | ✅ PASS |
| II. API REST como Contrato | Funcionalidade exposta por REST + contrato OpenAPI versionado | ✅ PASS (`contracts/openapi.yaml`) |
| III. Testes Automatizados | Regras de negócio e endpoints com testes; `npm test` único | ✅ PASS (node:test) |
| IV. Simplicidade e YAGNI | Dependências mínimas, sem infra especulativa | ✅ PASS (apenas Express; storage JSON) |
| V. Observabilidade e Erros Claros | Logs estruturados + formato de erro consistente | ✅ PASS |

**Resultado**: Sem violações. Tabela de *Complexity Tracking* permanece vazia.
**Re-check pós-Fase 1**: Estrutura e contratos mantêm as decisões — gates continuam ✅ PASS.

## Project Structure

### Documentation (this feature)

```text
specs/001-task-management/
├── spec.md              # Especificação (/speckit-specify)
├── plan.md              # Este arquivo (/speckit-plan)
├── research.md          # Fase 0 (/speckit-plan)
├── data-model.md        # Fase 1 (/speckit-plan)
├── quickstart.md        # Fase 1 (/speckit-plan)
├── contracts/           # Fase 1 (/speckit-plan)
│   └── openapi.yaml
├── checklists/
│   └── requirements.md  # Checklist de qualidade do spec
└── tasks.md             # Fase 2 (/speckit-tasks — NÃO criado pelo plan)
```

### Source Code (repository root)

```text
src/
├── domain/
│   └── task.js              # Entidade Task + validação (status, prioridade, título)
├── repository/
│   └── jsonTaskRepository.js # Persistência em data/tasks.json
├── services/
│   └── taskService.js       # Regras de negócio (CRUD + filtros)
├── api/
│   ├── router.js            # Rotas Express (/api/tasks)
│   └── errors.js            # Erro de domínio + mapeamento p/ HTTP padronizado
├── app.js                   # Monta o Express (API + estático) — sem escutar porta
└── server.js                # Entrypoint: sobe o servidor

public/                      # Frontend estático (servido pelo Express)
├── index.html
├── app.js
└── styles.css

tests/
├── unit/
│   └── taskService.test.js  # Regras de negócio e validação
└── integration/
    └── api.test.js          # Endpoints REST ponta a ponta

data/
└── .gitkeep                 # Diretório do store JSON (conteúdo ignorado pelo git)
```

**Structure Decision**: Projeto Node único que serve a API REST (`/api/tasks`) e o frontend
estático (`/`). Camadas separadas (domain → repository → service → api) para isolar regra de
negócio da camada web (Princípio II) e facilitar testes unitários (Princípio III). Estrutura
deliberadamente enxuta (Princípio IV) — sem monorepo, sem build de frontend.

## Complexity Tracking

> Sem violações de Constitution Check. Nada a justificar.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| — | — | — |
