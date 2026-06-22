# Quickstart — TaskFlow MVP

Guia para subir, validar e testar a feature `001-task-management`. Detalhes de modelo e contrato
estão em [data-model.md](./data-model.md) e [contracts/openapi.yaml](./contracts/openapi.yaml).

## Pré-requisitos

- Node.js 20+ (`node --version`)
- npm (acompanha o Node)

## Setup

```bash
npm install          # instala o Express
```

## Rodar

```bash
npm start            # sobe a API + UI em http://localhost:3000
```

- UI: abra `http://localhost:3000` no navegador.
- API: base em `http://localhost:3000/api/tasks`.

## Testes automatizados

```bash
npm test             # node --test (unit + integration)
```

Esperado: todos os testes passam (regras de negócio + endpoints REST).

## Cenários de validação (mapeados às User Stories do spec)

### US1 — Registrar e listar (P1)

```bash
# Criar uma tarefa
curl -s -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Trocar notebook","priority":"alta","assignee":"Ana"}'
# Esperado: 201 + objeto com id, status="aberta", createdAt

# Listar
curl -s http://localhost:3000/api/tasks
# Esperado: 200 + array contendo a tarefa criada

# Criar sem título (deve falhar)
curl -s -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" -d '{"description":"sem titulo"}'
# Esperado: 400 + { "error": { "code":"VALIDATION_ERROR", ... } }
```

### US2 — Atualizar e encerrar (P2)

```bash
# Concluir (troque <ID> pelo id retornado na criação)
curl -s -X PATCH http://localhost:3000/api/tasks/<ID> \
  -H "Content-Type: application/json" -d '{"status":"concluída"}'
# Esperado: 200 + status="concluída" e updatedAt > createdAt

# Remover
curl -s -X DELETE http://localhost:3000/api/tasks/<ID> -o /dev/null -w "%{http_code}\n"
# Esperado: 204

# Atualizar id inexistente
curl -s -X PATCH http://localhost:3000/api/tasks/nao-existe \
  -H "Content-Type: application/json" -d '{"status":"aberta"}'
# Esperado: 404 + { "error": { "code":"NOT_FOUND", ... } }
```

### US3 — Filtrar (P3)

```bash
curl -s "http://localhost:3000/api/tasks?status=em%20andamento"
curl -s "http://localhost:3000/api/tasks?assignee=Ana&priority=alta"
# Esperado: apenas as tarefas que atendem aos critérios (lista vazia se nenhuma)
```

## Critérios de sucesso atendidos

- **SC-001/SC-004**: criar/filtrar/concluir via UI sem treinamento.
- **SC-002**: listagem/filtros < 1s para até 1.000 tarefas.
- **SC-003**: operações inválidas retornam erro padronizado sem derrubar o servidor.
