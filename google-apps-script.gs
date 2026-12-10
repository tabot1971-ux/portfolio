/**
 * Google Apps Script для формы заявки.
 *
 * Как подключить:
 * 1. Откройте таблицу → Расширения → Apps Script.
 * 2. Удалите код-заглушку и вставьте этот файл целиком.
 * 3. Развернуть → Новое развёртывание → Веб-приложение.
 *    Execute as: Me, Who has access: Anyone.
 * 4. Скопируйте URL, который заканчивается на /exec,
 *    и вставьте его в assets/js/config.js → sheetsEndpoint.
 *
 * SHEET_ID можно оставить пустым, если скрипт создан из таблицы
 * (Расширения → Apps Script): тогда используется привязанная таблица.
 *
 * Адрес для уведомлений хранится НЕ в коде, а в свойствах скрипта:
 * Проект → Настройки проекта → Свойства скрипта → добавить
 * NOTIFY_EMAIL = адрес (можно несколько через запятую).
 */

const SHEET_ID = ""; // необязательно: ID таблицы, если скрипт отдельный
const SHEET_NAME = "Заявка"; // если лист называется иначе — будет взят первый
const NOTIFY_EMAIL = (PropertiesService.getScriptProperties().getProperty("NOTIFY_EMAIL") || "").trim();
const MAX_REQUESTS_PER_HOUR = 30;

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Honeypot: скрытое поле заполняют только боты.
    if (data.website) {
      return jsonResponse({ ok: true });
    }

    const name = clean(data.name, 60);
    const contact = clean(data.contact, 120);

    if (name.length < 2 || contact.length < 2) {
      return jsonResponse({ ok: false, error: "Invalid payload" });
    }

    if (!allowRequest()) {
      return jsonResponse({ ok: false, error: "Rate limit" });
    }

    const ss = getSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
    if (!sheet) {
      throw new Error("Sheet not found");
    }

    sheet.appendRow([
      new Date(),
      name,
      contact,
      clean(data.type, 40),
      clean(data.message, 1000),
      clean(data.lang, 2),
      clean(data.page, 300)
    ]);

    if (NOTIFY_EMAIL) {
      const emailBody = [
        "Новая заявка с портфолио",
        "",
        "Имя: " + name,
        "Контакт: " + contact,
        "Тип проекта: " + clean(data.type, 40),
        "Задача: " + clean(data.message, 1000),
        "Язык: " + clean(data.lang, 2),
        "Страница: " + clean(data.page, 300),
        "Время: " + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd.MM.yyyy HH:mm"),
        "Таблица: " + ss.getUrl()
      ].join("\n");

      const recipients = NOTIFY_EMAIL
        .split(",")
        .map(function (email) { return email.trim(); })
        .filter(Boolean);

      recipients.forEach(function (to) {
        const options = {
          to: to,
          subject: "Новая заявка с портфолио: " + name,
          body: emailBody
        };

        if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contact)) {
          options.replyTo = contact;
        }

        try {
          MailApp.sendEmail(options);
        } catch (error) {
          console.error("Не удалось отправить письмо на " + to + ": " + error);
        }
      });
    }

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error(error);
    return jsonResponse({ ok: false, error: String(error) });
  }
}

function doGet() {
  return jsonResponse({
    ok: true,
    message: "Portfolio form endpoint is running"
  });
}

function getSpreadsheet() {
  if (SHEET_ID) return SpreadsheetApp.openById(SHEET_ID);

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error("Откройте скрипт из таблицы: Расширения → Apps Script");
  }
  return ss;
}

function clean(value, maxLength) {
  return String(value == null ? "" : value).trim().slice(0, maxLength);
}

function allowRequest() {
  const cache = CacheService.getScriptCache();
  const hour = Math.floor(Date.now() / 3600000);
  const key = "portfolio_hits_" + hour;
  const hits = Number(cache.get(key) || 0);

  if (hits >= MAX_REQUESTS_PER_HOUR) return false;

  cache.put(key, String(hits + 1), 3600);
  return true;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
