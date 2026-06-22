// Frontend do TaskFlow — consome a API REST /api/tasks via fetch.
const API = '/api/tasks';
const $ = (id) => document.getElementById(id);

const COLORS = {
  baixa: '#34d399', média: '#f5b73d', alta: '#fb7185',
  aberta: '#60a5fa', 'em andamento': '#f5b73d', concluída: '#34d399',
};

const PRIORITY_OPTS = [
  { value: 'baixa', label: 'Baixa', color: COLORS.baixa },
  { value: 'média', label: 'Média', color: COLORS.média },
  { value: 'alta', label: 'Alta', color: COLORS.alta },
];
const STATUS_OPTS = [
  { value: 'aberta', label: 'Aberta', color: COLORS.aberta },
  { value: 'em andamento', label: 'Em andamento', color: COLORS['em andamento'] },
  { value: 'concluída', label: 'Concluída', color: COLORS.concluída },
];

const filters = { status: '', priority: '', assignee: '' };

const statusToken = (s) => (s === 'aberta' ? 'aberta' : s === 'concluída' ? 'concluida' : 'andamento');
const initial = (name) => (name?.trim()?.[0] || '?').toUpperCase();

function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
    ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}
function relTime(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  const d = Math.floor(diff / 86400);
  if (d >= 1) return `há ${d}d`;
  const h = Math.floor(diff / 3600);
  if (h >= 1) return `há ${h}h`;
  const m = Math.floor(diff / 60);
  if (m >= 1) return `há ${m}min`;
  return 'agora';
}

const CHEVRON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 6"/></svg>';

// ---------- Custom Select ----------
const openSelects = new Set();
function closeAllSelects() { openSelects.forEach((cs) => cs.classList.remove('open')); openSelects.clear(); }

function createSelect({ options, value, placeholder, onChange, align }) {
  const root = document.createElement('div');
  root.className = 'cs';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'cs-trigger';
  const menu = document.createElement('div');
  menu.className = 'cs-menu' + (align === 'right' ? ' right' : '');
  let current = value ?? '';

  const find = (v) => options.find((o) => o.value === v);

  function renderTrigger() {
    trigger.innerHTML = '';
    const o = find(current);
    if (o?.color) {
      const dot = document.createElement('span'); dot.className = 'cs-dot'; dot.style.background = o.color; trigger.appendChild(dot);
    }
    const lbl = document.createElement('span'); lbl.className = 'cs-label';
    lbl.textContent = o ? o.label : (placeholder || 'Selecionar');
    if (!o) lbl.style.color = 'var(--faint)';
    trigger.appendChild(lbl);
    const ch = document.createElement('span'); ch.className = 'cs-chevron'; ch.innerHTML = CHEVRON; trigger.appendChild(ch);
  }
  function buildMenu() {
    menu.innerHTML = '';
    for (const o of options) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'cs-option' + (o.value === current ? ' sel' : '');
      if (o.color) { const dot = document.createElement('span'); dot.className = 'cs-dot'; dot.style.background = o.color; item.appendChild(dot); }
      const lbl = document.createElement('span'); lbl.className = 'cs-label'; lbl.textContent = o.label; item.appendChild(lbl);
      if (o.value === current) { const ck = document.createElement('span'); ck.className = 'cs-check'; ck.innerHTML = CHECK; item.appendChild(ck); }
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        current = o.value; root._value = current;
        renderTrigger(); buildMenu(); close();
        onChange?.(current);
      });
      menu.appendChild(item);
    }
  }
  function open() { closeAllSelects(); root.classList.add('open'); openSelects.add(root); }
  function close() { root.classList.remove('open'); openSelects.delete(root); }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    root.classList.contains('open') ? close() : open();
  });

  root.appendChild(trigger);
  root.appendChild(menu);
  root._value = current;
  root._set = (v) => { current = v; root._value = v; renderTrigger(); buildMenu(); };
  renderTrigger(); buildMenu();
  return root;
}

document.addEventListener('click', closeAllSelects);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAllSelects(); });

// ---------- Toasts ----------
function toast(message, type = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const icon = type === 'error' ? '⚠️' : '✅';
  el.innerHTML = `<span class="ti">${icon}</span>`;
  el.appendChild(document.createTextNode(message));
  $('toast-wrap').appendChild(el);
  setTimeout(() => { el.classList.add('hide'); el.addEventListener('animationend', () => el.remove()); }, 2600);
}

