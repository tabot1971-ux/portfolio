(function () {
  "use strict";

  const form = document.getElementById("requestForm");
  if (!form) return;

  const card = document.getElementById("formCard");
  const submit = document.getElementById("formSubmit");
  const status = document.getElementById("formStatus");
  const success = document.getElementById("formSuccess");
  const demoNote = document.getElementById("formDemoNote");
  const sendAgain = document.getElementById("sendAgain");
  const honeypot = document.getElementById("website");

  const fields = {
    name: document.getElementById("name"),
    contact: document.getElementById("contactInput"),
    type: document.getElementById("projectType"),
    message: document.getElementById("message"),
    consent: document.getElementById("consent")
  };

  let startedAt = Date.now();
  let sending = false;

  function dictionary() {
    return I18N[document.documentElement.lang] || I18N.ru;
  }

  function clearError(input) {
    if (!input) return;
    const field = input.closest(".field");
    if (!field) return;
    field.classList.remove("has-error");
    input.removeAttribute("aria-invalid");
    const error = field.querySelector(".field-error");
    if (error) error.textContent = "";
  }

  function showError(input, message) {
    if (!input) return;
    const field = input.closest(".field");
    if (!field) return;
    field.classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
    const error = field.querySelector(".field-error");
    if (error) error.textContent = message;
  }

  function clearStatus() {
    if (!status) return;
    status.textContent = "";
    status.className = "form-status";
  }

  function showStatus(message, type) {
    if (!status) return;
    status.textContent = message;
    status.className =
      "form-status is-visible form-status--" + (type === "error" ? "error" : "info");
  }

  function setSending(state) {
    sending = state;
    if (!submit) return;
    submit.disabled = state;
    submit.textContent = dictionary()[state ? "contact.sending" : "contact.submit"];
    submit.style.opacity = state ? "0.72" : "";
  }

  function validate() {
    const dict = dictionary();
    Object.values(fields).forEach(clearError);
    clearStatus();

    let firstInvalid = null;

    const name = fields.name.value.trim();
    if (name.length < 2 || name.length > 60) {
      showError(fields.name, dict["contact.error.name"]);
      firstInvalid = firstInvalid || fields.name;
    }

    const contact = fields.contact.value.trim();
    if (contact.length < 5) {
      showError(fields.contact, dict["contact.error.contact"]);
      firstInvalid = firstInvalid || fields.contact;
    }

    if (!fields.type.value) {
      showError(fields.type, dict["contact.error.type"]);
      firstInvalid = firstInvalid || fields.type;
    }

    if (fields.message.value.trim().length > 1000) {
      showError(fields.message, dict["contact.error.message"]);
      firstInvalid = firstInvalid || fields.message;
    }

    if (!fields.consent.checked) {
      showError(fields.consent, dict["contact.error.consent"]);
      firstInvalid = firstInvalid || fields.consent;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }

    return true;
  }

  function saveDemoLead(payload) {
    try {
      const key = "portfolio_demo_leads";
      const list = JSON.parse(window.localStorage.getItem(key) || "[]");
      list.push({ ...payload, createdAt: new Date().toISOString() });
      window.localStorage.setItem(key, JSON.stringify(list));
    } catch (error) {
      /* ignore */
    }
  }

  function showSuccess(isDemo) {
    if (!card) return;
    card.classList.add("is-sent");

    if (demoNote) demoNote.hidden = !isDemo;

    form.reset();
    Object.values(fields).forEach(clearError);
    clearStatus();
    setSending(false);

    if (success) {
      success.setAttribute("tabindex", "-1");
      success.focus();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (sending) return;

    if (!validate()) return;

    // Honeypot: silently ignore bots.
    if (honeypot && honeypot.value) {
      showSuccess(false);
      return;
    }

    // Timing trap: forms submitted suspiciously fast are dropped.
    if (Date.now() - startedAt < 800) {
      showSuccess(false);
      return;
    }

    const dict = dictionary();
    const payload = {
      name: fields.name.value.trim(),
      contact: fields.contact.value.trim(),
      type: fields.type.value,
      message: fields.message.value.trim(),
      lang: document.documentElement.lang,
      page: window.location.pathname + window.location.hash,
      website: ""
    };

    setSending(true);
    clearStatus();

    if (!CONFIG.sheetsEndpoint) {
      saveDemoLead(payload);
      window.setTimeout(() => showSuccess(true), 450);
      return;
    }

    window
      .fetch(CONFIG.sheetsEndpoint, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify(payload)
      })
      .then(() => {
        showSuccess(false);
      })
      .catch(() => {
        setSending(false);
        showStatus(dict["contact.error.generic"], "error");
      });
  }

  form.addEventListener("submit", handleSubmit);

  Object.values(fields).forEach((input) => {
    if (!input) return;
    const eventName =
      input.tagName === "SELECT" || input.type === "checkbox" ? "change" : "input";
    input.addEventListener(eventName, () => clearError(input));
  });

  if (sendAgain) {
    sendAgain.addEventListener("click", () => {
      if (!card) return;
      card.classList.remove("is-sent");
      form.reset();
      Object.values(fields).forEach(clearError);
      clearStatus();
      startedAt = Date.now();
      setSending(false);
      if (fields.name) fields.name.focus();
    });
  }

  document.addEventListener("languagechange", () => {
    if (sending) return;
    if (submit) submit.textContent = dictionary()["contact.submit"];
    clearStatus();
    Object.values(fields).forEach(clearError);
  });
})();
