document.addEventListener("DOMContentLoaded", async () => {
  const profilesList = document.getElementById("profilesList");
  const form = document.getElementById("profileForm");
  const formTitle = document.getElementById("formTitle");
  const cancelEdit = document.getElementById("cancelEdit");

  const { getProfiles, saveProfile, deleteProfile } = window.storage;

  function el(tag, props = {}, ...children) {
    const e = document.createElement(tag);
    Object.assign(e, props);
    children.forEach((c) =>
      e.append(typeof c === "string" ? document.createTextNode(c) : c)
    );
    return e;
  }

  async function refresh() {
    const profiles = await getProfiles();
    profilesList.innerHTML = "";
    if (!profiles || profiles.length === 0) {
      profilesList.textContent = "No profiles yet.";
      return;
    }
    profiles.forEach((p) => {
      const row = el("div", { className: "row" });
      const left = el("div", {}, `${p.name} — ${p.email || ""}`);
      const actions = el("div", {});
      const edit = el("button", {}, "Edit");
      const del = el("button", {}, "Delete");
      edit.addEventListener("click", () => {
        formTitle.textContent = "Edit Profile";
        form.id.value = p.id;
        form.firstName.value = p.firstName || "";
        form.lastName.value = p.lastName || "";
        form.email.value = p.email || "";
        form.phone.value = p.phone || "";
        form.country.value = p.country || "";
        form.address.value = p.address || "";
        
        renderEducations(p.educations || []);
        renderExperiences(p.experiences || []);
      });
      del.addEventListener("click", async () => {
        if (!confirm('Delete profile "' + p.name + '"?')) return;
        await deleteProfile(p.id);
        refresh();
      });
      actions.append(edit, del);
      row.append(left, actions);
      profilesList.appendChild(row);
    });
  }

  cancelEdit.addEventListener("click", (e) => {
    e.preventDefault();
    form.reset();
    formTitle.textContent = "Add Profile";
    renderEducations([]);
    renderExperiences([]);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const profile = {
      id: form.id.value || crypto.randomUUID(),
      firstName: form.firstName.value.trim(),
      lastName: form.lastName.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      country: form.country.value.trim(),
      address: form.address.value.trim(),
      educations: collectEducations(),
      experiences: collectExperiences(),
    };
    await saveProfile(profile);
    form.reset();
    formTitle.textContent = "Add Profile";
    renderEducations([]);
    renderExperiences([]);
    refresh();
  });


  function renderEducations(list) {
    const parent = document.getElementById("educationsList");
    parent.innerHTML = "";
    list.forEach((ed, idx) => {
      const row = el("div", { className: "edu-row", "data-idx": idx });
      row.append(
        el("input", {
          type: "text",
          placeholder: "Degree",
          value: ed.degree || "",
        }),
        el("input", {
          type: "text",
          placeholder: "Major",
          value: ed.major || "",
        }),
        el("input", { type: "text", placeholder: "GPA", value: ed.gpa || "" }),
        el("input", {
          type: "text",
          placeholder: "Start (e.g., 2018)",
          value: ed.start || "",
        }),
        el("input", {
          type: "text",
          placeholder: "End (e.g., 2022 or Present)",
          value: ed.end || "",
        }),
        el("button", { type: "button" }, "Remove")
      );
      row.querySelector("button").addEventListener("click", () => {
        row.remove();
      });
      parent.appendChild(row);
    });
  }

  function renderExperiences(list) {
    const parent = document.getElementById("experiencesList");
    parent.innerHTML = "";
    list.forEach((ex, idx) => {
      const row = el("div", { className: "exp-row", "data-idx": idx });
      row.append(
        el("input", {
          type: "text",
          placeholder: "Title",
          value: ex.title || "",
        }),
        el("input", {
          type: "text",
          placeholder: "Company",
          value: ex.company || "",
        }),
        el("input", {
          type: "text",
          placeholder: "City",
          value: ex.city || "",
        }),
        el("input", {
          type: "text",
          placeholder: "Country",
          value: ex.country || "",
        }),
        el("input", {
          type: "text",
          placeholder: "Start (e.g., 2019)",
          value: ex.start || "",
        }),
        el("input", {
          type: "text",
          placeholder: "End (e.g., 2021 or Present)",
          value: ex.end || "",
        }),
        el("input", {
          type: "text",
          placeholder: "Manager name",
          value: (ex.manager && ex.manager.name) || "",
        }),
        el("input", {
          type: "text",
          placeholder: "Manager contact",
          value: (ex.manager && ex.manager.contact) || "",
        }),
        el(
          "label",
          {},
          el("input", { type: "checkbox", checked: !!ex.canContact }),
          "Can contact?"
        ),
        el("input", {
          type: "text",
          placeholder: "Short description",
          value: ex.description || "",
        }),
        el("button", { type: "button" }, "Remove")
      );
      row.querySelector("button").addEventListener("click", () => {
        row.remove();
      });
      parent.appendChild(row);
    });
  }

  function collectEducations() {
    return Array.from(document.querySelectorAll("#educationsList .edu-row"))
      .map((row) => {
        const inputs = row.querySelectorAll("input");
        return {
          degree: inputs[0].value.trim(),
          major: inputs[1].value.trim(),
          gpa: inputs[2].value.trim(),
          start: inputs[3].value.trim(),
          end: inputs[4].value.trim(),
        };
      })
      .filter((e) => e.degree || e.major || e.gpa || e.start || e.end);
  }

  function collectExperiences() {
    return Array.from(document.querySelectorAll("#experiencesList .exp-row"))
      .map((row) => {
        const inputs = row.querySelectorAll("input");
        const canContactInput = row.querySelector('input[type="checkbox"]');
        return {
          title: inputs[0].value.trim(),
          company: inputs[1].value.trim(),
          city: inputs[2].value.trim(),
          country: inputs[3].value.trim(),
          start: inputs[4].value.trim(),
          end: inputs[5].value.trim(),
          manager: {
            name: inputs[6].value.trim(),
            contact: inputs[7].value.trim(),
          },
          canContact: !!canContactInput && canContactInput.checked,
          description: inputs[8].value.trim(),
        };
      })
      .filter((e) => e.title || e.company || e.description);
  }

  document.getElementById("addEducation").addEventListener("click", () => {
    const parent = document.getElementById("educationsList");
    const row = el(
      "div",
      { className: "edu-row" },
      el("input", { type: "text", placeholder: "Degree" }),
      el("input", { type: "text", placeholder: "Major" }),
      el("input", { type: "text", placeholder: "GPA" }),
      el("input", { type: "text", placeholder: "Start (e.g., 2018)" }),
      el("input", { type: "text", placeholder: "End (e.g., 2022)" }),
      el("button", { type: "button" }, "Remove")
    );
    row.querySelector("button").addEventListener("click", () => row.remove());
    parent.appendChild(row);
  });

  document.getElementById("addExperience").addEventListener("click", () => {
    const parent = document.getElementById("experiencesList");
    const row = el(
      "div",
      { className: "exp-row" },
      el("input", { type: "text", placeholder: "Title" }),
      el("input", { type: "text", placeholder: "Company" }),
      el("input", { type: "text", placeholder: "City" }),
      el("input", { type: "text", placeholder: "Country" }),
      el("input", { type: "text", placeholder: "Start (e.g., 2019)" }),
      el("input", { type: "text", placeholder: "End (e.g., 2021)" }),
      el("input", { type: "text", placeholder: "Manager name" }),
      el("input", { type: "text", placeholder: "Manager contact" }),
      el("label", {}, el("input", { type: "checkbox" }), "Can contact?"),
      el("input", { type: "text", placeholder: "Short description" }),
      el("button", { type: "button" }, "Remove")
    );
    row.querySelector("button").addEventListener("click", () => row.remove());
    parent.appendChild(row);
  });

  refresh();
});
