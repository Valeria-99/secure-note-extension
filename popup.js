// Імпорт утиліт
import { 
    domainKeyFromUrl, 
    getNotesForDomain, 
    setNotesForDomain, 
    encryptText, 
    decryptText, 
    escapeHtml, 
    generateId 
} from './utils.js';

const els = {
  domain: document.getElementById('domain'),
  method: document.getElementById('method'),
  form: document.getElementById('addForm'),
  noteText: document.getElementById('noteText'),
  list: document.getElementById('list')
};

let currentKey = null; // збереження ключа домену


// Функція ініціалізації при завантаженні попапу
async function init() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const url = tab ? tab.url : 'about:blank';
  const key = domainKeyFromUrl(url);
  currentKey = key;
  try {
    const u = new URL(url);
    els.domain.textContent = u.hostname;
  } catch (_) {
    els.domain.textContent = 'unknown';
  }
  await renderList();
}

// Функція рендингу списку нотаток
async function renderList() {
  const notes = await getNotesForDomain(currentKey);
  els.list.innerHTML = '';
  for (const n of notes.sort((a,b)=>b.createdAt-a.createdAt)) {
    const li = document.createElement('li');
    li.className = 'note';

    const text = document.createElement('div');
    text.className = 'text';
    const method = n.method || 'base64';
    const preview = decryptText(n.textEnc, method, { shift: 3 });
    text.innerHTML = escapeHtml(preview);

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = new Date(n.createdAt).toLocaleString();

    const actions = document.createElement('div');
    actions.className = 'actions';

    const copyBtn = document.createElement('button');
    copyBtn.className = 'icon';
    copyBtn.title = 'Копіювати текст';
    copyBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-6">
  <path fill-rule="evenodd" d="M10.5 3A1.501 1.501 0 0 0 9 4.5h6A1.5 1.5 0 0 0 13.5 3h-3Zm-2.693.178A3 3 0 0 1 10.5 1.5h3a3 3 0 0 1 2.694 1.678c.497.042.992.092 1.486.15 1.497.173 2.57 1.46 2.57 2.929V19.5a3 3 0 0 1-3 3H6.75a3 3 0 0 1-3-3V6.257c0-1.47 1.073-2.756 2.57-2.93.493-.057.989-.107 1.487-.15Z" clip-rule="evenodd" />
</svg>`;

    copyBtn.addEventListener('click', async () => {
      await navigator.clipboard.writeText(preview);
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'icon danger';
    delBtn.title = 'Видалити';
    delBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-6">
  <path fill-rule="evenodd" d="M16.5 4.478v.227a48.816 48.816 0 0 1 3.878.512.75.75 0 1 1-.256 1.478l-.209-.035-1.005 13.07a3 3 0 0 1-2.991 2.77H8.084a3 3 0 0 1-2.991-2.77L4.087 6.66l-.209.035a.75.75 0 0 1-.256-1.478A48.567 48.567 0 0 1 7.5 4.705v-.227c0-1.564 1.213-2.9 2.816-2.951a52.662 52.662 0 0 1 3.369 0c1.603.051 2.815 1.387 2.815 2.951Zm-6.136-1.452a51.196 51.196 0 0 1 3.273 0C14.39 3.05 15 3.684 15 4.478v.113a49.488 49.488 0 0 0-6 0v-.113c0-.794.609-1.428 1.364-1.452Zm-.355 5.945a.75.75 0 1 0-1.5.058l.347 9a.75.75 0 1 0 1.499-.058l-.346-9Zm5.48.058a.75.75 0 1 0-1.498-.058l-.347 9a.75.75 0 0 0 1.5.058l.345-9Z" clip-rule="evenodd" />
</svg>`;
    delBtn.addEventListener('click', async () => {
      const all = await getNotesForDomain(currentKey);
      const rest = all.filter(x => x.id !== n.id);
      await setNotesForDomain(currentKey, rest);
      await renderList();
    });

    actions.appendChild(copyBtn);
    actions.appendChild(delBtn);
    li.appendChild(text);
    li.appendChild(actions);
    li.appendChild(meta);
    els.list.appendChild(li);
  }
}

// Обробник відправки форми для додавання нотатки
els.form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const raw = els.noteText.value.trim();
  if (!raw) return;
  const method = els.method.value;
  const enc = encryptText(raw, method, { shift: 3 });
  const next = await getNotesForDomain(currentKey);
  next.push({ id: generateId(), textEnc: enc, method, createdAt: Date.now() });
  await setNotesForDomain(currentKey, next);
  els.noteText.value = '';
  await renderList();
});

init();


