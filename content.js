(() => {
  const REPORT_DELAY_MS = 500;
  let timer = null;

  function readPoints() {
    const element = document.querySelector('.nav__points');
    if (!element) return null;
    const value = parseInt((element.textContent || '').replace(/[\s.,]/g, ''), 10);
    return Number.isFinite(value) ? value : null;
  }

  function report() {
    const points = readPoints();
    if (points === null) return;
    try {
      chrome.runtime.sendMessage({ task: 'pointsFromPage', points });
    } catch {
    }
  }

  function scheduleReport() {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(report, REPORT_DELAY_MS);
  }

  report();

  const target = document.querySelector('.nav__points');
  if (target) {
    new MutationObserver(scheduleReport).observe(target, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }
})();