// ---------- Render ----------
function renderStats(all) {
  const total = all.length;
  const aberta = all.filter((t) => t.status === 'aberta').length;
  const andamento = all.filter((t) => t.status === 'em andamento').length;
  const concluida = all.filter((t) => t.status === 'concluída').length;
  $('stat-total').textContent = total;
  $('stat-aberta').textContent = aberta;
  $('stat-andamento').textContent = andamento;
  $('stat-concluida').textContent = concluida;
  const pct = total ? Math.round((concluida / total) * 100) : 0;
  $('progress-fill').style.width = pct + '%';
  $('progress-label').textContent = `${pct}% concluído`;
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
    title.className = 'title'; title.textContent = t.title;
    body.appendChild(title);

    if (t.description) {
      const desc = document.createElement('div');
      desc.className = 'desc'; desc.textContent = t.description;
      body.appendChild(desc);
    }

    const meta = document.createElement('div');
    meta.className = 'meta';

    const badge = document.createElement('span');
    badge.className = `badge ${t.priority}`;
    const pip = document.createElement('span'); pip.className = 'pip'; badge.appendChild(pip);
    badge.appendChild(document.createTextNode(t.priority));
    meta.appendChild(badge);

    if (t.assignee) {
      const who = document.createElement('span'); who.className = 'assignee';
      const av = document.createElement('span'); av.className = 'avatar'; av.textContent = initial(t.assignee);
      who.appendChild(av); who.appendChild(document.createTextNode(t.assignee));
      meta.appendChild(who);
    }

    const date = document.createElement('span');
    date.className = 'date'; date.title = fmtDate(t.createdAt);
    date.textContent = '🕓 ' + relTime(t.createdAt);
    meta.appendChild(date);

    body.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'actions';
    const statusSel = createSelect({
      options: STATUS_OPTS, value: t.status, align: 'right',
      onChange: (v) => updateStatus(t.id, v),
    });
    actions.appendChild(statusSel);

    const del = document.createElement('button');
    del.className = 'icon-btn'; del.title = 'Remover';
    del.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/></svg>';
    del.addEventListener('click', () => removeTask(t.id, t.title));
    actions.appendChild(del);

    card.appendChild(rail);
    card.appendChild(body);
    card.appendChild(actions);
    list.appendChild(card);
  }
}

// ---------- Data ----------
function buildQuery() {
  const p = new URLSearchParams();
  if (filters.status) p.set('status', filters.status);
  if (filters.priority) p.set('priority', filters.priority);
  if (filters.assignee.trim()) p.set('assignee', filters.assignee.trim());
  const qs = p.toString();
  return qs ? `${API}?${qs}` : API;
}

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
    priority: prioritySelect._value,
    assignee: $('assignee').value,
  };
  const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (res.ok) {
    $('create-form').reset();
    prioritySelect._set('média');
    toast('Tarefa criada com sucesso!', 'ok');
    refresh();
  } else {
    const data = await res.json().catch(() => ({}));
    toast(data?.error?.message || 'Falha ao criar tarefa.', 'error');
  }
}

async function updateStatus(id, status) {
  const res = await fetch(`${API}/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
  toast(res.ok ? `Status atualizado para "${status}".` : 'Falha ao atualizar status.', res.ok ? 'ok' : 'error');
  refresh();
}

async function removeTask(id, title) {
  if (!confirm(`Remover a tarefa "${title}"?`)) return;
  const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
  toast(res.status === 204 ? 'Tarefa removida.' : 'Falha ao remover.', res.status === 204 ? 'ok' : 'error');
  refresh();
}

// ---------- Mount ----------
const prioritySelect = createSelect({ options: PRIORITY_OPTS, value: 'média' });
$('priority-mount').appendChild(prioritySelect);

const filterPrioritySelect = createSelect({
  options: [{ value: '', label: 'Prioridade: todas' }, ...PRIORITY_OPTS],
  value: '', placeholder: 'Prioridade: todas',
  onChange: (v) => { filters.priority = v; refresh(); },
});
$('f-priority-mount').appendChild(filterPrioritySelect);

$('create-form').addEventListener('submit', createTask);

document.querySelectorAll('#f-status-group .seg').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#f-status-group .seg').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    filters.status = btn.dataset.status;
    refresh();
  });
});

let typing;
$('f-assignee').addEventListener('input', (e) => {
  filters.assignee = e.target.value;
  clearTimeout(typing);
  typing = setTimeout(refresh, 250);
});

$('clear-filters').addEventListener('click', () => {
  filters.status = ''; filters.priority = ''; filters.assignee = '';
  filterPrioritySelect._set('');
  $('f-assignee').value = '';
  document.querySelectorAll('#f-status-group .seg').forEach((b) => b.classList.remove('active'));
  document.querySelector('#f-status-group .seg[data-status=""]').classList.add('active');
  refresh();
});

refresh();
