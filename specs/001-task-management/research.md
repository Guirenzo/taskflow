# Phase 0 — Research: TaskFlow MVP

Objetivo: resolver as escolhas técnicas do `plan.md`, registrando decisão, racional e alternativas
consideradas. Não restaram marcadores `NEEDS CLARIFICATION`.

## Decisão 1 — Runtime e framework HTTP: Node.js + Express

- **Decision**: Node.js 20+ com Express 4 como única dependência de runtime.
- **Rationale**: Stack amplamente conhecida pelo time de TI/Ops, ecossistema maduro, camada HTTP
  mínima que não impõe arquitetura. Atende folgadamente as metas de performance (SC-002).
- **Alternatives considered**:
  - *Fastify*: mais rápido, mas o ganho é irrelevante para o volume do MVP; adiciona conceitos.
  - *NestJS*: estrutura rica, porém pesada e opinativa — violaria o Princípio IV (YAGNI).
  - *http nativo*: zero dependências, mas roteamento/parse manuais aumentam código e risco.

## Decisão 2 — Persistência: arquivo JSON via repositório

- **Decision**: Persistir tarefas em `data/tasks.json` através de um módulo `jsonTaskRepository`
  com leitura/escrita atômica e API isolando o resto do sistema do mecanismo de storage.
- **Rationale**: Zero infraestrutura para subir/entregar; atende o volume esperado (alguns
  milhares). O isolamento via repositório permite trocar por SQLite/Postgres no futuro sem mexer
  no serviço (Princípio IV + II).
- **Alternatives considered**:
  - *SQLite*: mais robusto p/ concorrência, mas adiciona dependência (eventualmente nativa);
    adiado até haver necessidade real.
  - *PostgreSQL*: overkill para um MVP de equipe pequena.

## Decisão 3 — Identificadores: `crypto.randomUUID()`

- **Decision**: Gerar o `id` de cada tarefa com `crypto.randomUUID()` (embutido no Node).
- **Rationale**: Únicos, sem dependência externa, seguros sob concorrência (FR-003).
- **Alternatives considered**:
  - *Sequencial incremental*: simples, mas suscetível a colisão/condição de corrida no store JSON.
  - *nanoid*: ótimo, porém é dependência desnecessária dado o built-in.

## Decisão 4 — Testes: `node:test` + `fetch`

- **Decision**: Usar o runner embutido `node:test` com `node:assert`. Testes de endpoint sobem o
  app numa porta efêmera e usam o `fetch` global. Comando único `npm test` (`node --test`).
- **Rationale**: Sem dependências de teste; cobre regra de negócio (unit) e contrato HTTP
  (integration), satisfazendo o Princípio III com mínimo atrito.
- **Alternatives considered**:
  - *Jest/Vitest*: mais recursos (mocks, watch), mas dependência grande para um MVP.
  - *Mocha + supertest*: combinação clássica, porém duas dependências a mais.

## Decisão 5 — Frontend: estático vanilla servido pelo Express

- **Decision**: Uma página `public/index.html` + `app.js` + `styles.css` consumindo a API via
  `fetch`. Servida como estático pelo próprio Express.
- **Rationale**: Uma única tela não justifica framework/build (Princípio IV). Mantém o deploy
  trivial (um processo Node).
- **Alternatives considered**:
  - *React + Vite*: produtivo em apps grandes, mas overkill e adiciona toolchain de build.

## Decisão 6 — Formato de erro e logs

- **Decision**: Toda resposta de erro segue `{ "error": { "code", "message" } }` com HTTP
  semântico (400 validação, 404 não encontrado, 422 valor inválido). Logs estruturados (JSON)
  para criação/alteração/remoção e erros.
- **Rationale**: Atende o Princípio V (observabilidade/erros claros) e o SC-003 (100% das
  operações inválidas retornam mensagem compreensível sem derrubar o sistema).
- **Alternatives considered**:
  - *Mensagens de erro livres por endpoint*: inconsistente para quem consome a API.
