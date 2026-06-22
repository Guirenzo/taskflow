# TaskFlow

Gerenciador interno de **tarefas/tickets** para times de TI/Ops. API REST + interface web simples.

> Projeto construído com **Spec-Driven Development (SDD)** usando o [GitHub Spec Kit](https://github.com/github/spec-kit)
> e o Claude Code como agente. Toda a documentação do ciclo está em
> [`specs/001-task-management/`](specs/001-task-management/) e os princípios em
> [`.specify/memory/constitution.md`](.specify/memory/constitution.md).

## Funcionalidades (MVP)

- Criar, listar, consultar, atualizar e remover tarefas
- Filtrar por status, prioridade e responsável (combináveis)
- Validação de entrada e erros padronizados `{ "error": { "code", "message" } }`

## Stack

- Node.js 20+ (ESM) · Express 4 · persistência em arquivo JSON · testes com `node:test`

## Como rodar

```bash
npm install
npm start        # http://localhost:3000  (UI + API)
```

## Testes

```bash
npm test         # node --test (unitários + integração)
```

## API

Base: `/api/tasks` — contrato completo em
[`specs/001-task-management/contracts/openapi.yaml`](specs/001-task-management/contracts/openapi.yaml).

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/tasks?status=&priority=&assignee=` | Lista (com filtros) |
| POST | `/api/tasks` | Cria |
| GET | `/api/tasks/:id` | Consulta |
| PATCH | `/api/tasks/:id` | Atualiza (parcial) |
| DELETE | `/api/tasks/:id` | Remove |

## Estrutura

```
src/        domain · repository · services · api · app.js · server.js
public/     frontend estático (UI)
tests/      unit · integration
specs/      documentação SDD (spec, plan, tasks, contracts...)
.specify/   templates, scripts e constituição do Spec Kit
```

## Documentação do processo (SDD)

1. [Constituição](.specify/memory/constitution.md) — princípios do projeto
2. [Especificação](specs/001-task-management/spec.md) — o quê e por quê
3. [Plano](specs/001-task-management/plan.md) — arquitetura e decisões
4. [Tarefas](specs/001-task-management/tasks.md) — plano de implementação
5. [Quickstart](specs/001-task-management/quickstart.md) — validação ponta a ponta
