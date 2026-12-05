// Reactive state store + shared tooltip controller for the Anthropic Economic Index Atlas
// Attached to window.AEI_STATE and window.AEI_TOOLTIP

(function () {
  class AtlasStore {
    constructor() {
      this.data = null;
      this.topo = { world: null, us: null };
      this.listeners = new Set();
      this.state = {
        scope: "world",          // "world" | "us"
        period: "m2026_05",      // "m2026_05" | "m2026_04" | "delta"
        metric: "aui",           // metric key in AEI_CONFIG.METRICS or "artifact:<id>"
        selectedId: "USA",       // active region in Dossier
        compareId: "AUS",        // optional comparison region in Dossier
        hoveredId: null,         // hovered region across linked views
        brushedIds: new Set(),   // active brush selection (empty => no filter)
        brushSource: null,       // "map-legend" | "scatter" | "ternary" | null
        regionFilter: null,      // optional continent / US census region filter
        selectedArtifact: "code_fix_or_debug",
        scatterX: "aui",
        scatterY: "auto",
        activeStory: "global-divide",
        showSample: true         // hatch / hollow thin-sample geographies across views
      };
    }

    init(data, worldTopo, usTopo) {
      this.data = data;
      this.topo.world = worldTopo;
      this.topo.us = usTopo;
      this._countryById = new Map(data.countries.map((d) => [d.id, d]));
      this._countryByNum = new Map(data.countries.map((d) => [d.numId, d]));
      this._stateById = new Map(data.states.map((d) => [d.id, d]));
      this._stateByFips = new Map(data.states.map((d) => [d.fips, d]));
      this.emit(["init"]);
    }

    getItems(scope = this.state.scope) {
      if (!this.data) return [];
      return scope === "us" ? this.data.states : this.data.countries;
    }

    getBaseline(scope = this.state.scope) {
      if (!this.data) return null;
      return scope === "us" ? this.data.us_baseline : this.data.global;
    }

    getItem(id, scope = this.state.scope) {
      if (!id || !this.data) return null;
      if (scope === "us") return this._stateById.get(id) || null;
      return this._countryById.get(id) || null;
    }

    getCountryByNum(numId) {
      return this._countryByNum ? this._countryByNum.get(String(numId).padStart(3, "0")) || null : null;
    }

    getStateByFips(fips) {
      return this._stateByFips ? this._stateByFips.get(String(fips).padStart(2, "0")) || null : null;
    }

    set(patch) {
      const changed = [];
      for (const [k, v] of Object.entries(patch)) {
        if (k === "brushedIds") {
          this.state.brushedIds = v instanceof Set ? v : new Set(v || []);
          changed.push(k);
        } else if (this.state[k] !== v) {
          this.state[k] = v;
          changed.push(k);
        }
      }
      // When switching scope, ensure selectedId & compareId belong to new scope & clear brushes
      if (changed.includes("scope")) {
        this.state.brushedIds = new Set();
        this.state.brushSource = null;
        this.state.regionFilter = null;
        if (this.state.scope === "us") {
          if (!this._stateById.has(this.state.selectedId)) this.state.selectedId = "US-MD";
          if (this.state.compareId && !this._stateById.has(this.state.compareId)) this.state.compareId = "US-DC";
        } else {
          if (!this._countryById.has(this.state.selectedId)) this.state.selectedId = "USA";
          if (this.state.compareId && !this._countryById.has(this.state.compareId)) this.state.compareId = "AUS";
        }
        changed.push("selectedId", "compareId", "brushedIds", "regionFilter");
      }
      if (changed.length) this.emit(changed);
    }

    applyStory(storyId) {
      const story = window.AEI_CONFIG.STORY_PRESETS.find((s) => s.id === storyId);
      if (!story) return;
      this.set({
        scope: story.scope,
        period: story.period,
        metric: story.metric,
        selectedId: story.selectedId,
        compareId: story.compareId,
        scatterX: story.scatterX,
        scatterY: story.scatterY,
        activeStory: story.id,
        brushedIds: new Set(),
        brushSource: null,
        regionFilter: null
      });
    }

    clearBrush() {
      this.set({ brushedIds: new Set(), brushSource: null });
    }

    isActive(id) {
      const { brushedIds, regionFilter, scope } = this.state;
      if (regionFilter) {
        const item = this.getItem(id, scope);
        if (!item || item.region !== regionFilter) return false;
      }
      if (brushedIds && brushedIds.size > 0) {
        return brushedIds.has(id);
      }
      return true;
    }

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    emit(changed) {
      const changedSet = new Set(changed);
      for (const fn of this.listeners) {
        try {
          fn(this.state, changedSet, this);
        } catch (err) {
          console.error("AtlasStore listener error:", err);
        }
      }
    }
  }

  // Shared floating tooltip singleton
  const Tooltip = {
    el: null,
    ensure() {
      if (!this.el) {
        this.el = document.createElement("div");
        this.el.className = "aei-tooltip";
        this.el.style.opacity = "0";
        this.el.style.pointerEvents = "none";
        document.body.appendChild(this.el);
      }
      return this.el;
    },
    show(html, event) {
      const el = this.ensure();
      el.innerHTML = html;
      el.style.opacity = "1";
      this.move(event);
    },
    move(event) {
      if (!this.el || !event) return;
      const pad = 14;
      const rect = this.el.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let left = event.clientX + pad;
      let top = event.clientY + pad;
      if (left + rect.width > vw - 10) left = Math.max(10, event.clientX - rect.width - pad);
      if (top + rect.height > vh - 10) top = Math.max(10, event.clientY - rect.height - pad);
      this.el.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
    },
    hide() {
      if (this.el) this.el.style.opacity = "0";
    }
  };

  window.AEI_STATE = new AtlasStore();
  window.AEI_TOOLTIP = Tooltip;
})();
