const state = {
  issues: [],
  filter: "all",
};

const elements = {
  issueContainer: document.getElementById("all-issue-container"),
  issueCount: document.getElementById("issue-count"),
  tabButtons: document.querySelectorAll("[data-filter]"),
};

const apiUrl = "https://phi-lab-server.vercel.app/api/v1/lab/issues";

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "2-digit",
    day: "numeric",
    year: "numeric",
  });
};

const getPriorityStyles = (priority) => {
  const normalized = (priority || "").toLowerCase();

  if (normalized === "high") {
    return "bg-rose-50 text-rose-400 border-rose-200";
  }

  if (normalized === "medium") {
    return "bg-amber-50 text-amber-500 border-amber-200";
  }

  return "bg-slate-100 text-slate-400 border-slate-200";
};

const getTopBorder = (status) => {
  return status === "closed" ? "border-t-violet-500" : "border-t-emerald-500";
};

const setActiveTab = () => {
  elements.tabButtons.forEach((button) => {
    const isActive = button.dataset.filter === state.filter;
    button.className = isActive
      ? "tab-btn btn btn-primary"
      : "tab-btn btn btn-soft btn-primary";
  });
};

const updateSummary = () => {
  if (!elements.issueCount) return;

  if (state.filter === "open") {
    elements.issueCount.textContent = `${state.issues.filter((issue) => issue.status === "open").length} Open Issues`;
    return;
  }

  if (state.filter === "closed") {
    elements.issueCount.textContent = `${state.issues.filter((issue) => issue.status === "closed").length} Closed Issues`;
    return;
  }

  elements.issueCount.textContent = `${state.issues.length} Issues`;
};

const renderIssues = () => {
  if (!elements.issueContainer) return;

  const filteredIssues =
    state.filter === "open"
      ? state.issues.filter((issue) => issue.status === "open")
      : state.filter === "closed"
        ? state.issues.filter((issue) => issue.status === "closed")
        : state.issues;

  elements.issueContainer.innerHTML = "";

  filteredIssues.forEach((issue) => {
    const card = document.createElement("article");
    card.className = [
      "group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
      "border-t-4",
      getTopBorder(issue.status),
    ].join(" ");

    const labels = Array.isArray(issue.labels) ? issue.labels : [];
    const priorityClass = getPriorityStyles(issue.priority);
    const statusLabel = issue.status === "closed" ? "Closed" : "Open";

    card.innerHTML = `
      <div class="mb-4 flex items-start justify-between gap-3">
        <div class="flex items-center gap-2">
          <span class="inline-flex h-8 w-8 items-center justify-center rounded-full ${issue.status === "closed" ? "bg-violet-50 text-violet-500" : "bg-emerald-50 text-emerald-500"}">
            <i class="fa-solid ${issue.status === "closed" ? "fa-circle-check" : "fa-circle-dot"} text-sm"></i>
          </span>
          <span class="rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${priorityClass}">${escapeHtml(
            (issue.priority || "low").toUpperCase(),
          )}</span>
        </div>
        <span class="text-[11px] font-medium uppercase tracking-wide text-slate-400">${statusLabel}</span>
      </div>

      <h3 class="line-clamp-2 min-h-[3rem] text-sm font-semibold leading-6 text-slate-700">${escapeHtml(
        issue.title || "Untitled issue",
      )}</h3>

      <p class="mt-2 line-clamp-3 text-xs leading-5 text-slate-400">${escapeHtml(
        issue.description || "",
      )}</p>

      <div class="mt-4 flex flex-wrap gap-2">
        ${labels
          .map(
            (label) => `
              <span class="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-500">
                ${escapeHtml(label)}
              </span>
            `,
          )
          .join("")}
      </div>

      <div class="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <p>#${escapeHtml(issue.id)} by ${escapeHtml(issue.author || "unknown")}</p>
        <p class="mt-1">${formatDate(issue.createdAt)}</p>
      </div>
    `;

    elements.issueContainer.append(card);
  });

  updateSummary();
  setActiveTab();
};

const bindFilters = () => {
  elements.tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.filter = button.dataset.filter;
      renderIssues();
    });
  });
};

const loadIssue = () => {
  fetch(apiUrl)
    .then((res) => res.json())
    .then((data) => {
      state.issues = Array.isArray(data.data) ? data.data : [];
      renderIssues();
    })
    .catch((error) => {
      console.error("Failed to load issues:", error);
      if (elements.issueContainer) {
        elements.issueContainer.innerHTML = `
          <div class="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-600">
            Failed to load issues. Please check the API and refresh the page.
          </div>
        `;
      }
    });
};

if (elements.tabButtons.length) {
  bindFilters();
  loadIssue();
}
