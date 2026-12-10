# Сайт-портфолио Татьяны Ботовой

Статический сайт-портфолио для привлечения клиентов на лендинги, калькуляторы, чат-боты и трекеры.

- Главная с кейсами, услугами, процессом, FAQ и формой заявки.
- 4 отдельные страницы кейсов.
- Переключатель RU / EN.
- Форма заявки с отправкой в Google Таблицу (Google Apps Script).
- Адаптив, анимации, SEO-разметка, страница 404 и политика конфиденциальности.

**Сайт:** https://tabot1971-ux.github.io/portfolio/

![Первый экран сайта](docs/screenshots/portfolio-hero.jpg)

<img src="docs/screenshots/portfolio-mobile.jpg" width="300" alt="Мобильная версия сайта">

---

## Быстрый старт

Сайт не требует сборки: это обычные HTML, CSS и JavaScript.

### Локальный сервер (рекомендуется)

В Windows из папки проекта:

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

Откройте `http://127.0.0.1:8799/`. Остановить сервер — `Ctrl+C`.

Если установлен Python, подойдёт и классический вариант:

```bash
python -m http.server 8000
```

Затем откройте `http://localhost:8000`.

Можно открыть `index.html` напрямую в браузере. Форма в этом режиме работает в демо-режиме.

### Что уже работает без настройки

- Навигация, анимации, мобильное меню.
- Переключение RU / EN (выбор сохраняется в браузере).
- Все страницы кейсов и ссылки на живые проекты.
- Форма: валидация, состояния успеха и ошибки. Заявка сохраняется в `localStorage` как демо.

---

## Настройка

### 1. Контакты

Откройте `assets/js/config.js` и заполните:

```js
const CONFIG = {
  telegramUrl: "https://t.me/username",
  telegramLabel: "@username",
  email: "hello@example.com",
  phone: "+7 (999) 123-45-67",
  phoneLabel: "+7 (999) 123-45-67",
  githubUrl: "https://github.com/tabot1971-ux",
  githubLabel: "github.com/tabot1971-ux",
  sheetsEndpoint: "",
  siteUrl: ""
};
```

Пока поля пустые, соответствующие строки в блоке контактов и футере скрываются. GitHub показывается всегда.

### 2. Форма → Google Таблица

1. Создайте Google Таблицу и назовите лист `Заявка` (если название другое, скрипт возьмёт первый лист).
2. По желанию добавьте заголовки в первой строке:

   `Дата | Имя | Контакт | Тип проекта | Сообщение | Язык | Страница`

3. Откройте **Расширения → Apps Script**.
4. Вставьте содержимое файла `google-apps-script.gs`.
5. Уведомления на почту настраиваются в **свойствах скрипта**, а не в коде: **Настройки проекта → Свойства скрипта → добавить** `NOTIFY_EMAIL` (можно несколько адресов через запятую). Если свойство не задано, письма не отправляются. `SHEET_ID` можно не заполнять: скрипт привязан к таблице.
6. Нажмите **Развернуть → Новое развёртывание → Веб-приложение**:
   - **Execute as:** Me;
   - **Who has access:** Anyone.
7. Скопируйте URL веб-приложения (заканчивается на `/exec`).
8. Вставьте его в `CONFIG.sheetsEndpoint` в `assets/js/config.js`.

> В текущей версии сайта `sheetsEndpoint` уже заполнен: форма отправляет заявки в лист «Заявка».

После этого форма начнёт отправлять заявки в таблицу. Если задано свойство `NOTIFY_EMAIL` — ещё и письма на почту.

> Важно: Apps Script не отдаёт CORS-заголовки, поэтому используется `fetch` в режиме `no-cors`. Успех определяется по отсутствию сетевой ошибки. Проверьте отправку вручную после настройки.

### 3. Демо-режим формы

Если `sheetsEndpoint` пустой, форма:

- валидирует поля;
- сохраняет заявку в `localStorage` (ключ `portfolio_demo_leads`);
- показывает сообщение о демо-режиме.

Это удобно для проверки вёрстки. Перед публикацией подключите Google Таблицу.

### 4. Языки

- Русский — по умолчанию.
- Английский — кнопка `EN` в шапке.
- Выбор сохраняется в `localStorage`.
- Прямая ссылка: `?lang=en`.
- Тексты лежат в `assets/js/i18n.js` (плоские ключи вида `hero.title`).

Чтобы изменить текст, найдите ключ в `i18n.js` для обоих языков. HTML-разметка использует атрибуты `data-i18n`, `data-i18n-html`, `data-i18n-placeholder`, `data-i18n-aria-label`.

### 5. Кейсы и изображения

