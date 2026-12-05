/**
 * Points Notifier for SteamGifts - options page.
 *
 * Control ids (chkNotifyLimit, notifyLimitAmount) and their labels are the
 * ones AutoJoin used (html/settings.html, commit 62c3f36, lines 167-168), so
 * the extracted feature keeps the same wording.
 *
 * Every language has its own file in locales/; the picker is built from
 * PN_I18N.LANGUAGES, so adding locales/<code>.js adds a new choice.
 */

const STEAMGIFTS_HOME = 'https://www.steamgifts.com/';

const SYNC_DEFAULTS = {
  NotifyLimit: false,
  NotifyLimitAmount: 300,
  Language: 'auto',
};

const STATE_DEFAULTS = {
  LastKnownPoints: null,
  LastCheckAt: null,
  LastErrorKey: null,
  LastErrorParams: null,
};

const checkbox = document.getElementById('chkNotifyLimit');
const amountInput = document.getElementById('notifyLimitAmount');
const languageSelect = document.getElementById('languageSelect');
const languageResolved = document.getElementById('languageResolved');
const statusText = document.getElementById('statusText');
const saveButton = document.getElementById('btnSave');
const checkButton = document.getElementById('btnCheckNow');
const signInButton = document.getElementById('btnSignIn');
const aboutButton = document.getElementById('btnAbout');

let currentSettings = { ...SYNC_DEFAULTS };

function currentLanguage() {
  return PN_I18N.resolve(currentSettings.Language);
}

function formatTime(timestamp, language) {
  return new Date(timestamp).toLocaleString(language);
}

/* Build the picker from the loaded locale files: auto + one per language. */
function buildLanguageOptions() {
  for (const language of PN_I18N.LANGUAGES) {
    if (languageSelect.querySelector(`option[value="${language.code}"]`)) {
      continue;
    }
    const option = document.createElement('option');
    option.value = language.code;
    option.textContent = language.name;
    languageSelect.appendChild(option);
  }
}

function renderStatus(settings, state) {
  const language = PN_I18N.resolve(settings.Language);
  const parts = [];

  if (Number.isFinite(state.LastKnownPoints)) {
    parts.push(
      PN_I18N.t(
        'status.currentBalance',
        { points: state.LastKnownPoints },
        language
      )
    );
  } else {
    parts.push(PN_I18N.t('status.notRead', null, language));
  }

  if (state.LastCheckAt) {
    parts.push(
      PN_I18N.t(
        'status.lastCheck',
        { time: formatTime(state.LastCheckAt, language) },
        language
      )
    );
  }

  parts.push(
    settings.NotifyLimit
      ? PN_I18N.t(
          'status.notifyOn',
          { amount: settings.NotifyLimitAmount },
          language
        )
      : PN_I18N.t('status.notifyOff', null, language)
  );

  let html = parts.join(' ');
  if (state.LastErrorKey) {
    const message = PN_I18N.t(
      state.LastErrorKey,
      state.LastErrorParams,
      language
    );
    html += ` <span class="error">${message}</span>`;
  }
  statusText.innerHTML = html;

  /* The sign-in shortcut only makes sense for the "not signed in" error. */
  signInButton.hidden = state.LastErrorKey !== 'error.notFound';
}

function applyLanguage(settings) {
  const language = PN_I18N.resolve(settings.Language);
  buildLanguageOptions();
  PN_I18N.apply(document, language);
  languageSelect.value = settings.Language || 'auto';
  languageResolved.textContent = PN_I18N.languageName(language);
  /* The picker labels are native names and must not be translated. */
  languageSelect.querySelectorAll('option[data-i18n]').forEach((option) => {
    option.textContent = PN_I18N.t(option.dataset.i18n, null, language);
  });
}

async function load() {
  const [settings, state] = await Promise.all([
    chrome.storage.sync.get(SYNC_DEFAULTS),
    chrome.storage.local.get(STATE_DEFAULTS),
  ]);
  currentSettings = settings;
  checkbox.checked = settings.NotifyLimit;
  amountInput.value = settings.NotifyLimitAmount;
  applyLanguage(settings);
  renderStatus(settings, state);
  return { settings, state };
}

saveButton.addEventListener('click', async () => {
  const amount = Math.max(0, parseInt(amountInput.value, 10) || 0);
  amountInput.value = amount;
  const settings = {
    NotifyLimit: checkbox.checked,
    NotifyLimitAmount: amount,
    Language: languageSelect.value,
  };
  await chrome.storage.sync.set(settings);
  currentSettings = settings;
  applyLanguage(settings);

  saveButton.textContent = PN_I18N.t(
    'options.saved',
    null,
    PN_I18N.resolve(settings.Language)
  );
  setTimeout(() => {
    saveButton.textContent = PN_I18N.t(
      'options.save',
      null,
      PN_I18N.resolve(currentSettings.Language)
    );
  }, 1200);

  await load();
});

languageSelect.addEventListener('change', async () => {
  const settings = {
    ...currentSettings,
    Language: languageSelect.value,
  };
  await chrome.storage.sync.set({ Language: languageSelect.value });
  currentSettings = settings;
  applyLanguage(settings);
  await load();
});

checkButton.addEventListener('click', async () => {
  const language = currentLanguage();
  checkButton.disabled = true;
  checkButton.textContent = PN_I18N.t('options.checking', null, language);
  const result = await chrome.runtime.sendMessage({ task: 'checkNow' });
  checkButton.disabled = false;
  checkButton.textContent = PN_I18N.t('options.checkNow', null, language);

  const { settings } = await load();
  if (result && result.ok) {
    renderStatus(settings, {
      LastKnownPoints: result.points,
      LastCheckAt: result.checkedAt,
      LastErrorKey: null,
      LastErrorParams: null,
    });
  } else if (result && result.errorKey) {
    renderStatus(settings, {
      LastKnownPoints: null,
      LastCheckAt: result.checkedAt,
      LastErrorKey: result.errorKey,
      LastErrorParams: result.errorParams,
    });
  }
});

signInButton.addEventListener('click', () => {
  chrome.tabs.create({ url: STEAMGIFTS_HOME });
});

aboutButton.addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('about.html') });
});

load();
