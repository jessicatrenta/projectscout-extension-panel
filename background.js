// background.js
// Service worker per aprire il side panel

// Apri side panel quando click sull'icona extension
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// Opzionale: apri automaticamente side panel su pagine GitHub
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('github.com')) {
    // Non aprire automaticamente per non essere invasivo
    // chrome.sidePanel.open({ windowId: tab.windowId });
  }
});