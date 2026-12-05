// Main bootstrap controller for the Anthropic Economic Index Atlas
// Loads data & TopoJSON, initializes AEI_STATE, mounts AEI_VIEWS, and wires global controls.

(function () {
  "use strict";

  const PERIOD_LABELS = {
    m2026_05: "May 2026",
    m2026_04: "Apr 2026",
    delta: "Apr → May Δ"
  };

  function showStatus(message, isError) {
    const el = document.getElementById("atlas-status");
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    el.style.borderColor = isError ? "#C85A32" : "#1D7874";
  }

  function hideStatus() {
    const el = document.getElementById("atlas-status");
    if (el) el.hidden = true;
  }

  function populateMetricSelect(selectEl, data, currentMetric) {
    if (!selectEl || !window.AEI_CONFIG) return;
    const { METRICS } = window.AEI_CONFIG;

    const groups = new Map();
    const groupOrder = ["Adoption", "Collaboration", "Time & Skill", "Use Case", "Artifacts"];
    groupOrder.forEach((g) => groups.set(g, []));

    Object.values(METRICS).forEach((m) => {
      const g = m.group || "Other";
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push({ value: m.id, label: m.label });
    });

    const catalog = data?.artifact_catalog || [];
    catalog.forEach((art) => {
      groups.get("Artifacts").push({
        value: `artifact:${art.id}`,
        label: `Artifact: ${art.label}`
      });
    });

    selectEl.innerHTML = "";
    for (const [groupName, options] of groups.entries()) {
      if (!options.length) continue;
      const optgroup = document.createElement("optgroup");
      optgroup.label = groupName;
      options.forEach((opt) => {
        const o = document.createElement("option");
        o.value = opt.value;
        o.textContent = opt.label;
        optgroup.appendChild(o);
      });
      selectEl.appendChild(optgroup);
    }

    ensureMetricOption(selectEl, currentMetric, catalog);
    selectEl.value = currentMetric;
  }

  function ensureMetricOption(selectEl, metricId, catalog) {
    if (!selectEl || !metricId) return;
    const exists = Array.from(selectEl.options).some((o) => o.value === metricId);
    if (!exists && window.AEI_CONFIG.isArtifactMetric(metricId)) {
      const meta = window.AEI_CONFIG.getMetricMeta(metricId, catalog);
      let artGroup = Array.from(selectEl.querySelectorAll("optgroup")).find(
        (g) => g.label === "Artifacts"
      );
      if (!artGroup) {
        artGroup = document.createElement("optgroup");
        artGroup.label = "Artifacts";
        selectEl.appendChild(artGroup);
      }
      const o = document.createElement("option");
      o.value = metricId;
      o.textContent = meta.label;
      artGroup.appendChild(o);
    }
  }

  function renderStoryPills(containerEl, store) {
    if (!containerEl || !window.AEI_CONFIG) return;
    containerEl.innerHTML = "";
    window.AEI_CONFIG.STORY_PRESETS.forEach((story) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "story-pill";
      btn.dataset.storyId = story.id;
      btn.textContent = story.pill;
      btn.addEventListener("click", () => {
        store.applyStory(story.id);
      });
      containerEl.appendChild(btn);
    });
  }

  function syncControls(state, store, data) {
    // Scope buttons
    document.querySelectorAll("#control-bar [data-scope]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.scope === state.scope);
    });

    // Period buttons
    document.querySelectorAll("#control-bar [data-period]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.period === state.period);
    });

    // Metric select
    const metricSelect = document.getElementById("metric-select");
    if (metricSelect) {
      ensureMetricOption(metricSelect, state.metric, data?.artifact_catalog);
      if (metricSelect.value !== state.metric) {
        metricSelect.value = state.metric;
      }
    }

    // Clear brush / reset region filter pills
    const clearBrushBtn = document.getElementById("clear-brush-btn");
    const clearBrushCount = document.getElementById("clear-brush-count");
    if (clearBrushBtn) {
      const count = state.brushedIds ? state.brushedIds.size : 0;
      clearBrushBtn.hidden = count === 0;
      if (clearBrushCount) clearBrushCount.textContent = count > 0 ? `(${count})` : "";
    }

    const clearRegionBtn = document.getElementById("clear-region-btn");
    const clearRegionName = document.getElementById("clear-region-name");
    if (clearRegionBtn) {
      clearRegionBtn.hidden = !state.regionFilter;
      if (clearRegionName) {
        clearRegionName.textContent = state.regionFilter ? `(${state.regionFilter})` : "";
      }
    }

    // Story pills & caption
    const presets = window.AEI_CONFIG.STORY_PRESETS;
    const activeStoryObj = presets.find((s) => s.id === state.activeStory) || null;
    document.querySelectorAll("#story-pills .story-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.storyId === state.activeStory);
    });

    const captionEl = document.getElementById("story-caption");
    if (captionEl) {
      if (activeStoryObj) {
        captionEl.textContent = activeStoryObj.caption;
      } else {
        const meta = window.AEI_CONFIG.getMetricMeta(state.metric, data?.artifact_catalog);
        const sel = store.getItem(state.selectedId, state.scope);
        const selText = sel ? ` Focused on ${sel.name}.` : "";
        captionEl.textContent = `Custom exploration — ${meta.label} (${PERIOD_LABELS[state.period] || state.period}).${selText}`;
      }
    }

    // Map card header
    const meta = window.AEI_CONFIG.getMetricMeta(state.metric, data?.artifact_catalog);
    const titleEl = document.getElementById("map-metric-title");
    const descEl = document.getElementById("map-metric-desc");
    const periodBadge = document.getElementById("map-period-badge");
    const filterBadge = document.getElementById("map-filter-badge");

    if (titleEl) {
      titleEl.textContent =
        state.period === "delta" ? `${meta.label} — Apr → May Change` : meta.label;
    }
    if (descEl) descEl.textContent = meta.description;
    if (periodBadge) {
      const scopeLabel = state.scope === "us" ? "US States (51)" : "World (121)";
      periodBadge.textContent = `${scopeLabel} · ${PERIOD_LABELS[state.period] || state.period}`;
    }
    if (filterBadge) {
      const parts = [];
      if (state.regionFilter) parts.push(`Region: ${state.regionFilter}`);
      if (state.brushedIds && state.brushedIds.size > 0) {
        parts.push(`Brushed: ${state.brushedIds.size}`);
      }
      if (parts.length) {
        filterBadge.textContent = parts.join(" · ");
        filterBadge.hidden = false;
      } else {
        filterBadge.hidden = true;
      }
    }
  }

  function wireSearchAutocomplete(inputEl, resultsEl, store, data) {
    if (!inputEl || !resultsEl || !data) return;

    const allEntries = [
      ...(data.countries || []).map((d) => ({
        id: d.id,
        name: d.name,
        region: d.region,
        scope: "world",
        scopeLabel: "Country"
      })),
      ...(data.states || []).map((d) => ({
        id: d.id,
        name: d.name,
        region: d.region,
        scope: "us",
        scopeLabel: "US State"
      }))
    ];

    let focusedIdx = -1;
    let currentMatches = [];

    function closeResults() {
      resultsEl.hidden = true;
      resultsEl.innerHTML = "";
      focusedIdx = -1;
    }

    function selectEntry(entry) {
      if (!entry) return;
      if (store.state.scope !== entry.scope) {
        store.set({
          scope: entry.scope,
          selectedId: entry.id,
          activeStory: null
        });
      } else {
        store.set({
          selectedId: entry.id,
          activeStory: null
        });
      }
      inputEl.value = "";
      closeResults();
    }

    function updateFocused() {
      const items = resultsEl.querySelectorAll(".search-result-item");
      items.forEach((el, idx) => {
        el.classList.toggle("focused", idx === focusedIdx);
        if (idx === focusedIdx) el.scrollIntoView({ block: "nearest" });
      });
    }

    function renderMatches(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        closeResults();
        return;
      }

      currentMatches = allEntries
        .filter(
          (e) =>
            e.name.toLowerCase().includes(q) ||
            e.id.toLowerCase().includes(q) ||
            (e.region && e.region.toLowerCase().includes(q))
        )
        .sort((a, b) => {
          const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
          const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
          if (aStarts !== bStarts) return aStarts - bStarts;
          const aSameScope = a.scope === store.state.scope ? 0 : 1;
          const bSameScope = b.scope === store.state.scope ? 0 : 1;
          if (aSameScope !== bSameScope) return aSameScope - bSameScope;
          return a.name.localeCompare(b.name);
        })
        .slice(0, 12);

      resultsEl.innerHTML = "";
      focusedIdx = -1;

      if (!currentMatches.length) {
        const empty = document.createElement("div");
        empty.className = "search-empty";
        empty.textContent = `No country or state matching "${query.trim()}"`;
        resultsEl.appendChild(empty);
        resultsEl.hidden = false;
        return;
      }

      currentMatches.forEach((entry, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search-result-item";
        btn.setAttribute("role", "option");

        const nameSpan = document.createElement("span");
        nameSpan.className = "search-result-name";
        nameSpan.textContent = entry.name;

        const metaSpan = document.createElement("span");
        metaSpan.className = "search-result-meta";
        metaSpan.textContent = `${entry.scopeLabel} · ${entry.id}`;

        btn.appendChild(nameSpan);
        btn.appendChild(metaSpan);

        btn.addEventListener("mouseenter", () => {
          focusedIdx = idx;
          updateFocused();
        });
        btn.addEventListener("mousedown", (e) => {
          e.preventDefault(); // prevent blur before click
          selectEntry(entry);
        });

        resultsEl.appendChild(btn);
      });

      resultsEl.hidden = false;
    }

    inputEl.addEventListener("input", () => renderMatches(inputEl.value));
    inputEl.addEventListener("focus", () => {
      if (inputEl.value.trim()) renderMatches(inputEl.value);
    });
    inputEl.addEventListener("blur", () => {
      setTimeout(closeResults, 140);
    });
    inputEl.addEventListener("keydown", (e) => {
      if (resultsEl.hidden || !currentMatches.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        focusedIdx = (focusedIdx + 1) % currentMatches.length;
        updateFocused();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        focusedIdx = (focusedIdx - 1 + currentMatches.length) % currentMatches.length;
        updateFocused();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const target = currentMatches[focusedIdx >= 0 ? focusedIdx : 0];
        selectEntry(target);
      } else if (e.key === "Escape") {
        closeResults();
      }
    });
  }

  function renderMethodologySampleRows(containerEl, data) {
    if (!containerEl) return;
    const rows = data?.metadata?.sample_raw_rows || [];
    if (!rows.length) {
      containerEl.innerHTML = `<div class="search-empty">No sample raw rows available in metadata.</div>`;
      return;
    }

    const cols = Object.keys(rows[0]);
    const table = document.createElement("table");
    table.className = "sample-table";

    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    cols.forEach((col) => {
      const th = document.createElement("th");
      th.textContent = col;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    rows.forEach((row) => {
      const tr = document.createElement("tr");
      cols.forEach((col) => {
        const td = document.createElement("td");
        td.textContent = row[col] != null ? String(row[col]) : "";
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    containerEl.innerHTML = "";
    containerEl.appendChild(table);
  }

  function mountAllViews(store) {
    const views = window.AEI_VIEWS || {};
    const safeMount = (name, fn) => {
      if (typeof fn !== "function") return;
      try {
        fn();
      } catch (err) {
        console.error(`Failed to mount AEI_VIEWS.${name}:`, err);
      }
    };

    if (views.map?.mount) {
      safeMount("map", () =>
        views.map.mount(store, {
          mapEl: document.getElementById("atlas-map-container"),
          legendEl: document.getElementById("atlas-legend-container")
        })
      );
    }
    if (views.dossier?.mount) {
      safeMount("dossier", () =>
        views.dossier.mount(store, document.getElementById("dossier-container"))
      );
    }
    if (views.scatter?.mount) {
      safeMount("scatter", () =>
        views.scatter.mount(store, document.getElementById("scatter-container"))
      );
    }
    if (views.ternary?.mount) {
      safeMount("ternary", () =>
        views.ternary.mount(store, document.getElementById("ternary-container"))
      );
    }
    if (views.pulse?.mount) {
      safeMount("pulse", () =>
        views.pulse.mount(store, document.getElementById("pulse-container"))
      );
    }
    if (views.artifacts?.mount) {
      safeMount("artifacts", () =>
        views.artifacts.mount(store, document.getElementById("artifacts-container"))
      );
    }
    if (views.compression?.mount) {
      safeMount("compression", () =>
        views.compression.mount(store, document.getElementById("compression-container"))
      );
    }
  }

  async function bootstrap() {
    const store = window.AEI_STATE;
    if (!store || !window.AEI_CONFIG) {
      showStatus("Atlas configuration or state store failed to load.", true);
      return;
    }

    try {
      const fetchJson = async (url) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
        return res.json();
      };

      const [data, worldTopo, usTopo] = await Promise.all([
        fetchJson("data/aei_atlas.json"),
        fetchJson("data/geo/countries-110m.json"),
        fetchJson("data/geo/states-10m.json")
      ]);

      hideStatus();

      // Initialize store
      store.init(data, worldTopo, usTopo);

      // Populate controls
      const metricSelect = document.getElementById("metric-select");
      populateMetricSelect(metricSelect, data, store.state.metric);
      renderStoryPills(document.getElementById("story-pills"), store);
      wireSearchAutocomplete(
        document.getElementById("geo-search"),
        document.getElementById("geo-search-results"),
        store,
        data
      );
      renderMethodologySampleRows(document.getElementById("methodology-sample-rows"), data);

      // Wire Scope buttons
      document.querySelectorAll("#control-bar [data-scope]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextScope = btn.dataset.scope;
          if (nextScope && nextScope !== store.state.scope) {
            store.set({ scope: nextScope, activeStory: null });
          }
        });
      });

      // Wire Period buttons
      document.querySelectorAll("#control-bar [data-period]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextPeriod = btn.dataset.period;
          if (nextPeriod && nextPeriod !== store.state.period) {
            store.set({ period: nextPeriod, activeStory: null });
          }
        });
      });

      // Wire Metric select
      if (metricSelect) {
        metricSelect.addEventListener("change", () => {
          store.set({ metric: metricSelect.value, activeStory: null });
        });
      }

      // Wire Clear Brush & Reset Region Filter
      const clearBrushBtn = document.getElementById("clear-brush-btn");
      if (clearBrushBtn) {
        clearBrushBtn.addEventListener("click", () => store.clearBrush());
      }
      const clearRegionBtn = document.getElementById("clear-region-btn");
      if (clearRegionBtn) {
        clearRegionBtn.addEventListener("click", () => store.set({ regionFilter: null }));
      }

      // Subscribe UI controls to store updates and perform initial sync
      store.subscribe((state) => syncControls(state, store, data));
      syncControls(store.state, store, data);

      // Mount all available visualization modules on window.AEI_VIEWS
      mountAllViews(store);
    } catch (err) {
      console.error("Atlas bootstrap error:", err);
      showStatus(
        `Could not load atlas data (${err.message}). Make sure you are serving the directory over HTTP (e.g. python3 -m http.server).`,
        true
      );
    }
  }

  document.addEventListener("DOMContentLoaded", bootstrap);
})();
