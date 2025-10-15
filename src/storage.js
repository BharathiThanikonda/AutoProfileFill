
(function () {
  const useSync = !!chrome.storage && !!chrome.storage.sync;

  function getRaw() {
    return new Promise((res) => {
      const cb = (data) => res(data.profiles || []);
      try {
        if (useSync) chrome.storage.sync.get(["profiles"], cb);
        else chrome.storage.local.get(["profiles"], cb);
      } catch (e) {
        
        const raw = localStorage.getItem("aff_profiles");
        res(raw ? JSON.parse(raw) : []);
      }
    });
  }

  async function saveRaw(profiles) {
    return new Promise((res, rej) => {
      try {
        const payload = { profiles };
        const cb = () => res();
        if (useSync) chrome.storage.sync.set(payload, cb);
        else chrome.storage.local.set(payload, cb);
      } catch (e) {
        try {
          localStorage.setItem("aff_profiles", JSON.stringify(profiles));
          res();
        } catch (e2) {
          rej(e2);
        }
      }
    });
  }

  async function getProfiles() {
    return await getRaw();
  }
  async function saveProfile(profile) {
    const profiles = await getRaw();
    const i = profiles.findIndex((p) => p.id === profile.id);
    if (i >= 0) profiles[i] = profile;
    else profiles.push(profile);
    await saveRaw(profiles);
    return profile;
  }
  async function deleteProfile(id) {
    const profiles = await getRaw();
    const newp = profiles.filter((p) => p.id !== id);
    await saveRaw(newp);
  }

  // expose
  window.storage = { getProfiles, saveProfile, deleteProfile };
})();
