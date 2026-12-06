/* ==========================================================================
   OryoHub Main Hub Script (assets/js/hub.js)
   ========================================================================== */

(() => {
  const DATA_URL = "assets/data/tools.json";

  const state = {
    tools: [],
    activeCategory: "All",
    searchQuery: ""
  };

  const elements = {
    searchInput: document.getElementById("toolSearchInput"),
    categoryBar: document.getElementById("categoryFilterBar"),
    toolsGrid: document.getElementById("toolsGrid"),
    toolsHeading: document.getElementById("toolsHeading"),
    toolsCount: document.getElementById("toolsCount"),
    emptyState: document.getElementById("emptyToolsState"),
    currentYear: document.getElementById("currentYear")
  };

  function setFooterYear() {
    if (elements.currentYear) {
      elements.currentYear.textContent = String(new Date().getFullYear());
    }
  }

  function getCategories(tools) {
    const unique = new Set(
      tools
        .map((tool) => (tool.category || "").trim())
        .filter(Boolean)
    );
    return ["All", ...Array.from(unique)];
  }

  function renderCategories() {
    if (!elements.categoryBar) return;

    const categories = getCategories(state.tools);
    const fragment = document.createDocumentFragment();

    categories.forEach((category) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "category-btn" + (state.activeCategory === category ? " is-active" : "");
      btn.textContent = category;
      btn.setAttribute("aria-pressed", String(state.activeCategory === category));

      btn.addEventListener("click", () => {
        if (state.activeCategory === category) return;
        state.activeCategory = category;
        renderCategories();
        renderTools();
      });

      fragment.appendChild(btn);
    });

    elements.categoryBar.replaceChildren(fragment);
  }

  function getFilteredTools() {
    const q = state.searchQuery.trim().toLowerCase();

    return state.tools.filter((tool) => {
      const matchesCategory =
        state.activeCategory === "All" ||
        (tool.category || "").toLowerCase() === state.activeCategory.toLowerCase();

      if (!matchesCategory) return false;
      if (!q) return true;

      const haystack = [
        tool.name || "",
        tool.category || "",
        tool.description || ""
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }

  function createToolCard(tool) {
    const card = document.createElement("a");
    card.className = "tool-card";
    card.href = tool.url || "#";

    const topRow = document.createElement("div");
    topRow.className = "tool-card-top";

    const iconBox = document.createElement("span");
    iconBox.className = "tool-icon-box";
    iconBox.setAttribute("aria-hidden", "true");
    iconBox.textContent = tool.icon || "🛠️";

    const catTag = document.createElement("span");
    catTag.className = "tool-category-tag";
    catTag.textContent = tool.category || "Utility";

    topRow.append(iconBox, catTag);

    const title = document.createElement("h3");
    title.className = "tool-title";
    title.textContent = tool.name || "Untitled Tool";

    const desc = document.createElement("p");
    desc.className = "tool-desc";
    desc.textContent = tool.description || "";

    const cta = document.createElement("span");
    cta.className = "tool-cta";
    cta.textContent = "Open Tool →";

    card.append(topRow, title, desc, cta);
    return card;
  }

  function updateHeadingAndCount(visibleCount, totalCount) {
    if (elements.toolsHeading) {
      elements.toolsHeading.textContent =
        state.activeCategory === "All" ? "All Tools" : state.activeCategory;
    }

    if (elements.toolsCount) {
      const isFiltered = state.activeCategory !== "All" || state.searchQuery.trim() !== "";
      elements.toolsCount.textContent = isFiltered
        ? `Showing ${visibleCount} of ${totalCount} tools`
        : `${totalCount} free tools available`;
    }
  }

  function renderTools() {
    if (!elements.toolsGrid) return;

    const filtered = getFilteredTools();
    const fragment = document.createDocumentFragment();

    filtered.forEach((tool) => {
      fragment.appendChild(createToolCard(tool));
    });

    elements.toolsGrid.replaceChildren(fragment);
    updateHeadingAndCount(filtered.length, state.tools.length);

    if (elements.emptyState) {
      elements.emptyState.hidden = filtered.length > 0;
    }
  }

  function bindEvents() {
    if (elements.searchInput) {
      elements.searchInput.addEventListener("input", (event) => {
        state.searchQuery = event.target.value || "";
        renderTools();
      });
    }
  }

  async function initHub() {
    setFooterYear();
    bindEvents();

    try {
      const response = await fetch(DATA_URL, { cache: "default" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      state.tools = Array.isArray(data) ? data : [];

      renderCategories();
      renderTools();
    } catch (error) {
      console.error("Failed to load tools data:", error);
      if (elements.toolsCount) {
        elements.toolsCount.textContent = "";
      }
      if (elements.emptyState) {
        elements.emptyState.hidden = false;
        elements.emptyState.textContent =
          "Could not load tools list. If opening locally, run a local server (such as VS Code Live Server) so JSON files can be fetched.";
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHub);
  } else {
    initHub();
  }
})();