- Обложки: реальные скриншоты `decatelia-cover.jpg`, `school-tracker-cover.jpg`, `house-calculator-cover.jpg`; для чат-бота используется SVG-мокап.
- Мобильный экран Decatelia — реальный скриншот `decatelia-mobile.jpg`; для остальных кейсов — SVG-мокапы.
- В кейсах есть ссылка на живой проект (где доступен) и кнопка «Обсудить проект»; кнопок с кодом нет.
- Для OG-изображения замените `assets/img/og-image.png` при необходимости.

---

## Публикация

### GitHub Pages

Сайт уже опубликован: **https://tabot1971-ux.github.io/portfolio/**

Обновление: внесите изменения в ветку `main` и выполните `git push` — GitHub Pages пересоберёт сайт автоматически.

`canonical`, `og:url`, `og:image`, `sitemap.xml` и `robots.txt` уже указывают на этот адрес.

Если сайт переедет на другой домен, замените этот адрес в:
- `index.html` и страницах кейсов (`canonical`, `og:url`, `og:image`, `twitter:image`);
- `sitemap.xml`;
- `robots.txt`.

### VPS (nginx + HTTPS)

1. Купите VPS и домен.
2. Настройте DNS: `A`-запись на IP сервера.
3. Установите nginx:

   ```bash
   sudo apt update
   sudo apt install nginx
   ```

4. Загрузите файлы в `/var/www/portfolio`.
5. Создайте конфиг `/etc/nginx/sites-available/portfolio`:

   ```nginx
   server {
       listen 80;
       server_name example.com www.example.com;

       root /var/www/portfolio;
       index index.html;

       location / {
           try_files $uri $uri/ =404;
       }

       error_page 404 /404.html;

       gzip on;
       gzip_types text/css application/javascript image/svg+xml;
   }
   ```

6. Включите конфиг и перезапустите nginx:

   ```bash
   sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   ```

7. Подключите HTTPS:

   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d example.com -d www.example.com
   ```

8. Проверьте форму и обе языковые версии на домене.

Бэкенд не нужен: форма работает через Google Apps Script.

---

## Проверка перед публикацией

- [ ] Заполнены контакты в `assets/js/config.js`.
- [ ] Подключён `sheetsEndpoint` и протестирована отправка.
- [ ] Заявка появляется в Google Таблице.
- [ ] Приходит письмо-уведомление.
- [ ] Заменены плейсхолдеры и обновлены ссылки на кейсы.
- [ ] Проверены RU и EN: нет обрезанных кнопок и длинных строк.
- [ ] Проверены 360, 768, 1024 и 1440 px.
- [ ] Нет горизонтального скролла.
- [ ] Все ссылки открываются.
- [ ] Проверены `title`, `description`, OG-изображение.
- [ ] Обновлены `sitemap.xml`, `robots.txt`, `canonical`.
- [ ] Проверена страница 404.
- [ ] Проверена политика конфиденциальности и чекбокс согласия.
- [ ] Lighthouse: Performance ≥ 85 на мобильном, Accessibility/SEO ≥ 95.

---

## Структура проекта

```
portfolio/
├── index.html
├── privacy.html
├── 404.html
├── .nojekyll
├── cases/
│   ├── decatelia.html
│   ├── sports-school-bot.html
│   ├── school-goal-tracker.html
│   └── frame-house-calculator.html
├── assets/
│   ├── css/
│   │   ├── fonts.css
│   │   └── styles.css
│   ├── fonts/
│   ├── img/
│   │   ├── decatelia-cover.jpg
│   │   ├── decatelia-mobile.jpg
│   │   ├── sports-bot-cover-v2.svg
│   │   ├── sports-bot-mobile-v2.svg
│   │   ├── school-tracker-cover.jpg
│   │   ├── school-tracker-mobile.svg
│   │   ├── house-calculator-cover.jpg
│   │   ├── house-calculator-mobile.svg
│   │   ├── tatyana.jpg
│   │   ├── favicon.svg
│   │   └── og-image.png
│   └── js/
│       ├── config.js
│       ├── i18n.js
│       ├── main.js
│       └── form.js
├── docs/
│   └── screenshots/
│       └── portfolio-hero.jpg
├── google-apps-script.gs
├── serve.ps1
├── robots.txt
├── sitemap.xml
├── ТЗ_сайт-портфолио.md
└── README.md
```

---

## Что можно улучшить дальше

- Добавить реальные скриншоты для чат-бота и мобильного экрана трекера.
- Подключить Яндекс.Метрику и cookie-уведомление.
- Добавить отзывы клиентов, когда появятся.
- Сделать отдельные OG-изображения для каждого кейса.
- Добавить страницу «Услуги» с пакетами, если появятся цены.
