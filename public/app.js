const $ = (s) => document.querySelector(s);
const USERS = ['alice', 'bob'];
const editor = $('#editor');
const titleInput = $('#title');

let user = 'alice';
let current = null;
let savedSnapshot = '';
let statusTimer;

const nameOf = (u) => u.charAt(0).toUpperCase() + u.slice(1);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const use = document.createElementNS(ns, 'use');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
}

/* ---------- Feedback ---------- */

function status(message, kind = 'info') {
  clearTimeout(statusTimer);
  const box = $('#status');
  box.hidden = !message;
  box.className = 'status ' + kind;
  $('#status-text').textContent = message;
  const glyph = { info: 'info', success: 'check', error: 'alert' }[kind];
  $('#status-icon').setAttribute('href', '#i-' + glyph);
  if (kind === 'success') statusTimer = setTimeout(() => status(''), 4000);
}

const show = async (fn) => {
  try {
    await fn();
  } catch (e) {
    status(e.message, 'error');
  }
};

/* ---------- API ---------- */

const api = async (path, method = 'GET', body) => {
  const r = await fetch('/api/documents' + path, {
    method,
    headers: { 'X-User': user, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const d = await r.json();
  if (!r.ok) throw Error(d.error);
  return d;
};

/* ---------- HTML sanitizing ---------- */

const ALLOWED = ['B', 'STRONG', 'I', 'EM', 'U', 'H1', 'H2', 'P', 'DIV', 'BR', 'UL', 'OL', 'LI'];
const DROPPED = ['SCRIPT', 'STYLE', 'IFRAME', 'IMG', 'SVG'];

const safe = (html) => {
  const p = new DOMParser().parseFromString(html, 'text/html');
  const clean = (n) => {
    for (const c of [...n.childNodes]) {
      if (c.nodeType !== 1) continue;
      if (!ALLOWED.includes(c.tagName)) {
        if (DROPPED.includes(c.tagName)) {
          c.remove();
        } else {
          clean(c);
          c.replaceWith(...c.childNodes);
        }
        continue;
      }
      for (const a of [...c.attributes]) c.removeAttribute(a.name);
      clean(c);
    }
  };
  clean(p.body);
  return p.body.innerHTML;
};

/* ---------- Document list ---------- */

function docItem(d) {
  const b = el('button', 'doc ' + d.access);
  b.type = 'button';
  b.title = d.title;
  if (current && current.id === d.id) b.setAttribute('aria-current', 'true');

  let meta = 'Only you';
  if (d.access === 'shared') meta = 'From ' + nameOf(d.owner);
  else if (d.sharedWith.length) meta = 'Shared with ' + d.sharedWith.map(nameOf).join(', ');

  const text = el('span', 'doc-text');
  text.append(el('span', 'doc-title', d.title), el('span', 'doc-meta', meta));
  b.append(icon(d.access === 'shared' ? 'users' : 'doc'), text);
  b.onclick = () => show(() => open(d.id));
  return b;
}

async function list() {
  const docs = await api('');
  const emptyText = {
    owned: 'No documents yet. Create one to get started.',
    shared: 'Nothing shared with you yet.',
  };
  for (const kind of ['owned', 'shared']) {
    const items = docs.filter((d) => d.access === kind);
    const box = $('#' + kind);
    $('#' + kind + '-count').textContent = items.length;
    box.replaceChildren(...items.map(docItem));
    if (!items.length) box.append(el('p', 'empty', emptyText[kind]));
  }
}

/* ---------- Editor state ---------- */

const snapshot = () => JSON.stringify([titleInput.value, safe(editor.innerHTML)]);

function markSaved() {
  savedSnapshot = snapshot();
  refreshEditorState();
}

function refreshEditorState() {
  const text = editor.textContent.trim();
  const words = editor.innerText.trim().split(/\s+/).filter(Boolean).length;
  $('#words').textContent = words + (words === 1 ? ' word' : ' words');
  editor.classList.toggle('empty-editor', !text && !editor.querySelector('li, h1, h2'));

  const dirty = snapshot() !== savedSnapshot;
  $('#save-state').textContent = dirty ? 'Unsaved changes' : 'All changes saved';
  $('#save-state').classList.toggle('dirty', dirty);
}

function refreshToolbar() {
  const sel = getSelection();
  const inside = sel.rangeCount > 0 && editor.contains(sel.anchorNode);
  for (const b of document.querySelectorAll('[aria-pressed][data-cmd]')) {
    b.setAttribute('aria-pressed', String(inside && document.queryCommandState(b.dataset.cmd)));
  }
}

/* ---------- Sharing panel ---------- */

function personRow(person, role) {
  const li = el('li');
  const avatar = el('span', 'avatar', nameOf(person)[0]);
  avatar.dataset.person = person;
  avatar.setAttribute('aria-hidden', 'true');
  const info = el('span');
  info.append(el('strong', '', nameOf(person) + (person === user ? ' (you)' : '')), el('small', '', role));
  li.append(avatar, info);
  return li;
}

function renderSharing() {
  const isOwner = current.owner === user;
  const candidates = USERS.filter((u) => u !== user && !current.sharedWith.includes(u));

  $('#access').textContent = isOwner ? 'You own this document' : 'Shared with you';
  $('#access').classList.toggle('shared', !isOwner);
  $('#people').replaceChildren(
    personRow(current.owner, 'Owner'),
    ...current.sharedWith.map((u) => personRow(u, 'Can edit')),
  );

  $('#share-controls').hidden = !isOwner || !candidates.length;
  $('#shareUser').replaceChildren(...candidates.map((u) => new Option(nameOf(u), u)));

  if (!isOwner) $('#share-note').textContent = 'You can edit this document. Only ' + nameOf(current.owner) + ' can share it.';
  else if (candidates.length) $('#share-note').textContent = 'People you add can read and edit this document.';
  else $('#share-note').textContent = 'Everyone on the team has access. Switch user at the top to see their view.';
}

/* ---------- Actions ---------- */

async function open(id) {
  current = await api('/' + id);
  $('#welcome').hidden = true;
  $('#workspace').hidden = false;
  titleInput.value = current.title;
  editor.innerHTML = safe(current.content);
  markSaved();
  renderSharing();
  refreshToolbar();
  status('');
  if (matchMedia('(max-width: 760px)').matches) $('.content').scrollIntoView();
  await list();
}

async function create(title = 'Untitled document', content = '') {
  const d = await api('', 'POST', { title, content });
  await open(d.id);
}

async function save() {
  if (!current) return;
  if (!titleInput.value.trim()) {
    titleInput.focus();
    throw Error('Add a document title before saving.');
  }
  const d = await api('/' + current.id, 'PATCH', {
    title: titleInput.value,
    content: safe(editor.innerHTML),
    version: current.version,
  });
  current = d;
  titleInput.value = d.title;
  markSaved();
  status('Document saved.', 'success');
  await list();
}

async function importFile(f) {
  if (!f) return;
  $('#upload').value = '';
  if (!/\.(txt|md)$/i.test(f.name) || f.size > 50000) throw Error('Use a .txt or .md file up to 50 KB.');
  const text = await f.text();
  const escaped = text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  await create(f.name.replace(/\.(txt|md)$/i, ''), '<p>' + escaped.replace(/\n/g, '<br>') + '</p>');
  status(/\.md$/i.test(f.name) ? 'File imported. Markdown is kept as plain text.' : 'File imported as a new document.', 'success');
}

function startNew() {
  show(async () => {
    await create();
    titleInput.focus();
    titleInput.select();
  });
}

/* ---------- Events ---------- */

$('#status').onclick = () => status('');
$('#new').onclick = startNew;
$('[data-action="new"]').onclick = startNew;
$('[data-action="import"]').onclick = () => $('#upload').click();
$('#save').onclick = () => show(save);

for (const b of document.querySelectorAll('[data-user]')) {
  b.onclick = () => show(async () => {
    if (b.dataset.user === user) return;
    user = b.dataset.user;
    for (const other of document.querySelectorAll('[data-user]')) {
      other.setAttribute('aria-pressed', String(other.dataset.user === user));
    }
    current = null;
    $('#workspace').hidden = true;
    $('#welcome').hidden = false;
    $('#greeting').textContent = 'Welcome, ' + nameOf(user);
    status('');
    await list();
  });
}

$('#share').onclick = () => show(async () => {
  const target = $('#shareUser').value;
  current = await api('/' + current.id + '/share', 'POST', { user: target });
  renderSharing();
  status(nameOf(target) + ' can now edit this document.', 'success');
  await list();
});

for (const b of document.querySelectorAll('[data-cmd]')) {
  b.onmousedown = (e) => e.preventDefault();
  b.onclick = () => {
    const sel = getSelection();
    if (!sel.rangeCount || !editor.contains(sel.anchorNode)) editor.focus();
    document.execCommand(b.dataset.cmd, false, b.dataset.value || null);
    editor.focus();
    refreshEditorState();
    refreshToolbar();
  };
}

editor.addEventListener('input', refreshEditorState);
titleInput.addEventListener('input', refreshEditorState);
document.addEventListener('selectionchange', refreshToolbar);
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && current) {
    e.preventDefault();
    show(save);
  }
});

editor.addEventListener('paste', (e) => {
  e.preventDefault();
  document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
});

$('#upload').onchange = () => show(() => importFile($('#upload').files[0]));

const dropzone = $('#dropzone');
dropzone.ondragover = (e) => { e.preventDefault(); dropzone.classList.add('dragging'); };
dropzone.ondragleave = () => dropzone.classList.remove('dragging');
dropzone.ondrop = (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragging');
  show(() => importFile(e.dataTransfer.files[0]));
};

show(list);
