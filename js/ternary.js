// "The Use-Case Triangle" Interactive Ternary Plot (Work × Personal × Coursework)
// with April → May Motion Vectors
// Attached to window.AEI_VIEWS.ternary = { mount }

(function () {
  function injectStyles() {
    if (document.getElementById("aei-ternary-styles")) return;
    const style = document.createElement("style");
    style.id = "aei-ternary-styles";
    style.textContent = `
      .aei-ternary-wrap {
        display: flex;
        flex-direction: column;
        gap: 8px;
        width: 100%;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .aei-ternary-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px 8px;
      }
      .aei-ternary-toggles {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .aei-ternary-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        border: 1px solid #d6d0c4;
        background: #faf8f5;
        color: #4a4640;
        font-size: 11px;
        font-weight: 500;
        padding: 4px 10px;
        border-radius: 999px;
        cursor: pointer;
        transition: all 0.15s ease;
        line-height: 1.2;
      }
      .aei-ternary-btn:hover {
        border-color: #9e9689;
        background: #f2eee7;
      }
      .aei-ternary-btn.is-active {
        background: #1f1d1a;
        color: #faf8f5;
        border-color: #1f1d1a;
      }
      .aei-ternary-svg {
        width: 100%;
        height: auto;
        display: block;
        overflow: visible;
        user-select: none;
      }
      .aei-ternary-dot {
        cursor: pointer;
        transition: opacity 0.18s ease, stroke-width 0.12s ease;
      }
      .aei-ternary-arrow {
        fill: none;
        pointer-events: none;
        transition: opacity 0.18s ease;
      }
      .aei-ternary-label {
        font-size: 9.5px;
        font-weight: 600;
        fill: #2d2a26;
        pointer-events: none;
        paint-order: stroke;
        stroke: rgba(255, 255, 255, 0.92);
        stroke-width: 3px;
        stroke-linejoin: round;
      }
      .aei-ternary-legend {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px 12px;
        font-size: 10.5px;
        color: #64605a;
        padding-top: 2px;
      }
      .aei-ternary-legend-group {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
      }
      .aei-ternary-legend-item {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .aei-ternary-drift-banner {
        display: none;
        padding: 5px 10px;
        border-radius: 8px;
        background: #f4efe6;
        border: 1px solid #e2ddd4;
        color: #2d2a26;
        font-size: 11px;
        font-weight: 500;
        line-height: 1.35;
        font-variant-numeric: tabular-nums;
      }
      .aei-ternary-drift-banner.is-visible {
        display: block;
      }
    `;
    document.head.appendChild(style);
  }

  function toBarycentric(bucket, A, B, C) {
    if (!bucket) return null;
    const cw = Number(bucket.coursework);
    const wk = Number(bucket.work);
    const pr = Number(bucket.personal);
    if (isNaN(cw) || isNaN(wk) || isNaN(pr)) return null;
    const sum = cw + wk + pr;
    if (sum <= 0) return null;
    const wA = cw / sum;
    const wB = wk / sum;
    const wC = pr / sum;
    return {
      x: wA * A.x + wB * B.x + wC * C.x,
      y: wA * A.y + wB * B.y + wC * C.y,
      cw,
      wk,
      pr
    };
  }

  function mount(store, containerEl) {
    if (!containerEl) return;
    injectStyles();
    containerEl.innerHTML = "";

    let showDrift = store.state.period === "delta";
    let labelOutliers = true;

    const wrap = d3.select(containerEl).append("div").attr("class", "aei-ternary-wrap");

    // Toolbar
    const toolbar = wrap.append("div").attr("class", "aei-ternary-toolbar");
    const toggles = toolbar.append("div").attr("class", "aei-ternary-toggles");

    const driftBtn = toggles
      .append("button")
      .attr("type", "button")
      .attr("class", "aei-ternary-btn")
      .text("Show Apr → May Drift Arrows")
      .on("click", () => {
        showDrift = !showDrift;
        render(new Set(["local-drift"]));
      });

    const labelsBtn = toggles
      .append("button")
      .attr("type", "button")
      .attr("class", "aei-ternary-btn")
      .text("Label Outliers")
      .on("click", () => {
        labelOutliers = !labelOutliers;
        render(new Set(["local-labels"]));
      });

    // Live Apr -> May Drift Summary Badge right beneath toolbar
    const driftBanner = wrap.append("div").attr("class", "aei-ternary-drift-banner");

    // SVG setup
    const W = 540;
    const H = 410;
    const side = 336;
    const triH = (side * Math.sqrt(3)) / 2;
    const A = { x: W / 2, y: 48 }; // Top: Coursework %
    const B = { x: W / 2 - side / 2, y: 48 + triH }; // Bottom-Left: Work %
    const C = { x: W / 2 + side / 2, y: 48 + triH }; // Bottom-Right: Personal %

    const svg = wrap
      .append("svg")
      .attr("class", "aei-ternary-svg")
      .attr("viewBox", `0 0 ${W} ${H}`)
      .attr("preserveAspectRatio", "xMidYMid meet");

    const uid = Math.random().toString(36).slice(2, 8);
    const defs = svg.append("defs");

    function addArrowMarker(id, color) {
      defs
        .append("marker")
        .attr("id", id)
        .attr("viewBox", "0 0 10 10")
        .attr("refX", 7.5)
        .attr("refY", 5)
        .attr("markerWidth", 5.5)
        .attr("markerHeight", 5.5)
        .attr("orient", "auto-start-reverse")
        .append("path")
        .attr("d", "M 0 1.5 L 9 5 L 0 8.5 z")
        .attr("fill", color);
    }

    const markerDropId = `aei-tern-drop-${uid}`;
    const markerRiseId = `aei-tern-rise-${uid}`;
    addArrowMarker(markerDropId, "#C85A32");
    addArrowMarker(markerRiseId, "#2B6CB0");

    // Triangle background
    const gridG = svg.append("g").attr("class", "aei-ternary-grid");
    gridG
      .append("polygon")
      .attr("points", `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`)
      .attr("fill", "#fdfcfa")
      .attr("stroke", "#cfc9be")
      .attr("stroke-width", 1.5);

    // Gridlines at 20%, 40%, 60%, 80%
    const steps = [0.2, 0.4, 0.6, 0.8];
    const baryPt = (wA, wB, wC) => ({
      x: wA * A.x + wB * B.x + wC * C.x,
      y: wA * A.y + wB * B.y + wC * C.y
    });

    // Subtle Editorial Corner Zones (pastel tint triangles near each pole)
    const cornerZones = [
      { pts: [A, baryPt(0.62, 0.38, 0), baryPt(0.62, 0, 0.38)], color: "#7B3F8C" },
      { pts: [B, baryPt(0.38, 0.62, 0), baryPt(0, 0.62, 0.38)], color: "#2B6CB0" },
      { pts: [C, baryPt(0.38, 0, 0.62), baryPt(0, 0.38, 0.62)], color: "#C85A32" }
    ];
    for (const cz of cornerZones) {
      gridG
        .append("polygon")
        .attr("points", cz.pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "))
        .attr("fill", cz.color)
        .attr("fill-opacity", 0.045)
        .attr("pointer-events", "none");
    }

    for (const t of steps) {
      // Constant Coursework (wA = t)
      const p1 = baryPt(t, 1 - t, 0);
      const p2 = baryPt(t, 0, 1 - t);
      gridG
        .append("line")
        .attr("x1", p1.x)
        .attr("y1", p1.y)
        .attr("x2", p2.x)
        .attr("y2", p2.y)
        .attr("stroke", "#ebe6dc")
        .attr("stroke-width", 1);

      // Tick label along A-B edge (left) for Coursework %
      gridG
        .append("text")
        .attr("x", p1.x - 7)
        .attr("y", p1.y + 3)
        .attr("text-anchor", "end")
        .attr("font-size", "9px")
        .attr("fill", "#8c857b")
        .text(`${Math.round(t * 100)}%`);

      // Constant Work (wB = t)
      const q1 = baryPt(1 - t, t, 0);
      const q2 = baryPt(0, t, 1 - t);
      gridG
        .append("line")
        .attr("x1", q1.x)
        .attr("y1", q1.y)
        .attr("x2", q2.x)
        .attr("y2", q2.y)
        .attr("stroke", "#ebe6dc")
        .attr("stroke-width", 1);

      // Tick label along B-C edge (bottom) for Work %
      gridG
        .append("text")
        .attr("x", q2.x)
        .attr("y", q2.y + 13)
        .attr("text-anchor", "middle")
        .attr("font-size", "9px")
        .attr("fill", "#8c857b")
        .text(`${Math.round(t * 100)}%`);

      // Constant Personal (wC = t)
      const r1 = baryPt(1 - t, 0, t);
      const r2 = baryPt(0, 1 - t, t);
      gridG
        .append("line")
        .attr("x1", r1.x)
        .attr("y1", r1.y)
        .attr("x2", r2.x)
        .attr("y2", r2.y)
        .attr("stroke", "#ebe6dc")
        .attr("stroke-width", 1);

      // Tick label along A-C edge (right) for Personal %
      gridG
        .append("text")
        .attr("x", r1.x + 7)
        .attr("y", r1.y + 3)
        .attr("text-anchor", "start")
        .attr("font-size", "9px")
        .attr("fill", "#8c857b")
        .text(`${Math.round(t * 100)}%`);
    }

    // Vertex titles
    const vertexG = svg.append("g").attr("class", "aei-ternary-vertices");
    vertexG
      .append("text")
      .attr("x", A.x)
      .attr("y", A.y - 14)
      .attr("text-anchor", "middle")
      .attr("font-size", "12px")
      .attr("font-weight", "700")
      .attr("fill", "#7B3F8C")
      .text("Coursework %");

    vertexG
      .append("text")
      .attr("x", B.x - 10)
      .attr("y", B.y + 28)
      .attr("text-anchor", "middle")
      .attr("font-size", "12px")
      .attr("font-weight", "700")
      .attr("fill", "#2B6CB0")
      .text("Work %");

    vertexG
      .append("text")
      .attr("x", C.x + 10)
      .attr("y", C.y + 28)
      .attr("text-anchor", "middle")
      .attr("font-size", "12px")
      .attr("font-weight", "700")
      .attr("fill", "#C85A32")
      .text("Personal %");

    const arrowsG = svg.append("g").attr("class", "aei-ternary-arrows");
    const baselineG = svg.append("g").attr("class", "aei-ternary-baseline");
    const dotsG = svg.append("g").attr("class", "aei-ternary-dots");
    const labelsG = svg.append("g").attr("class", "aei-ternary-labels");

    // Legend
    const legend = wrap.append("div").attr("class", "aei-ternary-legend");
    const arrowLegend = legend.append("div").attr("class", "aei-ternary-legend-group");
    arrowLegend
      .append("span")
      .attr("class", "aei-ternary-legend-item")
      .html(
        `<svg width="18" height="10" style="overflow:visible"><line x1="0" y1="5" x2="15" y2="5" stroke="#C85A32" stroke-width="1.6"/><polygon points="12,2 17,5 12,8" fill="#C85A32"/></svg><span>Apr → May: Coursework drop</span>`
      );
    arrowLegend
      .append("span")
      .attr("class", "aei-ternary-legend-item")
      .html(
        `<svg width="18" height="10" style="overflow:visible"><line x1="0" y1="5" x2="15" y2="5" stroke="#2B6CB0" stroke-width="1.6"/><polygon points="12,2 17,5 12,8" fill="#2B6CB0"/></svg><span>Coursework rise</span>`
      );

    const sizeLegend = legend.append("div").attr("class", "aei-ternary-legend-group");

    let currentNodes = [];

    function updateVisualStates(state) {
      const showSample = state.showSample !== false;
      dotsG
        .selectAll("circle.aei-ternary-dot")
        .attr("fill-opacity", (d) => (showSample && d.thin ? 0.16 : 1))
        .attr("stroke-dasharray", (d) =>
          showSample && d.thin && d.id !== state.selectedId && d.id !== state.compareId ? "2.2,1.6" : null
        )
        .attr("opacity", (d) => {
          if (d.id === state.selectedId || d.id === state.compareId || d.id === state.hoveredId) return 1;
          return store.isActive(d.id) ? 0.88 : 0.15;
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

      sizeLegend.html(
        `<span class="aei-ternary-legend-item"><svg width="26" height="16" aria-hidden="true"><circle cx="5" cy="10" r="3" fill="#847e75" opacity="0.7"/><circle cx="18" cy="8" r="7" fill="#847e75" opacity="0.7"/></svg><span>Size = share of sampled conversations</span></span>` +
          (showSample
            ? `<span class="aei-ternary-legend-item"><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="#847e75" fill-opacity="0.16" stroke="#847e75" stroke-width="1.3" stroke-dasharray="2.2,1.6"/></svg><span>Hollow = thin sample</span></span>`
            : "")
      );

      arrowsG.selectAll("path.aei-ternary-arrow").attr("opacity", (d) => {
        if (d.id === state.selectedId || d.id === state.compareId || d.id === state.hoveredId) return 0.95;
        return store.isActive(d.id) ? 0.65 : 0.12;
      });
    }

    function renderLabels(nodes, state) {
      if (!labelOutliers) {
        labelsG.selectAll("text.aei-ternary-label").remove();
        return;
      }

      const candidates = [];
      const seen = new Set();
      const addCand = (n, priority) => {
        if (!n || seen.has(n.id)) return;
        seen.add(n.id);
        candidates.push({ n, priority });
      };

      const byId = new Map(nodes.map((n) => [n.id, n]));
      addCand(byId.get(state.hoveredId), 100);
      addCand(byId.get(state.selectedId), 95);
      addCand(byId.get(state.compareId), 90);

      if (nodes.length) {
        const byCw = [...nodes].sort((a, b) => b.pt.cw - a.pt.cw);
        const byWk = [...nodes].sort((a, b) => b.pt.wk - a.pt.wk);
        const byPr = [...nodes].sort((a, b) => b.pt.pr - a.pt.pr);
        addCand(byCw[0], 80);
        addCand(byCw[1], 72);
        addCand(byWk[0], 78);
        addCand(byPr[0], 78);

        if (showDrift) {
          const byShift = [...nodes].sort(
            (a, b) => Math.abs(b.cwDelta || 0) - Math.abs(a.cwDelta || 0)
          );
          addCand(byShift[0], 76);
          addCand(byShift[1], 70);
          addCand(byShift[2], 66);
        }
      }

      candidates.sort((a, b) => b.priority - a.priority);
      const placed = [];
      const chosen = [];

      for (const { n, priority } of candidates) {
        if (chosen.length >= 10 && priority < 90) continue;
        if (!store.isActive(n.id) && priority < 90) continue;

        const label = n.item.abbr || n.item.id.replace(/^US-/, "");
        const w = label.length * 6.2 + 6;
        const h = 12;

        const offsets = [
          [n.r + 4, -4],
          [-n.r - w - 4, -4],
          [n.r + 4, h - 1],
          [-n.r - w - 4, h - 1]
        ];

        for (const [ox, oy] of offsets) {
          const x0 = n.pt.x + ox;
          const y0 = n.pt.y + oy - h + 2;
          const x1 = x0 + w;
          const y1 = y0 + h;
          if (x0 < 8 || x1 > W - 8 || y0 < 8 || y1 > H - 8) continue;

          const overlaps = placed.some(
            (b) => !(x1 + 2 < b.x0 || x0 - 2 > b.x1 || y1 + 2 < b.y0 || y0 - 2 > b.y1)
          );
          if (!overlaps) {
            placed.push({ x0, y0, x1, y1 });
            chosen.push({
              id: n.id,
              label,
              x: x0,
              y: n.pt.y + oy,
              isFocus: priority >= 90
            });
            break;
          }
        }
      }

      labelsG
        .selectAll("text.aei-ternary-label")
        .data(chosen, (d) => d.id)
        .join("text")
        .attr("class", "aei-ternary-label")
        .attr("x", (d) => d.x)
        .attr("y", (d) => d.y)
        .attr("font-weight", (d) => (d.isFocus ? "700" : "600"))
        .text((d) => d.label);
    }

    function render(changedSet) {
      const state = store.state;
      const items = store.getItems(state.scope);
      if (!items.length) return;

      if (changedSet && changedSet.has("period") && state.period === "delta") {
        showDrift = true;
      }

      driftBtn.classed("is-active", showDrift);
      labelsBtn.classed("is-active", labelOutliers);

      const dotPeriod = state.period === "delta" ? "m2026_05" : state.period;
      const nodes = [];

      for (const item of items) {
        const bucket = item[dotPeriod] || item.m2026_05;
        const pt = toBarycentric(bucket, A, B, C);
        if (!pt) continue;

        const ptApr = toBarycentric(item.m2026_04, A, B, C);
        const ptMay = toBarycentric(item.m2026_05, A, B, C);
        const aui = Math.max(0.05, Number(bucket.aui) || 0.1);
        const cwDelta =
          item.m2026_05 && item.m2026_04
            ? item.m2026_05.coursework - item.m2026_04.coursework
            : 0;
        const wkDelta =
          item.m2026_05 && item.m2026_04
            ? item.m2026_05.work - item.m2026_04.work
            : 0;

        nodes.push({
          id: item.id,
          item,
          pt,
          ptApr,
          ptMay,
          aui,
          sample: window.AEI_CONFIG.getSampleInfo(item, state.period),
          sizeShare: Math.max(
            0.005,
            window.AEI_CONFIG.getSampleInfo(item, dotPeriod).share || 0.01
          ),
          cwDelta,
          wkDelta,
          color: window.AEI_CONFIG.getRegionColor(item.region, state.scope)
        });
      }

      // Update Live Apr -> May Drift Summary Badge
      if (showDrift) {
        const driftNodes = nodes.filter(
          (n) => n.item.m2026_04 && n.item.m2026_05 &&
            n.item.m2026_04.coursework != null && n.item.m2026_05.coursework != null &&
            n.item.m2026_04.work != null && n.item.m2026_05.work != null
        );
        if (driftNodes.length > 0) {
          const total = driftNodes.length;
          const dropped = driftNodes.filter((n) => n.cwDelta < 0).length;
          const rose = driftNodes.filter((n) => n.cwDelta > 0).length;
          const avgCw = d3.mean(driftNodes, (n) => n.cwDelta);
          const avgWk = d3.mean(driftNodes, (n) => n.wkDelta);
          const noun = state.scope === "us" ? "states" : "countries";
          const fmtPp = (v) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)} pp`;
          const cwPhrase = dropped >= rose
            ? `${dropped} of ${total} ${noun} dropped in Coursework (avg ${fmtPp(avgCw)})`
            : `${rose} of ${total} ${noun} rose in Coursework (avg ${fmtPp(avgCw)})`;
          const wkPhrase = `Work ${avgWk >= 0 ? "rose" : "fell"} ${fmtPp(avgWk)}`;
          driftBanner.html(`<strong>May vs. Apr:</strong> ${cwPhrase} · ${wkPhrase}`);
          driftBanner.classed("is-visible", true);
        } else {
          driftBanner.classed("is-visible", false);
        }
      } else {
        driftBanner.classed("is-visible", false);
      }

      // Dot area = share of sampled conversations (how much data backs the position)
      const maxShare = d3.max(nodes, (d) => d.sizeShare) || 1;
      const rScale = d3.scaleSqrt().domain([0, maxShare]).range([3, 12]).clamp(true);
      for (const n of nodes) {
        n.r = rScale(n.sizeShare);
        n.thin = n.sample.tier === "thin";
      }
      currentNodes = nodes;

      // Baseline crosshair marker ("Avg")
      const baseline = store.getBaseline(state.scope);
      const baseBucket = baseline ? baseline[dotPeriod] || baseline.m2026_05 : null;
      const basePt = toBarycentric(baseBucket, A, B, C);

      if (basePt) {
        const baseData = [basePt];
        const bSel = baselineG.selectAll("g.aei-base-mark").data(baseData);
        const bEnter = bSel.enter().append("g").attr("class", "aei-base-mark").style("pointer-events", "none");
        bEnter.append("line").attr("x1", -7).attr("x2", 7).attr("y1", 0).attr("y2", 0).attr("stroke", "#1f1d1a").attr("stroke-width", 1.5);
        bEnter.append("line").attr("x1", 0).attr("x2", 0).attr("y1", -7).attr("y2", 7).attr("stroke", "#1f1d1a").attr("stroke-width", 1.5);
        bEnter.append("circle").attr("r", 3.5).attr("fill", "none").attr("stroke", "#1f1d1a").attr("stroke-width", 1.2);
        bEnter
          .append("text")
          .attr("x", 9)
          .attr("y", -5)
          .attr("font-size", "9.5px")
          .attr("font-weight", "700")
          .attr("fill", "#1f1d1a")
          .text("Avg");

        bEnter
          .merge(bSel)
          .transition()
          .duration(300)
          .attr("transform", (d) => `translate(${d.x},${d.y})`);
        bSel.exit().remove();
      } else {
        baselineG.selectAll("g.aei-base-mark").remove();
      }

      // Drift arrows (Apr -> May)
      const arrowData = showDrift
        ? nodes.filter((d) => {
            if (!d.ptApr || !d.ptMay) return false;
            const dist = Math.hypot(d.ptMay.x - d.ptApr.x, d.ptMay.y - d.ptApr.y);
            return dist >= 2;
          })
        : [];

      arrowsG
        .selectAll("path.aei-ternary-arrow")
        .data(arrowData, (d) => d.id)
        .join("path")
        .attr("class", "aei-ternary-arrow")
        .attr("d", (d) => {
          const x1 = d.ptApr.x;
          const y1 = d.ptApr.y;
          const x2 = d.ptMay.x;
          const y2 = d.ptMay.y;
          // Slight quadratic curve for crisp separation
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const dx = x2 - x1;
          const dy = y2 - y1;
          const cx = mx - dy * 0.12;
          const cy = my + dx * 0.12;
          return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
        })
        .attr("stroke", (d) => (d.cwDelta < 0 ? "#C85A32" : "#2B6CB0"))
        .attr("stroke-width", (d) => (Math.abs(d.cwDelta) >= 4 ? 1.8 : 1.25))
        .attr("marker-end", (d) => `url(#${d.cwDelta < 0 ? markerDropId : markerRiseId})`);

      // Dots
      dotsG
        .selectAll("circle.aei-ternary-dot")
        .data(nodes, (d) => d.id)
        .join(
          (enter) =>
            enter
              .append("circle")
              .attr("class", "aei-ternary-dot")
              .attr("cx", (d) => d.pt.x)
              .attr("cy", (d) => d.pt.y)
              .attr("r", 0)
              .attr("fill", (d) => d.color)
              .call((e) => e.transition().duration(320).attr("r", (d) => d.r)),
          (update) =>
            update.call((u) =>
              u
                .transition()
                .duration(320)
                .attr("cx", (d) => d.pt.x)
                .attr("cy", (d) => d.pt.y)
                .attr("r", (d) => d.r)
                .attr("fill", (d) => d.color)
            ),
          (exit) => exit.transition().duration(180).attr("r", 0).remove()
        )
        .on("mouseenter", (event, d) => {
          store.set({ hoveredId: d.id });
          const fmtShift = (k) => {
            const v = d.item.delta?.[k];
            if (v == null || isNaN(v)) return "";
            return ` <span style="color:${v < 0 ? "#c85a32" : "#2b6cb0"}">(${v >= 0 ? "+" : ""}${v.toFixed(1)} pp)</span>`;
          };
          const html = `
            <div style="font-weight:700;margin-bottom:3px">${d.item.name}</div>
            <div style="font-size:11px;color:#847e75;margin-bottom:5px">${d.item.region} · AUI ${d.aui.toFixed(2)}× · Sample ${d.sample.share == null ? "n/a" : window.AEI_CONFIG.formatSampleShare(d.sample.share)} (${d.sample.tierMeta ? d.sample.tierMeta.short.toLowerCase() : "—"})</div>
            <div style="font-size:11.5px;display:grid;grid-template-columns:auto auto;gap:2px 10px">
              <span style="color:#7B3F8C;font-weight:600">Coursework:</span><span><strong>${d.pt.cw.toFixed(1)}%</strong>${fmtShift("coursework")}</span>
              <span style="color:#2B6CB0;font-weight:600">Work:</span><span><strong>${d.pt.wk.toFixed(1)}%</strong>${fmtShift("work")}</span>
              <span style="color:#C85A32;font-weight:600">Personal:</span><span><strong>${d.pt.pr.toFixed(1)}%</strong>${fmtShift("personal")}</span>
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
      renderLabels(nodes, state);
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
        !changedSet.has("period");

      if (onlyVisual) {
        updateVisualStates(state);
        renderLabels(currentNodes, state);
      } else {
        render(changedSet);
      }
    });

    render(new Set(["init"]));
  }

  window.AEI_VIEWS = window.AEI_VIEWS || {};
  window.AEI_VIEWS.ternary = { mount };
})();
