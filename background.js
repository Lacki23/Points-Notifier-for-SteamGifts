/*
 * Points Notifier for SteamGifts - background service worker.
 *
 * Extracted from "AutoJoin for SteamGifts" (github.com/ge-ku/AutoJoin-for-SteamGifts),
 * commit 62c3f36, js/backgroundpage.js: the points notification, its threshold
 * check, the 30 minute alarm and the notification click handler.
 * No autojoin and no other AutoJoin feature is included.
 *
 * Notifications are translated with i18n.js and follow the "Language" setting.
 */

importScripts('locales/en.js', 'locales/uk.js', 'i18n.js');

const ALARM_NAME = 'points-check';
const PERIOD_MINUTES = 30;
const NOTIFICATION_ID = 'points_notification';
const STEAMGIFTS_HOME = 'https://www.steamgifts.com/';

const SYNC_DEFAULTS = {
  NotifyLimit: false,
  NotifyLimitAmount: 300,
  Language: 'auto',
};

const LOCAL_DEFAULTS = {
  LastKnownPoints: null,
  LastCheckAt: null,
  LastNotifiedPoints: null,
  LastErrorKey: null,
  LastErrorParams: null,
};

const getSettings = () => chrome.storage.sync.get(SYNC_DEFAULTS);
const getState = () => chrome.storage.local.get(LOCAL_DEFAULTS);

function parsePoints(html) {
  const match = html.match(
    /class="[^"]*\bnav__points\b[^"]*"[^>]*>\s*([\d.,\s]+)\s*</
  );
  if (!match) return null;
  const value = parseInt(match[1].replace(/[\s.,]/g, ''), 10);
  return Number.isFinite(value) ? value : null;
}

const createNotification = (id, options) =>
  new Promise((resolve, reject) => {
    chrome.notifications.create(id, options, (notificationId) => {
      const error = chrome.runtime.lastError;
      if (error) reject(new Error(error.message));
      else resolve(notificationId);
    });
  });

const clearNotification = (id) =>
  new Promise((resolve) => chrome.notifications.clear(id, resolve));

async function updateBadge(points) {
  await chrome.action.setBadgeText({
    text: Number.isFinite(points) ? String(points) : '',
  });
  await chrome.action.setBadgeBackgroundColor({ color: '#4a7ebb' });
}

async function maybeNotify(points) {
  const settings = await getSettings();
  const threshold = Number(settings.NotifyLimitAmount) || 0;

  if (!settings.NotifyLimit || points < threshold) return false;

  const state = await getState();
  if (state.LastNotifiedPoints !== null && points <= state.LastNotifiedPoints) {
    return false;
  }

  const language = PN_I18N.resolve(settings.Language);
  await clearNotification(NOTIFICATION_ID);
  await createNotification(NOTIFICATION_ID, {
    type: 'basic',
    title: PN_I18N.t('notify.title', null, language),
    message: PN_I18N.t('notify.message', { points }, language),
    iconUrl: chrome.runtime.getURL('icons/icon128.png'),
    priority: 1,
  });
  await chrome.storage.local.set({ LastNotifiedPoints: points });
  return true;
}

async function recordPoints(points) {
  await chrome.storage.local.set({
    LastKnownPoints: points,
    LastCheckAt: Date.now(),
    LastErrorKey: null,
    LastErrorParams: null,
  });
  await updateBadge(points);
}

async function checkNow() {
  const checkedAt = Date.now();
  try {
    const res = await fetch(STEAMGIFTS_HOME, {
      credentials: 'include',
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new PointsError('error.http', { status: res.status });
    }

    const points = parsePoints(await res.text());
    if (points === null) {
      throw new PointsError('error.notFound');
    }

    await recordPoints(points);
    const notified = await maybeNotify(points);
    return { ok: true, points, notified, checkedAt };
  } catch (error) {
    /* A failed fetch has no HTTP status: report it as a connection error. */
    const key = error instanceof PointsError ? error.key : 'error.network';
    const params = error instanceof PointsError ? error.params : null;
    await chrome.storage.local.set({
      LastCheckAt: checkedAt,
      LastErrorKey: key,
      LastErrorParams: params,
    });
    return { ok: false, errorKey: key, errorParams: params, checkedAt };
  }
}

class PointsError extends Error {
  constructor(key, params = null) {
    super(key);
    this.key = key;
    this.params = params;
  }
}

async function handlePagePoints(points) {
  if (!Number.isFinite(points) || points < 0) return;
  await recordPoints(points);
  await maybeNotify(points);
}

async function ensureAlarm() {
  const alarm = await chrome.alarms.get(ALARM_NAME);
  if (!alarm) {
    chrome.alarms.create(ALARM_NAME, {
      delayInMinutes: 1,
      periodInMinutes: PERIOD_MINUTES,
    });
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.sync.get(Object.keys(SYNC_DEFAULTS));
  const missing = {};
  for (const [key, value] of Object.entries(SYNC_DEFAULTS)) {
    if (existing[key] === undefined) missing[key] = value;
  }
  if (Object.keys(missing).length > 0) {
    await chrome.storage.sync.set(missing);
  }
  await ensureAlarm();
});

chrome.runtime.onStartup.addListener(() => {
  ensureAlarm();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) checkNow();
});

chrome.notifications.onClicked.addListener((notificationId) => {
  if (notificationId === NOTIFICATION_ID) {
    chrome.tabs.create({ url: STEAMGIFTS_HOME });
  }
});

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (!request || typeof request !== 'object') return false;

  if (request.task === 'pointsFromPage') {
    handlePagePoints(Number(request.points)).then(() => sendResponse({ ok: true }));
    return true;
  }

  if (request.task === 'checkNow') {
    checkNow().then(sendResponse);
    return true;
  }

  if (request.task === 'getState') {
    Promise.all([getSettings(), getState()]).then(([settings, state]) =>
      sendResponse({ settings, state })
    );
    return true;
  }

  return false;
});
