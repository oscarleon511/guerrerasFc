(function () {
  var KEY = "gfc-lang";
  var DICT = window.GFC_I18N_DICT || {};
  var ATTRS = ["aria-label", "placeholder", "title", "alt"];
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1, TEXTAREA: 1, SVG: 1, PATH: 1, CIRCLE: 1, RECT: 1, LINE: 1, POLYLINE: 1, POLYGON: 1, G: 1, DEFS: 1, USE: 1, SYMBOL: 1, CLIPPATH: 1, MASK: 1, FILTER: 1, TITLE: 1 };
  var lang = "es";

  function readStored() {
    try {
      var value = String(localStorage.getItem(KEY) || "").toLowerCase();
      if (value === "en" || value === "es") return value;
    } catch (error) {}
    return "es";
  }

  function t(text) {
    var raw = String(text == null ? "" : text);
    if (lang === "es") return raw;
    if (Object.prototype.hasOwnProperty.call(DICT, raw)) return DICT[raw];
    return raw;
  }

  function tAttr(value) {
    var raw = String(value == null ? "" : value);
    if (lang === "es") return raw;
    if (Object.prototype.hasOwnProperty.call(DICT, raw)) return DICT[raw];
    // Phrase prefixes used in dynamic aria-labels.
    var pairs = [
      ["Ver tu pedido, ", "View your order, "],
      ["Ver ficha de ", "View profile for "],
      ["Ver ", "View "],
      ["Quitar uno de ", "Remove one of "],
      ["Quitar ", "Remove "],
      ["Agregar otro de ", "Add another "],
      ["Video de ", "Video of "],
      ["Foto ", "Photo "],
      ["Marcar ", "Mark "]
    ];
    for (var i = 0; i < pairs.length; i += 1) {
      if (raw.indexOf(pairs[i][0]) === 0) {
        return pairs[i][1] + raw.slice(pairs[i][0].length)
          .replace(/\bartículo\b/g, "item")
          .replace(/\bartículos\b/g, "items")
          .replace(/\bunidad\b/g, "unit")
          .replace(/\bunidades\b/g, "units")
          .replace(/\ben tu pedido\b/g, "in your order");
      }
    }
    return raw;
  }

  function translateTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    if (node.__gfcBase == null) node.__gfcBase = node.nodeValue;
    var base = node.__gfcBase;
    if (base == null) return;
    var trimmed = String(base).replace(/\s+/g, " ").trim();
    if (!trimmed) return;
    if (lang === "es" || !Object.prototype.hasOwnProperty.call(DICT, trimmed)) {
      node.nodeValue = base;
      return;
    }
    var lead = base.match(/^\s*/)[0];
    var trail = base.match(/\s*$/)[0];
    node.nodeValue = lead + DICT[trimmed] + trail;
  }

  function translateElement(el) {
    if (!el || el.nodeType !== 1) return;
    if (SKIP[el.tagName]) return;
    if (el.closest && el.closest("[data-no-i18n]")) return;

    ATTRS.forEach(function (attr) {
      if (!el.hasAttribute(attr)) return;
      var store = "data-gfc-" + attr;
      if (!el.hasAttribute(store)) el.setAttribute(store, el.getAttribute(attr));
      el.setAttribute(attr, tAttr(el.getAttribute(store)));
    });

    if (el.hasAttribute("data-name")) {
      if (!el.hasAttribute("data-gfc-name")) el.setAttribute("data-gfc-name", el.getAttribute("data-name"));
      el.setAttribute("data-name", t(el.getAttribute("data-gfc-name")));
    }

    var child = el.firstChild;
    while (child) {
      var next = child.nextSibling;
      if (child.nodeType === 3) translateTextNode(child);
      else if (child.nodeType === 1) translateElement(child);
      child = next;
    }
  }

  function translateTitle() {
    var title = document.querySelector("title");
    if (!title) return;
    if (title.__gfcBase == null) title.__gfcBase = title.textContent;
    title.textContent = t(title.__gfcBase);
  }

  function apply(root) {
    translateTitle();
    translateElement(root || document.body);
    syncSwitcher();
  }

  function syncSwitcher() {
    document.querySelectorAll(".lang-switch-label").forEach(function (label) {
      if (label.__gfcBase == null) label.__gfcBase = "Idioma";
      label.textContent = t(label.__gfcBase);
    });
    document.querySelectorAll(".lang-switch").forEach(function (group) {
      group.setAttribute("aria-label", t("Idioma"));
    });
    document.querySelectorAll("[data-lang]").forEach(function (button) {
      var on = button.getAttribute("data-lang") === lang;
      button.setAttribute("aria-pressed", on ? "true" : "false");
      button.classList.toggle("is-active", on);
    });
    document.documentElement.lang = lang === "en" ? "en" : "es-CO";
    document.documentElement.setAttribute("data-lang", lang);
  }

  function setLang(next, options) {
    var value = String(next || "").toLowerCase() === "en" ? "en" : "es";
    var silent = options && options.silent;
    var same = value === lang;
    lang = value;
    try { localStorage.setItem(KEY, lang); } catch (error) {}
    apply(document.body);
    if (!silent || !same) {
      window.dispatchEvent(new CustomEvent("gfc:langchange", { detail: { lang: lang } }));
    }
  }

  function locale() {
    return lang === "en" ? "en-US" : "es-CO";
  }

  function money(value) {
    return "$" + Number(value).toLocaleString(locale());
  }

  function switcherHtml() {
    return (
      '<div class="lang-menu-item" data-no-i18n>' +
        '<span class="lang-switch-label">Idioma</span>' +
        '<div class="lang-switch" role="group" aria-label="Idioma">' +
          '<button type="button" class="lang-btn" data-lang="es" aria-pressed="' + (lang === "es" ? "true" : "false") + '">ES</button>' +
          '<button type="button" class="lang-btn" data-lang="en" aria-pressed="' + (lang === "en" ? "true" : "false") + '">EN</button>' +
        "</div>" +
      "</div>"
    );
  }

  function ensureSwitcher() {
    document.querySelectorAll(".header-end .lang-switch, .header-end .lang-menu-item").forEach(function (node) {
      node.remove();
    });
    document.querySelectorAll(".menu-panel nav").forEach(function (nav) {
      if (nav.querySelector(".lang-menu-item")) return;
      nav.insertAdjacentHTML("beforeend", switcherHtml());
    });
  }

  function bindSwitcher() {
    document.addEventListener("click", function (event) {
      var button = event.target.closest("[data-lang]");
      if (!button || !button.closest(".lang-switch")) return;
      setLang(button.getAttribute("data-lang"));
    });
  }

  window.GFC = window.GFC || {};
  window.GFC.t = t;
  window.GFC.tAttr = tAttr;
  window.GFC.apply = apply;
  window.GFC.setLang = setLang;
  window.GFC.getLang = function () { return lang; };
  window.GFC.locale = locale;
  window.GFC.money = money;

  lang = readStored();
  ensureSwitcher();
  bindSwitcher();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      ensureSwitcher();
      apply(document.body);
    });
  } else {
    apply(document.body);
  }
})();
