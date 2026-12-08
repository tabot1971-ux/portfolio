/* --------------------------------------------------------------------------
   Настройки сайта.
   Заполните контакты и endpoint Google Apps Script — они подставятся
   во все места сайта автоматически.
   -------------------------------------------------------------------------- */

const CONFIG = {
  // Контакты. Пока пусто — строки скрываются, на сайте остаётся GitHub.
  telegramUrl: "https://t.me/Tatiana_Botova",
  telegramLabel: "@Tatiana_Botova",
  email: "tabot1971@gmail.com",
  phone: "+79032104950",
  phoneLabel: "+7 903 210-49-50",

  // Постоянные ссылки
  githubUrl: "https://github.com/tabot1971-ux",
  githubLabel: "github.com/tabot1971-ux",

  // Google Apps Script Web App URL. Пока пусто — форма работает в демо-режиме.
  sheetsEndpoint: "https://script.google.com/macros/s/AKfycbyodzhE2In3fNP2H_Oew5cdg-IwqYTtAbPvauQdHTUn07YCyNF--Z5t0PZMqrXlScfqJw/exec",

  // Адрес сайта после публикации (для canonical/OG). Можно оставить пустым.
  siteUrl: ""
};
