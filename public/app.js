// Frontend do TaskFlow — consome a API REST /api/tasks via fetch.
const API = '/api/tasks';
const STATUSES = ['aberta', 'em andamento', 'concluída'];

const $ = (id) => document.getElementById(id);

function buildQuery() {
  const params = new URLSearchParams();
  const status = $('f-status').value;
  const priority = $('f-priority').value;
  const assignee = $('f-assignee').value.trim();
  if (status) params.set('status', status);
  if (priority) params.set('priority', priority);
  if (assignee) params.set('assignee', assignee);
  const qs = params.toString();
  return qs ? `${API}?${qs}` : API;
}

async function loadTasks() {
  const res = await fetch(buildQuery());
  const tasks = await res.json();
  renderTasks(tasks);
}

function renderTasks(tasks) {
  $('count').textContent = tasks.length;
  const list = $('list');
  list.innerHTML = '';
  if (tasks.length === 0) {
    list.innerHTML = '<p class="empty">Nenhuma tarefa encontrada.</p>';
    return;
  }
  for (const t of tasks) {
    const el = document.createElement('div');
    el.className = 'task';
    el.innerHTML = `
      <div class="top">
        <span class="title"></span>
        <span class="badge ${t.priority}">${t.priority}</span>
      </div>
      <div class="desc"></div>
      <div class="meta">
        <label>Status
          <select class="status"></select>
        </label>
        <span>👤 <span class="assignee"></span></span>
        <button class="danger" type="button">Remover</button>
      </div>`;
    el.querySelector('.title').textContent = t.title;
    el.querySelector('.desc').textContent = t.description || '';
    el.querySelector('.assignee').textContent = t.assignee || '—';

    const sel = el.querySelector('.status');
    for (const s of STATUSES) {
      const opt = document.createElement('option');
      opt.value = s;
      opt.textContent = s;
      if (s === t.status) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => updateStatus(t.id, sel.value));
    el.querySelector('.danger').addEventListener('click', () => removeTask(t.id));
    list.appendChild(el);
  }
}

async function createTask(evt) {
  evt.preventDefault();
  const msg = $('create-msg');
  msg.textContent = '';
  const body = {
    title: $('title').value,
    description: $('description').value,
    priority: $('priority').value,
    assignee: $('assignee').value,
  };
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (res.ok) {
    $('create-form').reset();
    $('priority').value = 'média';
    msg.textContent = 'Tarefa criada!';
    msg.className = 'msg ok';
    loadTasks();
  } else {
    const data = await res.json().catch(() => ({}));
    msg.textContent = data?.error?.message || 'Falha ao criar.';
    msg.className = 'msg error';
  }
}

async function updateStatus(id, status) {
  await fetch(`${API}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  loadTasks();
}

async function removeTask(id) {
  await fetch(`${API}/${id}`, { method: 'DELETE' });
  loadTasks();
}

$('create-form').addEventListener('submit', createTask);
$('apply-filters').addEventListener('click', loadTasks);
$('clear-filters').addEventListener('click', () => {
  $('f-status').value = '';
  $('f-priority').value = '';
  $('f-assignee').value = '';
  loadTasks();
});

loadTasks();
