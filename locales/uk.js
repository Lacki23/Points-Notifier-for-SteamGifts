/**
 * Українські тексти для Points Notifier for SteamGifts.
 *
 * Щоб вказати перекладача, додайте його ім'я до `translators`.
 * Сторінка «Про програму» показує всі мови разом із перекладачами.
 */

((globalThis.PN_I18N_LOCALES = globalThis.PN_I18N_LOCALES || {}).uk = {
  code: 'uk',
  name: 'Українська',
  translators: ['Lacki23'],
  messages: {
    'app.name': 'Points Notifier for SteamGifts',
    'popup.title': 'Points Notifier for SteamGifts',
    'popup.balanceLegend': 'Баланс',
    'popup.loading': 'Завантаження...',
    'popup.checkNow': 'Перевірити зараз',
    'popup.checking': 'Перевірка...',
    'popup.settings': 'Налаштування',
    'popup.about': 'Про програму',
    'popup.couldNotRead': 'Не вдалося прочитати стан.',
    'popup.points': 'У вас {points} балів.',
    'popup.noBalance': 'Баланс ще не зчитано.',
    'popup.checkedAt': 'Перевірено {time}.',
    'popup.notifyingOn': 'Сповіщення від {amount} балів.',
    'popup.notificationsOff': 'Сповіщення вимкнено.',

    'options.notificationLegend': 'Сповіщення',
    'options.notifyBefore': 'Надіслати сповіщення, коли в мене',
    'options.notifyAfter': 'балів або більше',
    'options.notifyHint':
      'Перевірка кожні 30 хвилин у фоні та одразу, коли SteamGifts оновлює баланс. Перевірка потребує авторизацію на SteamGifts.com.',
    'options.statusLegend': 'Стан',
    'options.languageLegend': 'Мова',
    'options.languageAuto': 'Як у браузері',
    'options.languageHint':
      'Застосовується до цієї сторінки, вікна розширення та сповіщень. Налаштування й вибрана мова синхронізуються між браузерами, якщо ввімкнено синхронізацію.',
    'options.save': 'Зберегти',
    'options.saved': 'Збережено',
    'options.checkNow': 'Перевірити зараз',
    'options.checking': 'Перевірка...',
    'options.about': 'Про програму',

    'status.currentBalance': 'Поточний баланс: {points} балів.',
    'status.notRead': 'Поточний баланс: ще не зчитано.',
    'status.lastCheck': 'Остання перевірка: {time}.',
    'status.notifyOn': 'Сповіщення від {amount} балів або більше.',
    'status.notifyOff': 'Сповіщення вимкнено.',

    'common.signIn': 'Увійти',

    'notify.title': 'Points Notifier for SteamGifts',
    'notify.message':
      'У вас {points} балів на Steamgifts.com. Час їх витратити!',

    'error.http': 'SteamGifts відповів HTTP {status}.',
    'error.notFound': 'Бали не знайдено — ви авторизовані на SteamGifts?',
    'error.network': 'Не вдалося з’єднатися з SteamGifts.com.',

    'about.title': 'Про програму',
    'about.description':
      'Сповіщує, коли ваші бали SteamGifts досягають заданої кількості.',
    'about.version': 'Версія',
    'about.source': 'Джерело',
    'about.sourceText':
      'Логіка балів: ge-ku.\nРозширення: Lacki23.',
    'about.sourceLink': 'Відкрити оригінальний репозиторій',
    'about.license': 'Ліцензія',
    'about.licenseText': 'GNU GPL v2.0',
    'about.translators': 'Перекладачі',
    'about.translatorsHint':
      'Перекладач вказується у locales/<code>.js.',
    'about.noTranslators': 'не вказано',
    'about.close': 'Закрити',
  },
});
