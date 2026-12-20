// Tracks browser-tab switching during active Google Meet exam sessions
// and records structured suspicious-activity flags for integrity review.

const EXAM_MEET_PREFIX = 'https://meet.google.com/';

async function recordFlag(eventType, details) {
  const entry = {
    type: eventType,
    timestamp: new Date().toISOString(),
    details,
  };

  const { examFlags = [] } = await chrome.storage.local.get('examFlags');
  examFlags.push(entry);
  await chrome.storage.local.set({ examFlags });
}

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await chrome.tabs.get(activeInfo.tabId);
  const url = tab.url || '';

  if (!url.startsWith(EXAM_MEET_PREFIX)) {
    await recordFlag('TAB_SWITCH', {
      tabId: activeInfo.tabId,
      title: tab.title || 'Unknown tab',
    });
  }
});

chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    await recordFlag('WINDOW_BLUR', {
      reason: 'Browser window lost focus during exam session',
    });
  }
});
