/**
 * Points Notifier for SteamGifts - translation registry and helpers.
 *
 * Each language is a separate file under locales/ (locales/en.js,
 * locales/uk.js, ...) which registers itself in globalThis.PN_I18N_LOCALES.
 * Load the locale files before this script:
 *   background:  importScripts('locales/en.js', 'locales/uk.js', 'i18n.js')
 *   popup/options: <script src="locales/en.js"></script> ...
 *
 * Resolution order:
 *   1. the "Language" value in chrome.storage.sync, when it names a language
 *   2. navigator.language (the browser's UI language)
 *   3. English
 */

const PN_I18N = (() => {
  const root = typeof globalThis !== 'undefined' ? globalThis : self;
  const registry = root.PN_I18N_LOCALES || {};
  const codes = Object.keys(registry);

  const MESSAGES = {};
  const LANGUAGES = codes.map((code) => {
    const locale = registry[code] || {};
    MESSAGES[code] = locale.messages || {};
    return {
      code,
      name: locale.name || code,
      translators: Array.isArray(locale.translators) ? locale.translators : [],
    };
  });

  const FALLBACK = Object.prototype.hasOwnProperty.call(MESSAGES, 'en')
    ? 'en'
    : codes[0] || 'en';

  function normalize(code) {
    if (!code) return null;
    const lower = String(code).toLowerCase();
    if (MESSAGES[lower]) return lower;
    const base = lower.split(/[-_]/)[0];
    return MESSAGES[base] ? base : null;
  }

  function detect() {
    const nav = typeof navigator !== 'undefined' ? navigator : {};
    return (
      normalize(nav.language) ||
      normalize(nav.languages && nav.languages[0]) ||
      FALLBACK
    );
  }

  /** "auto"/unknown -> browser language -> English. */
  function resolve(setting) {
    return normalize(setting) || detect();
  }

  function format(template, vars) {
    return String(template).replace(/\{(\w+)\}/g, (match, key) =>
      vars && Object.prototype.hasOwnProperty.call(vars, key)
        ? String(vars[key])
        : match
    );
  }

  function t(key, vars, lang) {
    const dictionary = MESSAGES[lang] || MESSAGES[FALLBACK] || {};
    const fallback = MESSAGES[FALLBACK] || {};
    const value = dictionary[key] !== undefined ? dictionary[key] : fallback[key];
    return format(value !== undefined ? value : key, vars);
  }

  function languageName(code) {
    const entry = LANGUAGES.find((language) => language.code === code);
    return entry ? entry.name : code;
  }

  function translators(code) {
    const entry = LANGUAGES.find((language) => language.code === code);
    return entry ? entry.translators : [];
  }

  /**
   * Translate every element with data-i18n / data-i18n-title /
   * data-i18n-placeholder inside root.
   */
  function apply(scope, lang) {
    const target = scope || document;
    target.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = t(element.dataset.i18n, null, lang);
    });
    target.querySelectorAll('[data-i18n-title]').forEach((element) => {
      element.title = t(element.dataset.i18nTitle, null, lang);
    });
    target.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      element.placeholder = t(element.dataset.i18nPlaceholder, null, lang);
    });
    if (typeof document !== 'undefined' && target === document) {
      document.title = t('app.name', null, lang);
      document.documentElement.lang = lang;
    }
  }

  return {
    MESSAGES,
    FALLBACK,
    LANGUAGES,
    normalize,
    detect,
    resolve,
    t,
    languageName,
    translators,
    apply,
  };
})();
