document.addEventListener("DOMContentLoaded", async () => {
  const profilesEl = document.getElementById("profiles");
  const openOptions = document.getElementById("openOptions");

  function el(tag, props = {}, ...children) {
    const e = document.createElement(tag);
    Object.assign(e, props);
    children.forEach((c) =>
      e.append(typeof c === "string" ? document.createTextNode(c) : c)
    );
    return e;
  }

  function renderProfiles(profiles) {
    profilesEl.innerHTML = "";
    if (!profiles || profiles.length === 0) {
      profilesEl.textContent = "No profiles yet.";
      return;
    }

    profiles.forEach((p, idx) => {
      const wrap = el("div", { className: "profile" });
      const fullname =
        ((p.firstName || "") + " " + (p.lastName || "")).trim() ||
        p.name ||
        "Unnamed";
      const left = el(
        "div",
        {},
        `${fullname} — ${p.country || ""} (${p.email || "no email"})`
      );
      const btn = el("button", { type: "button" }, "Fill");
      btn.addEventListener("click", async () => {
        // send message to active tab to fill with profile data
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        if (!tab) return;
        try {
          // Ensure content script is injected so it can listen to the posted message
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ["content/contentScript.js"],
          });
        } catch (err) {
          // Some pages or Chrome contexts may reject injection; still try to post the message
          console.warn(
            "Could not inject content script (may already be present or blocked):",
            err
          );
        }

        try {
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: (profile) => {
              window.postMessage(
                { type: "AUTO_FILL_FROM_POPUP", profile },
                "*"
              );
            },
            args: [p],
          });
        } catch (err) {
          console.error("Failed to post autofill message to tab:", err);
        }
      });
      wrap.append(left, btn);
      profilesEl.appendChild(wrap);
    });
  }

  openOptions.addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
  });

  const { getProfiles } = window.storage;
  const profiles = await getProfiles();
  renderProfiles(profiles);
});
