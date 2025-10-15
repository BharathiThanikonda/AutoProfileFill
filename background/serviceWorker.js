importScripts && console.log("service worker loaded");


async function getProfiles() {
  return new Promise((res) => {
    chrome.storage.sync.get(["profiles"], (data) => {
      res(data.profiles || []);
    });
  });
}

async function rebuildContextMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "autofill-root",
      title: "Auto Form Filler",
      contexts: ["page"],
    });
    getProfiles().then((profiles) => {
      profiles.forEach((p) => {
        chrome.contextMenus.create({
          id: `fill-${p.id}`,
          parentId: "autofill-root",
          title: `Fill as: ${p.name}`,
          contexts: ["page"],
        });
      });
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  rebuildContextMenus();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" || area === "local") rebuildContextMenus();
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.menuItemId.startsWith("fill-")) return;
  const id = info.menuItemId.replace("fill-", "");
  const profiles = await getProfiles();
  const profile = profiles.find((p) => p.id === id);
  if (!profile) return;
  if (!tab || !tab.id) return;
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content/contentScript.js"],
    });
  } catch (err) {
    console.warn("Could not inject content script from serviceWorker:", err);
  }
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (profile) =>
        window.postMessage({ type: "AUTO_FILL_FROM_CONTEXT", profile }, "*"),
      args: [profile],
    });
  } catch (err) {
    console.error(
      "Failed to post autofill message to tab from context menu:",
      err
    );
  }
});
