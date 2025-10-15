# AutoProfile Fill

This is a Manifest V3 Chrome extension skeleton that provides:

- Multiple profiles (name, email, phone, address)
- Popup UI to pick a profile and autofill the current page
- Options page to add/edit/delete profiles
- Context menu entries for quick autofill
- Content script with basic heuristics to detect form fields
- Storage abstraction using chrome.storage.sync (falls back to local)
- Optional Web Crypto helpers for encrypting local storage

How to load locally:

1. Open chrome://extensions
2. Enable Developer mode
3. Click "Load unpacked" and select this folder

Notes:

- Profiles are stored via chrome.storage.sync by default; this will sync with the signed-in Chrome account when available.
- Encryption helpers are provided in `src/encryption.js` but not enabled by default. If you want to store encrypted profiles, integrate encryption in `src/storage.js` and prompt for a password in the options page.
- Form detection is heuristic; some pages may require manual input or additional mapping rules.

