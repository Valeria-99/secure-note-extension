// Прості утиліти для шифрування, розшифрування, роботи з доменами та збереження нотаток.
// Без бібліотек, просто ванільний JS.

// Base64 кодування з підтримкою юнікоду
export function toBase64(str) {
  const enc = new TextEncoder();
  const bytes = enc.encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

// Base64 декодування
export function decodeBase64(base64) {
  try {
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const dec = new TextDecoder();
    return dec.decode(bytes);
  } catch (err) {
    return '';
  }
}

// Примітивний шифр Цезаря (тільки латинські літери)
export function shiftText(text, shift) {
  const s = (shift % 26 + 26) % 26;
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      result += String.fromCharCode(((code - 65 + s) % 26) + 65);
    } else if (code >= 97 && code <= 122) {
      result += String.fromCharCode(((code - 97 + s) % 26) + 97);
    } else {
      result += text[i];
    }
  }
  return result;
}

export function unshiftText(text, shift) {
  return shiftText(text, -shift);
}

// Екранування HTML — щоб не було XSS
export function cleanHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Генерує ключ для збереження нотаток по домену
export function getStorageKey(url) {
  try {
    const u = new URL(url);
    return `notes:${u.hostname}`;
  } catch (err) {
    return 'notes:unknown';
  }
}

// Отримує нотатки з локального сховища
export async function loadNotes(key) {
  return new Promise((resolve) => {
    chrome.storage.local.get([key], (res) => {
      resolve(Array.isArray(res[key]) ? res[key] : []);
    });
  });
}

// Зберігає нотатки в локальне сховище
export async function saveNotes(key, notes) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [key]: notes }, () => resolve());
  });
}

// Проста генерація ID (може бути не унікальна на 100%)
export function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Шифрує текст обраним методом
export function encrypt(text, method, opts = {}) {
  if (method === 'caesar') return shiftText(text, opts.shift || 3);
  return toBase64(text);
}

// Розшифровує текст
export function decrypt(text, method, opts = {}) {
  if (method === 'caesar') return unshiftText(text, opts.shift || 3);
  return decodeBase64(text);
}
