// "The Automation Paradox" Interactive Scatter & 2D Brush Explorer
// Attached to window.AEI_VIEWS.scatter = { mount }

(function () {
  const AXIS_CHOICES = [
    "aui",
    "auto",
    "speedup",
    "coursework",
    "work",
    "personal",
    "autonomy",
    "ai_edu",
    "human_edu",
    "edu_gap",
    "human_hrs",
    "human_only"
  ];

  const PRESETS = [
    { label: "Adoption vs. Automation", x: "aui", y: "auto" },
    { label: "Adoption vs. Speedup", x: "aui", y: "speedup" },
    { label: "Human vs. AI Education", x: "human_edu", y: "ai_edu" },
    { label: "Autonomy vs. Human Ability", x: "autonomy", y: "human_only" }
  ];

  const LANDMARKS_WORLD = new Set(["USA", "AUS", "NOR", "ZWE", "IND", "SGP", "CHN", "GBR"]);
  const LANDMARKS_US = new Set(["US-DC", "US-CA", "US-MD", "US-WV", "US-IN", "US-WA"]);

  const EXTRA_METRIC_META = {
    human_edu: {
      id: "human_edu",
      label: "Human Education Level (yrs)",
      shortLabel: "Human Edu Yrs",
      unit: "yrs",
      scaleType: "linear",
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(1)} yrs`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(2)} yrs`)
    }
  };

  function getMeta(metricId) {
    if (EXTRA_METRIC_META[metricId]) return EXTRA_METRIC_META[metricId];
    return window.AEI_CONFIG.getMetricMeta(metricId);
  }

  function formatVal(val, metricId, period) {
    const meta = getMeta(metricId);
    if (val == null || isNaN(val)) return "—";
    return period === "delta" ? meta.formatDelta(val) : meta.format(val);
  }

  function injectStyles() {
    if (document.getElementById("aei-scatter-styles")) return;
    const style = document.createElement("style");
    style.id = "aei-scatter-styles";
    style.textContent = `
      .aei-scatter-wrap {
        display: flex;
        flex-direction: column;
        gap: 8px;
        width: 100%;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .aei-scatter-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px 10px;
      }
      .aei-scatter-presets {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .aei-scatter-pill {
        appearance: none;
        border: 1px solid #d6d0c4;
        background: #faf8f5;
        color: #4a4640;
        font-size: 11px;
        font-weight: 500;
        padding: 4px 9px;
        border-radius: 999px;
        cursor: pointer;
        transition: all 0.15s ease;
        line-height: 1.2;
      }
      .aei-scatter-pill:hover {
        border-color: #9e9689;
        background: #f2eee7;
      }
      .aei-scatter-pill.is-active {
        background: #1f1d1a;
        color: #faf8f5;
        border-color: #1f1d1a;
      }
      .aei-scatter-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .aei-scatter-axis-group {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 11px;
        color: #64605a;
        font-weight: 600;
      }
      .aei-scatter-select {
        border: 1px solid #d6d0c4;
        background: #ffffff;
        color: #24221f;
        font-size: 11px;
        padding: 3px 6px;
        border-radius: 6px;
        cursor: pointer;
        max-width: 138px;
      }
      .aei-scatter-corr {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 600;
        padding: 3px 8px;
        border-radius: 6px;
        background: #f2eee7;
        color: #2d2a26;
        border: 1px solid #e2ddd4;
        font-variant-numeric: tabular-nums;
      }
      .aei-scatter-svg {
        width: 100%;
        height: auto;
        display: block;
        overflow: visible;
        user-select: none;
      }
      .aei-scatter-axis text {
        font-size: 10px;
        fill: #6e6962;
        font-variant-numeric: tabular-nums;
      }
      .aei-scatter-axis path,
      .aei-scatter-axis line {
        stroke: #d6d0c4;
      }
      .aei-scatter-grid line {
        stroke: #ece7de;
        stroke-dasharray: 2, 2;
      }
      .aei-scatter-grid path {
        display: none;
      }
      .aei-scatter-brush .selection {
        fill: #2b6cb0;
        fill-opacity: 0.12;
        stroke: #2b6cb0;
        stroke-width: 1.2px;
        stroke-dasharray: 3, 2;
      }
      .aei-scatter-dot {
        cursor: pointer;
        transition: opacity 0.18s ease, stroke-width 0.12s ease;
      }
      .aei-scatter-label {
        font-size: 9.5px;
        font-weight: 600;
        fill: #2d2a26;
        pointer-events: none;
        paint-order: stroke;
        stroke: rgba(255, 255, 255, 0.92);
        stroke-width: 3px;
        stroke-linejoin: round;
      }
      .aei-scatter-legend {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px 10px;
        padding-top: 2px;
      }
      .aei-scatter-regions {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .aei-scatter-region-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        border: 1px solid #e2ddd4;
        background: #ffffff;
        color: #3d3a35;
        font-size: 10.5px;
        font-weight: 500;
        padding: 3px 8px;
        border-radius: 999px;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .aei-scatter-region-pill:hover {
        border-color: #9e9689;
        background: #faf8f5;
      }
      .aei-scatter-region-pill.is-selected {
        border-color: #1f1d1a;
        background: #1f1d1a;
        color: #ffffff;
      }
      .aei-scatter-region-pill.is-dimmed {
        opacity: 0.42;
      }
      .aei-scatter-swatch {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
      }
      .aei-scatter-hint {
        font-size: 10px;
        color: #847e75;
      }
      .aei-scatter-corr-robust {
        background: #ffffff;
        color: #1d7874;
        border-color: rgba(29, 120, 116, 0.35);
      }
      .aei-scatter-sample-key {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 12px;
        width: 100%;
        font-size: 10.5px;
        color: #5c574f;
      }
      .aei-sample-key-item {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .aei-scatter-quadrant-label {
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.02em;
        fill: #8c857b;
        opacity: 0.88;
        pointer-events: none;
        paint-order: stroke;
        stroke: rgba(253, 252, 250, 0.9);
        stroke-width: 3px;
        stroke-linejoin: round;
      }
      .aei-scatter-brush-summary {
        display: none;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 6px 11px;
        border-radius: 8px;
        background: #ebf4ff;
        border: 1px solid #bfdbfe;
        color: #1e3a5f;
        font-size: 11.5px;
        font-variant-numeric: tabular-nums;
      }
      .aei-scatter-brush-summary.is-visible {
        display: flex;
      }
      .aei-scatter-brush-clear {
        appearance: none;
        border: 1px solid #93c5fd;
        background: #ffffff;
        color: #1e4e8c;
        font-size: 11px;
        font-weight: 600;
        padding: 2px 9px;
        border-radius: 999px;
        cursor: pointer;
        flex-shrink: 0;
        transition: all 0.15s ease;
      }
      .aei-scatter-brush-clear:hover {
        background: #1e4e8c;
        color: #ffffff;
        border-color: #1e4e8c;
      }
    `;
    document.head.appendChild(style);
  }

  function computePearsonAndOLS(points, useLogX) {
    const valid = points.filter((p) => {
      if (p.x == null || p.y == null || isNaN(p.x) || isNaN(p.y)) return false;
      if (useLogX && p.x <= 0) return false;
      return true;
    });
    const n = valid.length;
    if (n < 3) return null;

    const xs = valid.map((p) => (useLogX ? Math.log10(p.x) : p.x));
    const ys = valid.map((p) => p.y);

    const meanX = d3.mean(xs);
    const meanY = d3.mean(ys);

    let num = 0;
    let denX = 0;
    let denY = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - meanX;
      const dy = ys[i] - meanY;
      num += dx * dy;
      denX += dx * dx;
      denY += dy * dy;
    }

    if (denX === 0 || denY === 0) return null;
    const r = num / Math.sqrt(denX * denY);
    const slope = num / denX;
    const intercept = meanY - slope * meanX;
    return {
      n,
      r,
      r2: r * r,
      slope,
      intercept,
      minX: d3.min(valid, (p) => p.x),
      maxX: d3.max(valid, (p) => p.x)
    };
  }

  function mount(store, containerEl) {
    if (!containerEl) return;
    injectStyles();
    containerEl.innerHTML = "";

    const wrap = d3.select(containerEl).append("div").attr("class", "aei-scatter-wrap");

    // Toolbar
    const toolbar = wrap.append("div").attr("class", "aei-scatter-toolbar");
    const presetRow = toolbar.append("div").attr("class", "aei-scatter-presets");

    const controlsRow = toolbar.append("div").attr("class", "aei-scatter-controls");
    const xGroup = controlsRow.append("label").attr("class", "aei-scatter-axis-group").text("X ");
    const xSelect = xGroup.append("select").attr("class", "aei-scatter-select").attr("aria-label", "Scatter X Axis");

    const yGroup = controlsRow.append("label").attr("class", "aei-scatter-axis-group").text("Y ");
    const ySelect = yGroup.append("select").attr("class", "aei-scatter-select").attr("aria-label", "Scatter Y Axis");

    const corrBadge = controlsRow.append("div").attr("class", "aei-scatter-corr").text("r = — · R² = —");
    const corrRobustBadge = controlsRow
      .append("div")
      .attr("class", "aei-scatter-corr aei-scatter-corr-robust")
      .attr("title", "Correlation recomputed after dropping thin-sample places (< 0.1% of sampled conversations)");

    for (const key of AXIS_CHOICES) {
      const meta = getMeta(key);
      xSelect.append("option").attr("value", key).text(meta.shortLabel);
      ySelect.append("option").attr("value", key).text(meta.shortLabel);
    }

    const presetButtons = presetRow
      .selectAll("button")
      .data(PRESETS)
      .join("button")
      .attr("type", "button")
      .attr("class", "aei-scatter-pill")
      .text((d) => d.label)
      .on("click", (_, d) => {
        store.set({ scatterX: d.x, scatterY: d.y });
      });

    xSelect.on("change", function () {
      store.set({ scatterX: this.value });
    });
    ySelect.on("change", function () {
      store.set({ scatterY: this.value });
    });

    // SVG setup
    const W = 580;
    const H = 400;
    const margin = { top: 18, right: 20, bottom: 44, left: 54 };
    const innerW = W - margin.left - margin.right;
    const innerH = H - margin.top - margin.bottom;

    const svg = wrap
      .append("svg")
      .attr("class", "aei-scatter-svg")
      .attr("viewBox", `0 0 ${W} ${H}`)
      .attr("preserveAspectRatio", "xMidYMid meet");

    const plotG = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    // Clip path for plot area
    const clipId = `aei-scatter-clip-${Math.random().toString(36).slice(2, 8)}`;
    svg
      .append("defs")
      .append("clipPath")
      .attr("id", clipId)
      .append("rect")
      .attr("width", innerW)
      .attr("height", innerH);

    const gridXG = plotG.append("g").attr("class", "aei-scatter-grid").attr("transform", `translate(0,${innerH})`);
    const gridYG = plotG.append("g").attr("class", "aei-scatter-grid");

    const refG = plotG.append("g").attr("clip-path", `url(#${clipId})`);
    const quadrantG = plotG.append("g").attr("clip-path", `url(#${clipId})`);
    const trendG = plotG.append("g").attr("clip-path", `url(#${clipId})`);

    // Brush sits BENEATH interactive dots so users can hover/click dots AND drag empty space to brush
    const brushG = plotG.append("g").attr("class", "aei-scatter-brush");
    const dotsG = plotG.append("g").attr("class", "aei-scatter-dots");
    const labelsG = plotG.append("g").attr("class", "aei-scatter-labels");

    const xAxisG = plotG.append("g").attr("class", "aei-scatter-axis").attr("transform", `translate(0,${innerH})`);
    const yAxisG = plotG.append("g").attr("class", "aei-scatter-axis");

    const xTitle = svg
      .append("text")
      .attr("x", margin.left + innerW / 2)
      .attr("y", H - 8)
      .attr("text-anchor", "middle")
      .attr("font-size", "11px")
      .attr("font-weight", "600")
      .attr("fill", "#3d3a35");

    const yTitle = svg
      .append("text")
      .attr("transform", `translate(15, ${margin.top + innerH / 2}) rotate(-90)`)
      .attr("text-anchor", "middle")
      .attr("font-size", "11px")
      .attr("font-weight", "600")
      .attr("fill", "#3d3a35");

    // Brushed Cluster Summary Pill (directly below SVG)
    const brushSummary = wrap.append("div").attr("class", "aei-scatter-brush-summary");
    const brushSummaryText = brushSummary.append("span");
    brushSummary
      .append("button")
      .attr("type", "button")
      .attr("class", "aei-scatter-brush-clear")
      .text("Clear")
      .on("click", () => {
        store.clearBrush();
      });

    // Legend row
    const legendRow = wrap.append("div").attr("class", "aei-scatter-legend");
    const regionsContainer = legendRow.append("div").attr("class", "aei-scatter-regions");
    const sampleKey = legendRow.append("div").attr("class", "aei-scatter-sample-key");
    legendRow
      .append("div")
      .attr("class", "aei-scatter-hint")
      .text("Drag plot to brush · Click to select · Shift+click to compare");

    let currentXScale = null;
    let currentYScale = null;
    let currentPoints = [];
    let isProgrammaticBrush = false;

    const brush = d3
      .brush()
      .extent([
        [0, 0],
        [innerW, innerH]
      ])
      .on("end", (event) => {
        if (isProgrammaticBrush) return;
        const sel = event.selection;
        if (!sel) {
          if (store.state.brushSource === "scatter" && store.state.brushedIds.size > 0) {
            store.clearBrush();
          }
          return;
        }
        const [[x0, y0], [x1, y1]] = sel;
        if (Math.abs(x1 - x0) < 3 && Math.abs(y1 - y0) < 3) {
          isProgrammaticBrush = true;
          brushG.call(brush.move, null);
          isProgrammaticBrush = false;
          if (store.state.brushedIds.size > 0) store.clearBrush();
          return;
        }
        if (!currentXScale || !currentYScale) return;
        const brushed = new Set();
        for (const p of currentPoints) {
          const px = currentXScale(p.x);
          const py = currentYScale(p.y);
          if (px >= x0 && px <= x1 && py >= y0 && py <= y1) {
            brushed.add(p.id);
          }
        }
        store.set({ brushedIds: brushed, brushSource: "scatter" });
      });

    brushG.call(brush);

    function renderRegionsLegend(state) {
      const colors =
        state.scope === "us" ? window.AEI_CONFIG.US_REGION_COLORS : window.AEI_CONFIG.WORLD_REGION_COLORS;
      const entries = Object.entries(colors);

      regionsContainer
        .selectAll("button.aei-scatter-region-pill")
        .data(entries, ([name]) => name)
        .join("button")
        .attr("type", "button")
        .attr("class", ([name]) => {
          const isSel = state.regionFilter === name;
          const isDim = state.regionFilter && state.regionFilter !== name;
          return `aei-scatter-region-pill${isSel ? " is-selected" : ""}${isDim ? " is-dimmed" : ""}`;
        })
        .html(([name, color]) => `<span class="aei-scatter-swatch" style="background:${color}"></span><span>${name}</span>`)
        .on("click", (_, [name]) => {
          store.set({ regionFilter: store.state.regionFilter === name ? null : name });
        });
    }

    function renderSampleKey(state) {
      const on = state.showSample !== false;
      const thinCount = currentPoints.filter((p) => p.thin).length;
      sampleKey.html(`
        <span class="aei-sample-key-item">
          <svg width="30" height="16" aria-hidden="true"><circle cx="5" cy="10" r="3.5" fill="#847e75"/><circle cx="20" cy="8" r="7.5" fill="#847e75"/></svg>
          <span>Dot area = share of sampled conversations</span>
        </span>
        ${on ? `<span class="aei-sample-key-item">
          <svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="#847e75" fill-opacity="0.16" stroke="#847e75" stroke-width="1.3" stroke-dasharray="2.2,1.6"/></svg>
          <span>Hollow = thin sample (&lt; 0.1%, ${thinCount} shown)</span>
        </span>` : ""}
      `);
    }

    function updateBrushSummary(state) {
      if (!state.brushedIds || state.brushedIds.size === 0 || !currentPoints.length) {
        brushSummary.classed("is-visible", false);
        return;
      }
      const brushedPts = currentPoints.filter((p) => state.brushedIds.has(p.id));
      if (!brushedPts.length) {
        brushSummary.classed("is-visible", false);
        return;
      }
      const xKey = state.scatterX || "aui";
      const yKey = state.scatterY || "auto";
      const period = state.period || "m2026_05";
      const meanX = d3.mean(brushedPts, (p) => p.x);
      const meanY = d3.mean(brushedPts, (p) => p.y);
      const overallMeanY = d3.mean(currentPoints, (p) => p.y);
      const xMeta = getMeta(xKey);
      const yMeta = getMeta(yKey);
      const count = brushedPts.length;
      const noun = count === 1 ? "region" : "regions";

      brushSummaryText.html(
        `<strong>Brushed: ${count} ${noun}</strong> · Mean ${xMeta.shortLabel}: <strong>${formatVal(meanX, xKey, period)}</strong> · Mean ${yMeta.shortLabel}: <strong>${formatVal(meanY, yKey, period)}</strong> <span style="opacity:0.82">(vs. Overall Mean ${yMeta.shortLabel}: ${formatVal(overallMeanY, yKey, period)})</span>`
      );
      brushSummary.classed("is-visible", true);
    }

    function updateVisualStates(state) {
      const showSample = state.showSample !== false;
      dotsG
        .selectAll("circle.aei-scatter-dot")
        .attr("fill-opacity", (d) => (showSample && d.thin ? 0.16 : 1))
        .attr("stroke-dasharray", (d) =>
          showSample && d.thin && d.id !== state.selectedId && d.id !== state.compareId ? "2.2,1.6" : null
        )
        .attr("opacity", (d) => {
          if (d.id === state.selectedId || d.id === state.compareId || d.id === state.hoveredId) return 1;
          return store.isActive(d.id) ? 0.86 : 0.15;
        })
        .attr("stroke", (d) => {
          if (d.id === state.selectedId) return "#1f1d1a";
          if (d.id === state.compareId) return "#c85a32";
          if (d.id === state.hoveredId) return "#1f1d1a";
          return showSample && d.thin ? d.color : "#ffffff";
        })
        .attr("stroke-width", (d) => {
          if (d.id === state.selectedId || d.id === state.compareId || d.id === state.hoveredId) return 2.2;
          return showSample && d.thin ? 1.3 : 1;
        });

      renderRegionsLegend(state);
      renderSampleKey(state);
      updateBrushSummary(state);
    }

    function renderSmartLabels(points, xScale, yScale, state) {
      const landmarks = state.scope === "us" ? LANDMARKS_US : LANDMARKS_WORLD;
      const candidates = [];
      const seen = new Set();

      const addCandidate = (p, priority) => {
        if (!p || seen.has(p.id)) return;
        seen.add(p.id);
        candidates.push({ p, priority });
      };

      const byId = new Map(points.map((p) => [p.id, p]));
      addCandidate(byId.get(state.hoveredId), 100);
      addCandidate(byId.get(state.selectedId), 95);
      addCandidate(byId.get(state.compareId), 90);

      if (points.length) {
        const sortedX = [...points].sort((a, b) => a.x - b.x);
        const sortedY = [...points].sort((a, b) => a.y - b.y);
        addCandidate(sortedX[0], 70);
        addCandidate(sortedX[sortedX.length - 1], 75);
        addCandidate(sortedY[0], 70);
        addCandidate(sortedY[sortedY.length - 1], 75);
      }

      for (const p of points) {
        if (landmarks.has(p.id)) addCandidate(p, 50);
      }

      candidates.sort((a, b) => b.priority - a.priority);

      const placedBoxes = [];
      const chosen = [];

      for (const { p, priority } of candidates) {
        if (chosen.length >= 12 && priority < 90) continue;
        if (!store.isActive(p.id) && priority < 90) continue;

        const cx = xScale(p.x);
        const cy = yScale(p.y);
        const label = p.item.abbr || p.item.id.replace(/^US-/, "");
        const w = label.length * 6.2 + 6;
        const h = 12;

        // Try 4 placements around dot: top-right, top-left, bottom-right, bottom-left
        const offsets = [
          [p.r + 3, -4],
          [-p.r - w - 3, -4],
          [p.r + 3, h - 1],
          [-p.r - w - 3, h - 1]
        ];

        for (const [ox, oy] of offsets) {
          const bx0 = cx + ox;
          const by0 = cy + oy - h + 2;
          const bx1 = bx0 + w;
          const by1 = by0 + h;

          if (bx0 < 2 || bx1 > innerW - 2 || by0 < 2 || by1 > innerH - 2) continue;

          const overlaps = placedBoxes.some(
            (b) => !(bx1 + 2 < b.x0 || bx0 - 2 > b.x1 || by1 + 2 < b.y0 || by0 - 2 > b.y1)
          );
          if (!overlaps) {
            placedBoxes.push({ x0: bx0, y0: by0, x1: bx1, y1: by1 });
            chosen.push({
              id: p.id,
              label,
              x: bx0,
              y: cy + oy,
              isFocus: priority >= 90
            });
            break;
          }
        }
      }

      labelsG
        .selectAll("text.aei-scatter-label")
        .data(chosen, (d) => d.id)
        .join("text")
        .attr("class", "aei-scatter-label")
        .attr("x", (d) => d.x)
        .attr("y", (d) => d.y)
        .attr("font-weight", (d) => (d.isFocus ? "700" : "600"))
        .text((d) => d.label);
    }

    function render(changedSet) {
      const state = store.state;
      const items = store.getItems(state.scope);
      if (!items.length) return;

      const xKey = state.scatterX || "aui";
      const yKey = state.scatterY || "auto";
      const period = state.period || "m2026_05";

      xSelect.property("value", xKey);
      ySelect.property("value", yKey);

      presetButtons.classed("is-active", (d) => d.x === xKey && d.y === yKey);

      // Clear visual brush if scope/axes/period changed or brush was cleared externally
      if (
        changedSet &&
        (changedSet.has("scope") ||
          changedSet.has("scatterX") ||
          changedSet.has("scatterY") ||
          changedSet.has("period") ||
          (changedSet.has("brushedIds") && state.brushSource !== "scatter" && state.brushedIds.size === 0))
      ) {
        isProgrammaticBrush = true;
        brushG.call(brush.move, null);
        isProgrammaticBrush = false;
      }

      const xMeta = getMeta(xKey);
      const yMeta = getMeta(yKey);
      const isDelta = period === "delta";
      const useLogX = xKey === "aui" && !isDelta;
      const useLogCorr = (xKey === "aui" || xKey === "usage_pct") && !isDelta;

      const points = [];
      for (const item of items) {
        const xv = window.AEI_CONFIG.getMetricValue(item, xKey, period);
        const yv = window.AEI_CONFIG.getMetricValue(item, yKey, period);
        if (xv == null || yv == null || isNaN(xv) || isNaN(yv)) continue;
        if (useLogX && xv <= 0) continue;

        const sample = window.AEI_CONFIG.getSampleInfo(item, period);
        const sizeShare =
          (isDelta ? sample.share : null) ??
          window.AEI_CONFIG.getSampleInfo(item, isDelta ? "m2026_05" : period).share ??
          0.01;
        points.push({
          id: item.id,
          item,
          x: xv,
          y: yv,
          sample,
          sampleShare: Math.max(0.005, sizeShare),
          thin: sample.tier === "thin",
          color: window.AEI_CONFIG.getRegionColor(item.region, state.scope)
        });
      }

      const maxShare = d3.max(points, (p) => p.sampleShare) || 1;
      const rScale = d3.scaleSqrt().domain([0, maxShare]).range([3.2, 15]).clamp(true);
      for (const p of points) p.r = rScale(p.sampleShare);
      currentPoints = points;

      // Scales
      const xExtent = d3.extent(points, (p) => p.x);
      const yExtent = d3.extent(points, (p) => p.y);

      let xScale;
      if (useLogX) {
        const lo = Math.max(0.05, (xExtent[0] || 0.07) * 0.85);
        const hi = Math.max(lo * 1.5, (xExtent[1] || 6) * 1.15);
        xScale = d3.scaleLog().domain([lo, hi]).range([0, innerW]).nice();
      } else {
        const spanX = (xExtent[1] - xExtent[0]) || 1;
        xScale = d3
          .scaleLinear()
          .domain([xExtent[0] - spanX * 0.07, xExtent[1] + spanX * 0.07])
          .range([0, innerW])
          .nice();
      }

      const spanY = (yExtent[1] - yExtent[0]) || 1;
      const yScale = d3
        .scaleLinear()
        .domain([yExtent[0] - spanY * 0.09, yExtent[1] + spanY * 0.09])
        .range([innerH, 0])
        .nice();

      currentXScale = xScale;
      currentYScale = yScale;

      // Axes & gridlines
      const xAxis = d3.axisBottom(xScale);
      if (useLogX) {
        const candidateTicks = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10].filter(
          (t) => t >= xScale.domain()[0] && t <= xScale.domain()[1]
        );
        xAxis.tickValues(candidateTicks).tickFormat((d) => `${d}×`);
      } else {
        xAxis.ticks(6).tickFormat((d) => (isDelta && d > 0 ? `+${d}` : `${d}`));
      }

      const yAxis = d3
        .axisLeft(yScale)
        .ticks(6)
        .tickFormat((d) => (isDelta && d > 0 ? `+${d}` : `${d}`));

      xAxisG.transition().duration(300).call(xAxis);
      yAxisG.transition().duration(300).call(yAxis);

      gridXG
        .transition()
        .duration(300)
        .call(
          (useLogX
            ? d3.axisBottom(xScale).tickValues(xAxis.tickValues())
            : d3.axisBottom(xScale).ticks(6)
          )
            .tickSize(-innerH)
            .tickFormat("")
        );

      gridYG
        .transition()
        .duration(300)
        .call(d3.axisLeft(yScale).ticks(6).tickSize(-innerW).tickFormat(""));

      const periodSuffix = isDelta ? " (Apr → May Δ)" : "";
      xTitle.text(`${xMeta.label}${periodSuffix}`);
      yTitle.text(`${yMeta.label}${periodSuffix}`);

      // Reference lines
      const refs = [];
      if (!isDelta && xKey === "aui" && xScale.domain()[0] <= 1 && xScale.domain()[1] >= 1) {
        refs.push({
          id: "ref-aui-1",
          x1: xScale(1),
          x2: xScale(1),
          y1: 0,
          y2: innerH,
          label: "1.0× avg",
          lx: xScale(1) + 4,
          ly: 12
        });
      }
      if (!isDelta && yKey === "auto" && yScale.domain()[0] <= 50 && yScale.domain()[1] >= 50) {
        refs.push({
          id: "ref-auto-50",
          x1: 0,
          x2: innerW,
          y1: yScale(50),
          y2: yScale(50),
          label: "50% automation",
          lx: innerW - 78,
          ly: yScale(50) - 5
        });
      }
      if (isDelta && yScale.domain()[0] < 0 && yScale.domain()[1] > 0) {
        refs.push({
          id: "ref-delta-y0",
          x1: 0,
          x2: innerW,
          y1: yScale(0),
          y2: yScale(0),
          label: "0 change",
          lx: innerW - 48,
          ly: yScale(0) - 5
        });
      }

      const refSel = refG.selectAll("g.aei-ref").data(refs, (d) => d.id);
      const refEnter = refSel.enter().append("g").attr("class", "aei-ref");
      refEnter
        .append("line")
        .attr("stroke", "#b5afa5")
        .attr("stroke-width", 1)
        .attr("stroke-dasharray", "3,3");
      refEnter
        .append("text")
        .attr("font-size", "9.5px")
        .attr("fill", "#8a8379")
        .attr("font-weight", "500");

      const refMerged = refEnter.merge(refSel);
      refMerged
        .select("line")
        .transition()
        .duration(300)
        .attr("x1", (d) => d.x1)
        .attr("x2", (d) => d.x2)
        .attr("y1", (d) => d.y1)
        .attr("y2", (d) => d.y2);
      refMerged
        .select("text")
        .transition()
        .duration(300)
        .attr("x", (d) => d.lx)
        .attr("y", (d) => d.ly)
        .text((d) => d.label);
      refSel.exit().remove();

      // Editorial Quadrant Labels
      const quadrants = [];
      if (!isDelta && xKey === "aui" && yKey === "auto") {
        quadrants.push(
          { id: "q-tl", x: 8, y: 14, anchor: "start", text: "Lower Adoption · More Automated" },
          { id: "q-br", x: innerW - 8, y: innerH - 8, anchor: "end", text: "Higher Adoption · More Augmented" }
        );
      } else if (!isDelta && xKey === "aui" && yKey === "speedup") {
        quadrants.push(
          { id: "q-tl", x: 8, y: 14, anchor: "start", text: "Lower Adoption · Highest Time Leverage" },
          { id: "q-br", x: innerW - 8, y: innerH - 8, anchor: "end", text: "Higher Adoption · Everyday Workflows" }
        );
      }
      quadrantG
        .selectAll("text.aei-scatter-quadrant-label")
        .data(quadrants, (d) => d.id)
        .join("text")
        .attr("class", "aei-scatter-quadrant-label")
        .attr("x", (d) => d.x)
        .attr("y", (d) => d.y)
        .attr("text-anchor", (d) => d.anchor)
        .text((d) => d.text);

      // OLS regression trend line & correlation badge
      const stats = computePearsonAndOLS(points, useLogCorr);
      if (stats) {
        const rStr = stats.r < 0 ? `−${Math.abs(stats.r).toFixed(2)}` : stats.r.toFixed(2);
        corrBadge.text(`r = ${rStr} · R² = ${stats.r2.toFixed(2)}`);

        const x0 = stats.minX;
        const x1 = stats.maxX;
        const y0 = stats.slope * (useLogCorr ? Math.log10(x0) : x0) + stats.intercept;
        const y1 = stats.slope * (useLogCorr ? Math.log10(x1) : x1) + stats.intercept;

        trendG
          .selectAll("line.aei-trend")
          .data([{ x1: xScale(x0), y1: yScale(y0), x2: xScale(x1), y2: yScale(y1) }])
          .join("line")
          .attr("class", "aei-trend")
          .attr("stroke", "#3d3a35")
          .attr("stroke-width", 1.6)
          .attr("stroke-dasharray", "5,4")
          .attr("opacity", 0.65)
          .transition()
          .duration(300)
          .attr("x1", (d) => d.x1)
          .attr("y1", (d) => d.y1)
          .attr("x2", (d) => d.x2)
          .attr("y2", (d) => d.y2);
      } else {
        corrBadge.text("r = — · R² = —");
        trendG.selectAll("line.aei-trend").remove();
      }

      // Same fit without thin-sample places: does the pattern survive?
      const robustPts = points.filter((p) => !p.thin);
      const robustStats = robustPts.length < points.length ? computePearsonAndOLS(robustPts, useLogCorr) : null;
      if (robustStats && state.showSample !== false) {
        const rr = robustStats.r < 0 ? `−${Math.abs(robustStats.r).toFixed(2)}` : robustStats.r.toFixed(2);
        corrRobustBadge.style("display", null).text(`Without thin samples: r = ${rr} (n = ${robustStats.n})`);
      } else {
        corrRobustBadge.style("display", "none");
      }

      // Circles
      const dots = dotsG
        .selectAll("circle.aei-scatter-dot")
        .data(points, (d) => d.id);

      dots
        .join(
          (enter) =>
            enter
              .append("circle")
              .attr("class", "aei-scatter-dot")
              .attr("cx", (d) => xScale(d.x))
              .attr("cy", (d) => yScale(d.y))
              .attr("r", 0)
              .attr("fill", (d) => d.color)
              .call((e) => e.transition().duration(320).attr("r", (d) => d.r)),
          (update) =>
            update.call((u) =>
              u
                .transition()
                .duration(320)
                .attr("cx", (d) => xScale(d.x))
                .attr("cy", (d) => yScale(d.y))
                .attr("r", (d) => d.r)
                .attr("fill", (d) => d.color)
            ),
          (exit) => exit.transition().duration(180).attr("r", 0).remove()
        )
        .on("mouseenter", (event, d) => {
          store.set({ hoveredId: d.id });
          const html = `
            <div style="font-weight:700;margin-bottom:3px">${d.item.name}</div>
            <div style="font-size:11px;color:#847e75;margin-bottom:5px">${d.item.region}</div>
            <div style="font-size:11.5px;display:grid;grid-template-columns:auto auto;gap:2px 10px">
              <span>${xMeta.shortLabel}:</span><strong>${formatVal(d.x, xKey, period)}</strong>
              <span>${yMeta.shortLabel}:</span><strong>${formatVal(d.y, yKey, period)}</strong>
              <span>Sample:</span><strong>${d.sample.share == null ? "no April data" : window.AEI_CONFIG.formatSampleShare(d.sample.share)} · ${d.sample.tierMeta ? d.sample.tierMeta.short : "—"}</strong>
            </div>
          `;
          window.AEI_TOOLTIP.show(html, event);
        })
        .on("mousemove", (event) => {
          window.AEI_TOOLTIP.move(event);
        })
        .on("mouseleave", () => {
          if (store.state.hoveredId) store.set({ hoveredId: null });
          window.AEI_TOOLTIP.hide();
        })
        .on("click", (event, d) => {
          event.stopPropagation();
          if (event.shiftKey) {
            store.set({ compareId: d.id });
          } else {
            store.set({ selectedId: d.id });
          }
        });

      updateVisualStates(state);
      renderSmartLabels(points, xScale, yScale, state);
    }

    const unsubscribe = store.subscribe((state, changedSet) => {
      if (!document.body.contains(containerEl)) {
        unsubscribe();
        return;
      }
      const onlyVisual =
        changedSet &&
        !changedSet.has("init") &&
        !changedSet.has("scope") &&
        !changedSet.has("period") &&
        !changedSet.has("scatterX") &&
        !changedSet.has("scatterY") &&
        !changedSet.has("showSample");

      if (onlyVisual) {
        if (changedSet.has("brushedIds") && state.brushSource !== "scatter" && state.brushedIds.size === 0) {
          isProgrammaticBrush = true;
          brushG.call(brush.move, null);
          isProgrammaticBrush = false;
        }
        updateVisualStates(state);
        if (currentXScale && currentYScale) {
          renderSmartLabels(currentPoints, currentXScale, currentYScale, state);
        }
      } else {
        render(changedSet);
      }
    });

    render(new Set(["init"]));
  }

  window.AEI_VIEWS = window.AEI_VIEWS || {};
  window.AEI_VIEWS.scatter = { mount };
})();
