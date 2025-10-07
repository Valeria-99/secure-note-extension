// background.js — сервісний воркер для розширення Chrome (MV3)

// Слухаємо повідомлення від контентного скрипта або інших частин розширення
chrome.runtime.onMessage.addListener((msg, sender, respond) => {
  // Перевіряємо тип повідомлення
  if (!msg || msg.type !== 'OPEN_POPUP') {
    respond({ ok: false, error: 'Невідомий тип повідомлення' });
    return;
  }

  try {
    const popupUrl = chrome.runtime.getURL('popup.html');

    // Отримуємо поточне вікно браузера
    chrome.windows.getCurrent((winErr, currentWindow) => {
      if (winErr || !currentWindow) {
        console.error('Помилка при отриманні поточного вікна:', winErr);
        respond({ ok: false, error: 'Не вдалося отримати поточне вікно' });
        return;
      }

      // Шукаємо активну вкладку (може знадобитися для контексту)
      chrome.tabs.query({ active: true, lastFocusedWindow: true }, (tabErr, tabs) => {
        if (tabErr || !tabs || tabs.length === 0) {
          console.error('Помилка при отриманні активної вкладки:', tabErr);
          respond({ ok: false, error: 'Не вдалося знайти активну вкладку' });
          return;
        }

        // Створюємо нове popup-вікно з нашим інтерфейсом
        chrome.windows.create({
          url: popupUrl,
          type: 'popup',
          width: 360,
          height: 460,
          focused: true
        }, (createErr, newWindow) => {
          if (createErr || !newWindow) {
            console.error('Помилка при створенні popup-вікна:', createErr);
            respond({ ok: false, error: 'Не вдалося створити popup-вікно' });
            return;
          }

          // Успішно відкрито
          respond({ ok: true });
        });
      });
    });
  } catch (err) {
    console.error('Несподівана помилка в обробці повідомлення:', err);
    respond({ ok: false, error: 'Внутрішня помилка сервісу' });
  }
});
