<!-- SPECKIT START -->
# TaskFlow — Contexto do Agente

**Feature ativa**: `001-task-management` — Gerenciamento de Tarefas/Tickets (MVP).

Plano atual (leia para detalhes de tecnologia, estrutura e comandos):
`specs/001-task-management/plan.md`

Artefatos da feature: `specs/001-task-management/` (spec.md, plan.md, research.md, data-model.md,
contracts/openapi.yaml, quickstart.md, tasks.md).

## Stack
- Node.js 20+ (JavaScript, ESM)
- Express 4 (única dependência de runtime)
- Persistência: arquivo JSON (`data/tasks.json`) via repositório
- Testes: `node:test` + `node:assert` (`npm test` → `node --test`)
- Frontend estático em `public/` servido pelo Express

## Estrutura
- `src/domain` · `src/repository` · `src/services` · `src/api` · `src/app.js` · `src/server.js`
- `public/` (UI) · `tests/unit` · `tests/integration` · `data/`

## Comandos
- `npm install` · `npm start` (porta 3000) · `npm test`

## Princípios não-negociáveis (ver .specify/memory/constitution.md)
Spec-First · API REST como contrato · Testes automatizados · Simplicidade/YAGNI ·
Observabilidade & erros padronizados `{ "error": { "code", "message" } }`.
<!-- SPECKIT END -->
