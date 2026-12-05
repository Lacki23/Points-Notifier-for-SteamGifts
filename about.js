/**
 * Points Notifier for SteamGifts - About page.
 *
 * Shows where the plugin comes from (source repository and commit), the
 * license, and the translator(s) of every language, taken from the
 * `translators` list of each file in locales/.
 */

(() => {
  const versionEl = document.getElementById('aboutVersion');
  const translatorsList = document.getElementById('translatorsList');
  const closeButton = document.getElementById('btnClose');

  function renderTranslators(language) {
    translatorsList.textContent = '';
    for (const entry of PN_I18N.LANGUAGES) {
      const item = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = entry.name;
      item.appendChild(name);
      item.appendChild(document.createTextNode(' — '));
      item.appendChild(
        document.createTextNode(
          entry.translators.length > 0
            ? entry.translators.join(', ')
            : PN_I18N.t('about.noTranslators', null, language)
        )
      );
      translatorsList.appendChild(item);
    }
  }

  async function init() {
    const settings = await chrome.storage.sync.get({ Language: 'auto' });
    const language = PN_I18N.resolve(settings.Language);

    PN_I18N.apply(document, language);
    document.title = `${PN_I18N.t('about.title', null, language)} — ${PN_I18N.t(
      'app.name',
      null,
      language
    )}`;
    versionEl.textContent = chrome.runtime.getManifest().version;
    renderTranslators(language);
  }

  closeButton.addEventListener('click', () => {
    chrome.tabs.getCurrent((tab) => {
      if (tab) {
        chrome.tabs.remove(tab.id);
      } else {
        window.close();
      }
    });
  });

  init();
})();
