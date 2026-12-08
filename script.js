// One central object stores the information entered by the user.
const resumeData = {
  name: "",
  role: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  website: "",
  summary: "",
  skills: "",
  education: [],
  experience: [],
  projects: [],
};
const editor = document.getElementById("editor");

// Reusable helper: safely display user-entered text in the preview.
function escapeHTML(value = "") {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[character],
  );
}

// Update ordinary personal-information fields.
function updatePersonalField(event) {
  const key = event.target.dataset.bind;
  if (!key) return;
  resumeData[key] = event.target.value.trim();
  renderResume();
}

// Create a form card for education, experience or project entries.
const fieldTemplates = {
  education: [
    ["school", "Institution / school", "e.g. Shivaji University"],
    ["degree", "Degree / course", "e.g. B.Tech Computer Science"],
    ["year", "Duration", "e.g. 2022 – 2026"],
    ["detail", "Additional details", "e.g. CGPA: 8.1"],
  ],
  experience: [
    ["company", "Company", "e.g. ABC Technologies"],
    ["position", "Job title", "e.g. Python Developer Intern"],
    ["duration", "Duration", "e.g. Jun 2025 – Sep 2025"],
    [
      "description",
      "What did you do?",
      "Describe your responsibilities and achievements.",
    ],
  ],
  projects: [
    ["projectName", "Project name", "e.g. Resume Builder"],
    ["tech", "Technologies", "e.g. JavaScript, HTML, CSS"],
    ["projectLink", "Project link (optional)", "GitHub or live demo URL"],
    [
      "projectDescription",
      "Project description",
      "Explain the problem, solution and your contribution.",
    ],
  ],
};

const listLabels = {
  education: "Education",
  experience: "Experience",
  projects: "Project",
};
const containers = {
  education: document.getElementById("educationFields"),
  experience: document.getElementById("experienceFields"),
  projects: document.getElementById("projectFields"),
};

function addEntry(type) {
  const entry = {};
  fieldTemplates[type].forEach(([key]) => (entry[key] = ""));
  resumeData[type].push(entry);
  renderEntryForms(type);
  renderResume();
}

function renderEntryForms(type) {
  const container = containers[type];
  container.innerHTML = "";

  resumeData[type].forEach((entry, index) => {
    const card = document.createElement("div");
    card.className = "entry";
    const fieldsHTML = fieldTemplates[type]
      .map(([key, label, placeholder]) => {
        const isLong = key === "description" || key === "projectDescription";
        return `
            <div class="field">
              <label>${label}</label>
              ${
                isLong
                  ? `<textarea data-list="${type}" data-index="${index}" data-key="${key}" placeholder="${placeholder}">${escapeHTML(entry[key])}</textarea>`
                  : `<input data-list="${type}" data-index="${index}" data-key="${key}" value="${escapeHTML(entry[key])}" placeholder="${placeholder}">`
              }
            </div>`;
      })
      .join("");

    card.innerHTML = `
          <div class="entry-top">
            <strong>${listLabels[type]} ${index + 1}</strong>
            <button type="button" class="danger small-btn" data-remove="${type}" data-index="${index}">Remove</button>
          </div>
          <div class="field-grid">${fieldsHTML}</div>`;
    container.appendChild(card);
  });
}

// Event delegation: one listener handles all current and future dynamic fields.
editor.addEventListener("input", (event) => {
  if (event.target.dataset.bind) {
    updatePersonalField(event);
    return;
  }

  const { list, index, key } = event.target.dataset;
  if (list && key) {
    resumeData[list][Number(index)][key] = event.target.value;
    renderResume();
  }
});

// Handle Add and Remove buttons with a single click listener.
editor.addEventListener("click", (event) => {
  const addType = event.target.dataset.add;
  const removeType = event.target.dataset.remove;

  if (addType) addEntry(addType);

  if (removeType) {
    const index = Number(event.target.dataset.index);
    resumeData[removeType].splice(index, 1);
    renderEntryForms(removeType);
    renderResume();
  }
});

function renderItems(type) {
  const target = document.getElementById(
    "preview" + type[0].toUpperCase() + type.slice(1),
  );
  const entries = resumeData[type].filter((entry) =>
    Object.values(entry).some((value) => value.trim()),
  );
  if (!entries.length) {
    target.className = "empty";
    target.textContent = `Add your ${type === "projects" ? "projects" : type}.`;
    return;
  }

  target.className = "";
  target.innerHTML = entries
    .map((entry) => {
      if (type === "education") {
        return `<div class="resume-item">
            <div class="item-heading"><span>${escapeHTML(entry.degree || entry.school)}</span><span>${escapeHTML(entry.year)}</span></div>
            <div class="item-sub">${escapeHTML(entry.school)}</div>
            <div class="item-desc">${escapeHTML(entry.detail)}</div>
          </div>`;
      }
      if (type === "experience") {
        return `<div class="resume-item">
            <div class="item-heading"><span>${escapeHTML(entry.position || entry.company)}</span><span>${escapeHTML(entry.duration)}</span></div>
            <div class="item-sub">${escapeHTML(entry.company)}</div>
            <div class="item-desc">${escapeHTML(entry.description)}</div>
          </div>`;
      }
      const link = entry.projectLink
        ? ` <span class="item-sub">| ${escapeHTML(entry.projectLink)}</span>`
        : "";
      return `<div class="resume-item">
          <div class="item-heading"><span>${escapeHTML(entry.projectName)}</span></div>
          <div class="item-sub">${escapeHTML(entry.tech)}${link}</div>
          <div class="item-desc">${escapeHTML(entry.projectDescription)}</div>
        </div>`;
    })
    .join("");
}

function renderResume() {
  document.getElementById("previewName").textContent =
    resumeData.name || "Your Name";
  document.getElementById("previewRole").textContent =
    resumeData.role || "Your Professional Title";

  const contacts = [
    resumeData.email,
    resumeData.phone,
    resumeData.location,
    resumeData.linkedin,
    resumeData.website,
  ].filter(Boolean);
  document.getElementById("previewContact").textContent = contacts.length
    ? contacts.join("  |  ")
    : "Email · Phone · Location";

  const summary = document.getElementById("previewSummary");
  summary.textContent =
    resumeData.summary || "Your professional summary will appear here.";
  summary.className = resumeData.summary ? "" : "empty";

  renderItems("education");
  renderItems("experience");
  renderItems("projects");

  const skills = resumeData.skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
  const skillsTarget = document.getElementById("previewSkills");
  skillsTarget.textContent = skills.length
    ? skills.join("  •  ")
    : "Your skills will appear here.";
  skillsTarget.className = skills.length ? "skills-line" : "skills-line empty";
}

// Bind input events to the initial fields.
editor.addEventListener("input", updatePersonalField);

document
  .getElementById("printBtn")
  .addEventListener("click", () => window.print());

document.getElementById("resetBtn").addEventListener("click", () => {
  if (!confirm("Clear all the resume details?")) return;
  Object.keys(resumeData).forEach((key) => {
    if (Array.isArray(resumeData[key])) resumeData[key] = [];
    else resumeData[key] = "";
  });
  editor.querySelectorAll("[data-bind]").forEach((input) => (input.value = ""));
  Object.keys(containers).forEach(renderEntryForms);
  renderResume();
});

renderResume();



