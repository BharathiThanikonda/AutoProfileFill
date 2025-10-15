(function () {
  function findFields() {
    const inputs = Array.from(
      document.querySelectorAll("input, textarea, select")
    );
    return inputs;
  }

  function fillProfile(profile) {
    const fields = findFields();
    const lower = (s) => (s || "").toLowerCase();
    function matchLabelOrName(el, keys) {
      const name = el.name || el.id || "";
      const label = (function () {
        const l = document.querySelector(`label[for='${el.id}']`);
        return l ? l.innerText : "";
      })();
      const placeholder = el.placeholder || "";
      const meta = [name, label, placeholder, el.type || ""]
        .map(lower)
        .join(" ");
      return keys.some((k) => meta.includes(k));
    }

    fields.forEach((f) => {
      try {
        if (matchLabelOrName(f, ["email", "e-mail"])) {
          f.focus();
          f.value = profile.email || "";
        } else if (matchLabelOrName(f, ["first", "given"])) {
          f.focus();
          f.value = profile.firstName || "";
        } else if (matchLabelOrName(f, ["last", "family", "surname"])) {
          f.focus();
          f.value = profile.lastName || "";
        } else if (matchLabelOrName(f, ["name", "fullname", "full name"])) {
          f.focus();
          f.value =
            (
              (profile.firstName || "") +
              " " +
              (profile.lastName || "")
            ).trim() || "";
        } else if (matchLabelOrName(f, ["phone", "tel"])) {
          f.focus();
          f.value = profile.phone || "";
        } else if (matchLabelOrName(f, ["country"])) {
          f.focus();
          f.value = profile.country || "";
        } else if (matchLabelOrName(f, ["address", "addr", "street"])) {
          f.focus();
          f.value = profile.address || "";
        } else if (matchLabelOrName(f, ["education", "school", "degree"])) {
          
          if (f.tagName.toLowerCase() === "textarea") {
            const lines = (profile.educations || []).map((ed) => {
              const parts = [];
              if (ed.degree)
                parts.push(ed.degree + (ed.major ? `, ${ed.major}` : ""));
              if (ed.gpa) parts.push(`GPA: ${ed.gpa}`);
              if (ed.start || ed.end)
                parts.push(`${ed.start || ""} - ${ed.end || ""}`.trim());
              return parts.filter(Boolean).join(" | ");
            });
            f.focus();
            f.value = lines.join("\n");
          } else {
            f.focus();
            f.value =
              (profile.educations &&
                profile.educations[0] &&
                (profile.educations[0].degree || "") +
                  " " +
                  (profile.educations[0].major || "")) ||
              "";
          }
        } else if (
          matchLabelOrName(f, ["experience", "company", "title", "work"])
        ) {
          if (f.tagName.toLowerCase() === "textarea") {
            const lines = (profile.experiences || []).map((ex) => {
              const parts = [];
              if (ex.title || ex.company)
                parts.push(
                  `${ex.title || ""}${
                    ex.company ? " @ " + ex.company : ""
                  }`.trim()
                );
              if (ex.city || ex.country)
                parts.push(
                  `${ex.city || ""}${
                    ex.country ? ", " + ex.country : ""
                  }`.trim()
                );
              if (ex.start || ex.end)
                parts.push(`${ex.start || ""} - ${ex.end || ""}`.trim());
              if (ex.description) parts.push(`Desc: ${ex.description}`);
              if (
                ex.canContact &&
                ex.manager &&
                (ex.manager.name || ex.manager.contact)
              )
                parts.push(
                  `Manager: ${ex.manager.name || ""} ${
                    ex.manager.contact ? "(" + ex.manager.contact + ")" : ""
                  }`
                );
              return parts.filter(Boolean).join(" | ");
            });
            f.focus();
            f.value = lines.join("\n");
          } else {
            f.focus();
            f.value =
              (profile.experiences &&
                profile.experiences[0] &&
                (profile.experiences[0].title ||
                  profile.experiences[0].company)) ||
              "";
          }
        }
      } catch (err) {
        console.warn("fill error", err);
      }
    });
    
    try {
      (profile.educations || []).forEach((ed, i) => {
        const el =
          document.querySelector(`#education_${i}`) ||
          document.querySelector(`.education[data-idx='${i}']`);
        if (el) el.value = ed;
      });
      (profile.experiences || []).forEach((ex, i) => {
        const el =
          document.querySelector(`#experience_${i}`) ||
          document.querySelector(`.experience[data-idx='${i}']`);
        if (el) el.value = ex;
      });
    } catch (err) {
      /* ignore */
    }
  }

  window.addEventListener("message", (ev) => {
    if (!ev.data || !ev.data.type) return;
    if (
      ev.data.type === "AUTO_FILL_FROM_POPUP" ||
      ev.data.type === "AUTO_FILL_FROM_CONTEXT"
    ) {
      fillProfile(ev.data.profile || {});
    }
  });

  
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg && msg.type === "FILL_PROFILE") {
      fillProfile(msg.profile || {});
      sendResponse({ status: "ok" });
    }
  });
})();
