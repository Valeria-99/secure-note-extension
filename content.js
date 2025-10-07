// Впровадження кнопки нотаток на сторінку
(function () {
  // Перевірка, чи кнопка вже є (щоб не дублювати при SPA-переходах)
  if (window._siteNotesButtonAdded) return;
  window._siteNotesButtonAdded = true;

  // Створюємо саму кнопку
  const addNoteBtn = document.createElement('button');
  addNoteBtn.className = 'site-note-button';
  addNoteBtn.title = 'Додати нотатку для сайту';
  addNoteBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="24" height="24">
  <path fill-rule="evenodd" d="M12 4.5a.75.75 0 0 1 .75.75v6h6a.75.75 0 0 1 0 1.5h-6v6a.75.75 0 0 1-1.5 0v-6h-6a.75.75 0 0 1 0-1.5h6v-6A.75.75 0 0 1 12 4.5Z" clip-rule="evenodd" />
  </svg>`;
  addNoteBtn.setAttribute('aria-label', 'Додати нотатку');
  

  // Бейдж для кількості нотаток 
  const badge = document.createElement('span');
  badge.className = 'note-count-badge';
  badge.style.display = 'none'; // прихований за замовчуванням
  addNoteBtn.appendChild(badge);

  // Обробка кліку — надсилаємо повідомлення до background.js
  addNoteBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'openPopup' });
  });

  // Додаємо кнопку в DOM (в самий кінець <html>)
  document.documentElement.appendChild(addNoteBtn);
})();
