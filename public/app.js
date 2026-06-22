// Frontend do TaskFlow — consome a API REST /api/tasks via fetch.
const API = '/api/tasks';
const STATUSES = ['aberta', 'em andamento', 'concluída'];
const $ = (id) => document.getElementById(id);

const filters = { status: '', priority: '', assignee: '' };

// Mapeia status -> token de classe CSS (sem espaços/acentos).
const statusToken = (s) =>
  s === 'aberta' ? 'aberta' : s === 'concluída' ? 'concluida' : 'andamento';

const initial = (name) => (name?.trim()?.[0] || '?').toUpperCase();

function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) +
    ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function buildQuery() {
  const p = new URLSearchParams();
  if (filters.status) p.set('status', filters.status);
  if (filters.priority) p.set('priority', filters.priority);
  if (filters.assignee.trim()) p.set('assignee', filters.assignee.trim());
  const qs = p.toString();
  return qs ? `${API}?${qs}` : API;
}

// --- Toasts ---
function toast(message, type = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  $('toast-wrap').appendChild(el);
  setTimeout(() => {
    el.classList.add('hide');
    el.addEventListener('animationend', () => el.remove());
  }, 2600);
}

// --- Render ---
function renderStats(all) {
  $('stat-total').textContent = all.length;
  $('stat-aberta').textContent = all.filter((t) => t.status === 'aberta').length;
  $('stat-andamento').textContent = all.filter((t) => t.status === 'em andamento').length;
  $('stat-concluida').textContent = all.filter((t) => t.status === 'concluída').length;
}

function renderTasks(tasks) {
  $('count').textContent = tasks.length;
  const list = $('list');
  list.innerHTML = '';

  if (tasks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.innerHTML = '<span class="emoji">🗂️</span>Nenhuma tarefa encontrada.';
    list.appendChild(empty);
    return;
  }

  for (const t of tasks) {
    const card = document.createElement('article');
    card.className = 'task' + (t.status === 'concluída' ? ' done' : '');

    const rail = document.createElement('div');
    rail.className = `rail ${statusToken(t.status)}`;

    const body = document.createElement('div');
    body.className = 'body';

    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = t.title;
    body.appendChild(title);

    if (t.description) {
      const desc = document.createElement('div');
      desc.className = 'desc';
      desc.textContent = t.description;
      body.appendChild(desc);
    }

    const meta = document.createElement('div');
    meta.className = 'meta';

    const badge = document.createElement('span');
    badge.className = `badge ${t.priority}`;
    badge.innerHTML = '<span class="pip"></span>';
    badge.appendChild(document.createTextNode(t.priority));
    meta.appendChild(badge);

    if (t.assignee) {
      const who = document.createElement('span');
      who.className = 'assignee';
      const av = document.createElement('span');
      av.className = 'avatar';
      av.textContent = initial(t.assignee);
      who.appendChild(av);
      who.appendChild(document.createTextNode(t.assignee));
      meta.appendChild(who);
    }

    const date = document.createElement('span');
    date.className = 'date';
    date.textContent = '🕓 ' + fmtDate(t.createdAt);
    meta.appendChild(date);

    body.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'actions';

    const sel = document.createElement('select');
    sel.className = 'status-select';
    sel.title = 'Mudar status';
    for (const s of STATUSES) {
      const opt = document.createElement('option');
      opt.value = s;
      opt.textContent = s;
      if (s === t.status) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => updateStatus(t.id, sel.value));

    const del = document.createElement('button');
    del.className = 'icon-btn';
    del.title = 'Remover';
    del.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/></svg>';
    del.addEventListener('click', () => removeTask(t.id, t.title));

    actions.appendChild(sel);
    actions.appendChild(del);

    card.appendChild(rail);
    card.appendChild(body);
    card.appendChild(actions);
    list.appendChild(card);
  }
}

// --- Data ---
async function refresh() {
  try {
    const all = await (await fetch(API)).json();
    renderStats(all);
    const hasFilter = filters.status || filters.priority || filters.assignee.trim();
    const tasks = hasFilter ? await (await fetch(buildQuery())).json() : all;
    renderTasks(tasks);
  } catch {
    toast('Falha ao carregar tarefas. O servidor está rodando?', 'error');
  }
}

async function createTask(evt) {
  evt.preventDefault();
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
    toast('Tarefa criada com sucesso!', 'ok');
    refresh();
  } else {
    const data = await res.json().catch(() => ({}));
    toast(data?.error?.message || 'Falha ao criar tarefa.', 'error');
  }
}

async function updateStatus(id, status) {
  const res = await fetch(`${API}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (res.ok) toast(`Status atualizado para "${status}".`, 'ok');
  else toast('Falha ao atualizar status.', 'error');
  refresh();
}

async function removeTask(id, title) {
  if (!confirm(`Remover a tarefa "${title}"?`)) return;
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
  if (res.status === 204) toast('Tarefa removida.', 'ok');
  else toast('Falha ao remover.', 'error');
  refresh();
}

// --- Eventos ---
$('create-form').addEventListener('submit', createTask);

document.querySelectorAll('#f-status-group .seg').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#f-status-group .seg').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    filters.status = btn.dataset.status;
    refresh();
  });
});

$('f-priority').addEventListener('change', (e) => { filters.priority = e.target.value; refresh(); });

let typing;
$('f-assignee').addEventListener('input', (e) => {
  filters.assignee = e.target.value;
  clearTimeout(typing);
  typing = setTimeout(refresh, 250);
});

$('clear-filters').addEventListener('click', () => {
  filters.status = ''; filters.priority = ''; filters.assignee = '';
  $('f-priority').value = '';
  $('f-assignee').value = '';
  document.querySelectorAll('#f-status-group .seg').forEach((b) => b.classList.remove('active'));
  document.querySelector('#f-status-group .seg[data-status=""]').classList.add('active');
  refresh();
});

refresh();
