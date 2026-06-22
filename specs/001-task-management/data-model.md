# Phase 1 — Data Model: TaskFlow MVP

## Entidade: Task (Tarefa)

Representa uma unidade de trabalho/ticket interno do time.

| Campo         | Tipo                | Obrigatório | Regras / Validação |
|---------------|---------------------|-------------|--------------------|
| `id`          | string (UUID)       | sim (gerado)| Gerado pelo sistema via `crypto.randomUUID()`; imutável. |
| `title`       | string              | **sim**     | Não vazio após `trim` (FR-002); máx. 200 caracteres. |
| `description` | string              | não         | Default `""`; máx. 2000 caracteres. |
| `status`      | enum                | sim         | Um dentre `aberta` \| `em andamento` \| `concluída`. Default `aberta` na criação (FR-004). |
| `priority`    | enum                | sim         | Um dentre `baixa` \| `média` \| `alta`. Default `média` se omitido na criação. |
| `assignee`    | string              | não         | Nome/identificador textual do responsável; default `""`. |
| `createdAt`   | string (ISO 8601)   | sim (gerado)| Definido na criação; imutável (FR-003). |
| `updatedAt`   | string (ISO 8601)   | sim (gerado)| Igual a `createdAt` na criação; atualizado a cada alteração (FR-008). |

### Valores permitidos (enums)

- **status**: `aberta`, `em andamento`, `concluída` (FR-011)
- **priority**: `baixa`, `média`, `alta` (FR-012)

### Regras de validação (origem nos requisitos)

1. `title` obrigatório e não vazio → senão erro `VALIDATION_ERROR` (HTTP 400). (FR-002)
2. `status` fora do enum → erro `INVALID_STATUS` (HTTP 422). (FR-011)
3. `priority` fora do enum → erro `INVALID_PRIORITY` (HTTP 422). (FR-012)
4. Operação sobre `id` inexistente → erro `NOT_FOUND` (HTTP 404). (FR-013)
5. Em atualização, apenas os campos enviados são alterados (patch parcial); `id`/`createdAt`
   nunca mudam; `updatedAt` é sempre recalculado.

### Transições de status

Não há máquina de estados obrigatória no MVP (ver *Assumptions* do spec). Qualquer status válido
pode ser atribuído diretamente; a validação se limita ao conjunto de valores permitidos.

### Relacionamentos

Nenhum no MVP — entidade única. `assignee` é texto livre (sem entidade Usuário), conforme decisão
de escopo do spec.

## Coleção persistida

`data/tasks.json` contém um array de objetos `Task`:

```json
[
  {
    "id": "f1c2...",
    "title": "Trocar notebook da Ana",
    "description": "Equipamento com defeito na tela",
    "status": "aberta",
    "priority": "alta",
    "assignee": "Ana",
    "createdAt": "2026-06-22T13:00:00.000Z",
    "updatedAt": "2026-06-22T13:00:00.000Z"
  }
]
```
