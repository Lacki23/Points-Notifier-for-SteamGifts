/**
 * Points Notifier for SteamGifts - toolbar popup.
 * Shows the last known balance and lets the user run a check by hand.
 * All text follows the "Language" setting (see i18n.js and locales/).
 */

const STEAMGIFTS_HOME = 'https://www.steamgifts.com/';

const statusText = document.getElementById('statusText');
const checkButton = document.getElementById('btnCheckNow');
const settingsButton = document.getElementById('btnSettings');
const signInButton = document.getElementById('btnSignIn');
const aboutButton = document.getElementById('btnAbout');

let current = null;

function render({ settings, state }) {
  const language = PN_I18N.resolve(settings.Language);
  PN_I18N.apply(document, language);
  document.title = PN_I18N.t('popup.title', null, language);

  const lines = [];
  lines.push(
    Number.isFinite(state.LastKnownPoints)
      ? PN_I18N.t('popup.points', { points: state.LastKnownPoints }, language)
      : PN_I18N.t('popup.noBalance', null, language)
  );

  if (state.LastCheckAt) {
    lines.push(
      PN_I18N.t(
        'popup.checkedAt',
        { time: new Date(state.LastCheckAt).toLocaleTimeString(language) },
        language
      )
    );
  }

  lines.push(
    settings.NotifyLimit
      ? PN_I18N.t(
          'popup.notifyingOn',
          { amount: settings.NotifyLimitAmount },
          language
        )
      : PN_I18N.t('popup.notificationsOff', null, language)
  );

  if (state.LastErrorKey) {
    lines.push(
      `<span class="error">${PN_I18N.t(
        state.LastErrorKey,
        state.LastErrorParams,
        language
      )}</span>`
    );
  }

  statusText.innerHTML = lines.join('<br />');
  signInButton.hidden = state.LastErrorKey !== 'error.notFound';
}

async function refresh() {
  const response = await chrome.runtime.sendMessage({ task: 'getState' });
  if (!response) {
    statusText.textContent = PN_I18N.t(
      'popup.couldNotRead',
      null,
      PN_I18N.resolve(current && current.settings.Language)
    );
    return;
  }
  current = response;
  render(response);
}

checkButton.addEventListener('click', async () => {
  const language = PN_I18N.resolve(
    current ? current.settings.Language : 'auto'
  );
  checkButton.disabled = true;
  checkButton.textContent = PN_I18N.t('popup.checking', null, language);
  await chrome.runtime.sendMessage({ task: 'checkNow' });
  checkButton.disabled = false;
  checkButton.textContent = PN_I18N.t('popup.checkNow', null, language);
  await refresh();
});

settingsButton.addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

signInButton.addEventListener('click', () => {
  chrome.tabs.create({ url: STEAMGIFTS_HOME });
});

aboutButton.addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('about.html') });
});

refresh();
