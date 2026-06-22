# Feature Specification: Gerenciamento de Tarefas/Tickets (TaskFlow MVP)

**Feature Branch**: `001-task-management`

**Created**: 2026-06-22

**Status**: Draft

**Input**: User description: "TaskFlow — um gerenciador interno de tarefas/tickets para times de TI/Ops: criar, listar, atualizar, remover e filtrar tarefas com status, prioridade e responsável."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registrar e listar tarefas (Priority: P1)

Um membro do time de TI/Ops precisa registrar uma demanda de trabalho. Ele informa um título,
uma descrição opcional, a prioridade e quem é o responsável. A tarefa passa a aparecer na lista
de tarefas do time, para que todos saibam o que existe a fazer.

**Why this priority**: Sem registrar e visualizar tarefas não há produto. Esta é a fatia mínima
que já entrega valor (substitui anotações soltas/planilhas) e viabiliza o MVP.

**Independent Test**: Pode ser totalmente testada criando uma tarefa e, em seguida, listando as
tarefas e confirmando que a recém-criada aparece com os dados informados.

**Acceptance Scenarios**:

1. **Given** nenhuma tarefa cadastrada, **When** o usuário cria uma tarefa com título "Trocar
   notebook", prioridade "alta" e responsável "Ana", **Then** a tarefa é criada com status
   "aberta", um identificador único e data de criação registrada.
2. **Given** uma tarefa já cadastrada, **When** o usuário solicita a lista de tarefas, **Then** a
   tarefa aparece na lista com todos os seus dados.
3. **Given** o usuário não informa título, **When** tenta criar a tarefa, **Then** a criação é
   rejeitada com uma mensagem clara indicando que o título é obrigatório.

---

### User Story 2 - Atualizar e encerrar tarefas (Priority: P2)

À medida que o trabalho avança, o responsável precisa mudar o status da tarefa (de "aberta" para
"em andamento" e depois "concluída"), corrigir dados ou remover uma tarefa criada por engano.

**Why this priority**: Acompanhar o progresso é o segundo maior valor. Depende de já existirem
tarefas (US1), mas é o que transforma a lista em uma ferramenta de gestão de fato.

**Independent Test**: Pode ser testada criando uma tarefa, alterando seu status para "concluída"
e confirmando que a mudança e a data de atualização foram persistidas; e removendo a tarefa e
confirmando que ela some da lista.

**Acceptance Scenarios**:

1. **Given** uma tarefa "aberta", **When** o usuário altera o status para "concluída", **Then** a
   tarefa passa a "concluída" e sua data de última atualização é registrada.
2. **Given** uma tarefa existente, **When** o usuário edita título/descrição/prioridade/responsável,
   **Then** os novos valores são persistidos.
3. **Given** uma tarefa existente, **When** o usuário a remove, **Then** ela deixa de aparecer na
   lista.
4. **Given** um identificador inexistente, **When** o usuário tenta atualizar ou remover, **Then** o
   sistema responde com erro claro de "tarefa não encontrada".

---

### User Story 3 - Filtrar e priorizar o trabalho (Priority: P3)

Com muitas tarefas, o usuário precisa focar. Ele filtra a lista por status, prioridade e/ou
responsável para enxergar apenas o que importa naquele momento.

**Why this priority**: Aumenta a produtividade quando o volume cresce, mas não é necessária para o
MVP funcionar. É um aprimoramento sobre a listagem básica da US1.

**Independent Test**: Pode ser testada cadastrando tarefas com status/prioridades/responsáveis
diferentes e confirmando que cada filtro (e suas combinações) retorna exatamente o subconjunto
esperado.

**Acceptance Scenarios**:

1. **Given** tarefas com status variados, **When** o usuário filtra por status "em andamento",
   **Then** apenas tarefas "em andamento" são retornadas.
2. **Given** tarefas de responsáveis diferentes, **When** o usuário filtra por responsável "Ana" e
   prioridade "alta", **Then** apenas as tarefas que atendem aos dois critérios são retornadas.

---

### Edge Cases

- Criar tarefa sem título → rejeitar com mensagem clara (não criar registro).
- Criar/atualizar com prioridade ou status fora dos valores permitidos → rejeitar com mensagem.
- Atualizar/remover/consultar tarefa com identificador inexistente → erro "não encontrada".
- Listar quando não há tarefas → retornar lista vazia (não é erro).
- Filtro sem resultados → retornar lista vazia (não é erro).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST permitir criar uma tarefa com título (obrigatório), descrição
  (opcional), prioridade e responsável.
- **FR-002**: O sistema MUST rejeitar a criação de uma tarefa sem título, informando o motivo.
- **FR-003**: Toda tarefa criada MUST receber um identificador único e registrar a data/hora de
  criação.
- **FR-004**: Toda tarefa nova MUST iniciar com status "aberta".
- **FR-005**: O sistema MUST listar todas as tarefas existentes.
- **FR-006**: Usuários MUST poder consultar uma tarefa específica pelo seu identificador.
- **FR-007**: Usuários MUST poder atualizar título, descrição, prioridade, responsável e status de
  uma tarefa existente.
- **FR-008**: O sistema MUST registrar a data/hora da última atualização sempre que uma tarefa for
  alterada.
- **FR-009**: Usuários MUST poder remover uma tarefa.
- **FR-010**: O sistema MUST permitir filtrar a lista por status, prioridade e responsável, de
  forma combinável.
- **FR-011**: O status de uma tarefa MUST ser um dentre: "aberta", "em andamento", "concluída".
- **FR-012**: A prioridade de uma tarefa MUST ser uma dentre: "baixa", "média", "alta".
- **FR-013**: O sistema MUST retornar uma mensagem de erro clara quando a tarefa solicitada não
  existir.
- **FR-014**: As tarefas MUST persistir entre reinícios do sistema.

### Key Entities *(include if feature involves data)*

- **Tarefa (Task)**: representa uma unidade de trabalho/ticket do time. Atributos: identificador
  único, título, descrição, status, prioridade, responsável, data de criação, data de última
  atualização.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um usuário consegue registrar uma nova tarefa em menos de 30 segundos.
- **SC-002**: A listagem e os filtros retornam resultados em menos de 1 segundo para até 1.000
  tarefas cadastradas.
- **SC-003**: 100% das operações inválidas (tarefa sem título, identificador inexistente, valor de
  status/prioridade inválido) retornam mensagem compreensível, sem o sistema falhar/travar.
- **SC-004**: Um novo membro do time consegue criar, filtrar e concluir uma tarefa sem treinamento,
  na primeira tentativa.

## Assumptions

- O "responsável" é identificado por um nome/identificador textual; não há cadastro/autenticação de
  usuários no MVP.
- Não há controle de permissões por papel no MVP — qualquer membro do time pode criar, editar e
  remover tarefas.
- O volume esperado é de até alguns milhares de tarefas no v1; escala maior está fora de escopo.
- Suporte mobile dedicado está fora de escopo no v1 (uma interface web simples é suficiente).
- Notificações por email/push estão fora de escopo no v1.
- Não há transições de status obrigatórias (qualquer status válido pode ser definido diretamente);
  a validação se limita ao conjunto de valores permitidos.
