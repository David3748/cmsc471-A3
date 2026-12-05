// "The Academic Calendar Pulse" — April -> May 2026 Diverging Movers
// Attached to window.AEI_VIEWS.pulse

(function () {
  const PULSE_METRICS = [
    { id: "coursework", label: "Coursework Δ" },
    { id: "work", label: "Work Δ" },
    { id: "personal", label: "Personal Δ" },
    { id: "auto", label: "Automation Δ" },
    { id: "speedup", label: "Speedup Δ" },
    { id: "aui", label: "Usage Index Δ" }
  ];

  const POS_COLOR = "#2B6CB0";
  const NEG_COLOR = "#C85A32";

  function injectStyles() {
    if (document.getElementById("aei-pulse-styles")) return;
    const style = document.createElement("style");
    style.id = "aei-pulse-styles";
    style.textContent = `
      .aei-pulse-wrap { font-family: inherit; color: #1E1C1A; }
      .aei-pulse-toolbar {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
        gap: 10px; margin-bottom: 10px;
      }
      .aei-pulse-pills { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
      .aei-pulse-btn {
        appearance: none; border: 1px solid #D8D1C5; background: #FAF7F2; color: #4A4640;
        padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 500;
        cursor: pointer; transition: all 0.15s ease; line-height: 1.2;
      }
      .aei-pulse-btn:hover { border-color: #9C9488; background: #F1ECE3; color: #1E1C1A; }
      .aei-pulse-btn.is-active {
        background: #1E1C1A; color: #FAF7F2; border-color: #1E1C1A;
      }
      .aei-pulse-controls-right { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .aei-pulse-seg {
        display: inline-flex; border: 1px solid #D8D1C5; border-radius: 999px;
        overflow: hidden; background: #FAF7F2;
      }
      .aei-pulse-seg button {
        appearance: none; border: none; background: transparent; color: #5C574F;
        padding: 5px 11px; font-size: 12px; font-weight: 500; cursor: pointer;
        transition: all 0.15s ease;
      }
      .aei-pulse-seg button.is-active { background: #2B6CB0; color: #fff; }
      .aei-pulse-map-btn {
        appearance: none; border: 1px solid #2B6CB0; background: #EBF4FF; color: #1E4E8C;
        padding: 5px 12px; border-radius: 999px; font-size: 12px; font-weight: 600;
        cursor: pointer; transition: all 0.15s ease;
      }
      .aei-pulse-map-btn:hover { background: #DBEAFE; }
      .aei-pulse-map-btn.is-on-map { background: #2B6CB0; color: #fff; }
      .aei-pulse-callout {
        background: #F4EFE6; border-left: 3px solid #2B6CB0; border-radius: 4px;
        padding: 8px 12px; font-size: 12.5px; line-height: 1.45; color: #3D3934;
        margin-bottom: 10px;
      }
      .aei-pulse-callout strong { color: #1E1C1A; }
      .aei-pulse-chart-scroll {
        width: 100%; overflow-y: auto; border: 1px solid #EAE3D7; border-radius: 8px;
        background: #FFFDF9; position: relative;
      }
      .aei-pulse-chart-scroll.is-tall { max-height: 520px; overflow-y: auto; }
      .aei-pulse-sticky-head {
        position: sticky; top: 0; z-index: 2;
        background: #FFFDF9; border-bottom: 1px solid #EAE3D7;
      }
      .aei-pulse-axis-svg { display: block; width: 100%; height: auto; }
      .aei-pulse-svg { display: block; width: 100%; height: auto; }
      .aei-pulse-row { cursor: pointer; transition: opacity 0.18s ease; }
      .aei-pulse-row:hover .aei-pulse-row-bg { fill: rgba(43, 108, 176, 0.06); }
      .aei-pulse-sample-foot {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 8px;
        font-size: 11px;
        color: #64605A;
      }
      .aei-pulse-sample-foot svg { flex: 0 0 auto; }
      .aei-pulse-inline-note {
        font-size: 10.5px; font-weight: 600; font-style: italic;
        fill: #6e6962; pointer-events: none;
        paint-order: stroke; stroke: rgba(255, 253, 249, 0.92); stroke-width: 3px;
        stroke-linejoin: round;
      }
    `;
    document.head.appendChild(style);
  }

  function getCalloutText(scope, metricId) {
    if (scope === "us") {
      switch (metricId) {
        case "coursework":
          return "<strong>The Semester Cliff:</strong> Between April and May 2026, US semester-system states (Indiana −10.1 pp, Alabama −9.5 pp, Michigan −9.1 pp, Mississippi −8.4 pp) plunged in coursework after finals, while quarter-system Pacific states (WA +0.1 pp, OR −0.1 pp, CA −0.6 pp) held steady.";
        case "personal":
          return "<strong>Post-Finals Pivot:</strong> As coursework ended across US campuses in May, everyday personal usage absorbed the shift — rising +8.2 pp in Indiana and +6.7 pp in Alabama.";
        case "work":
          return "<strong>Work Share Shift:</strong> Professional work share rose in states transitioning from academic terms to summer internships and office work, while D.C. and several coastal hubs saw modest personal-use gains.";
        case "auto":
          return "<strong>Automation vs. Augmentation:</strong> Automation share moved modestly across most states from April to May, with smaller states showing sharper month-to-month swings.";
        case "speedup":
          return "<strong>Time Compression Shift:</strong> Estimated speedup ratios remained largely stable across the US (+/−0.5×), reflecting consistent task complexity between April and May.";
        case "aui":
          return "<strong>End-of-Term Usage Dip:</strong> Per-capita usage index (AUI) eased slightly in college-heavy states as the spring semester wrapped up.";
      }
    } else {
      switch (metricId) {
        case "coursework":
          return "<strong>Global Academic Calendars:</strong> While North American campuses wound down in May, coursework share climbed across much of Europe — led by Belgium (+11.4 pp), Denmark (+7.4 pp), Romania (+6.1 pp), and Portugal (+5.9 pp). Tanzania&rsquo;s +11.3 pp rests on a thin sample.";
        case "personal":
          return "<strong>Personal Use Shifts:</strong> Countries finishing spring exams shifted toward personal exploration, while regions entering peak term months saw personal share contract.";
        case "work":
          return "<strong>Work Share Dynamics:</strong> Professional work share shifted inversely with academic surges across Europe and Asia-Pacific between April and May 2026.";
        case "auto":
          return "<strong>Delegation Shifts:</strong> Most high-adoption countries edged slightly further toward iterative augmentation, while emerging markets fluctuated around 50–58% automation.";
        case "speedup":
          return "<strong>Speedup Stability:</strong> Global time-compression ratios held near 7.1× overall, with smaller emerging economies showing the largest month-to-month variance.";
        case "aui":
          return "<strong>Per-Capita Momentum:</strong> Several European and Asia-Pacific hubs gained per-capita share in May while North American academic hubs cooled post-finals.";
      }
    }
    return "";
  }

  function mount(store, containerEl) {
    injectStyles();

    let activeMetric = "coursework";
    let viewMode = "top12"; // "top12" | "all"

    containerEl.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "aei-pulse-wrap";

    // Toolbar
    const toolbar = document.createElement("div");
    toolbar.className = "aei-pulse-toolbar";

    const pillsBox = document.createElement("div");
    pillsBox.className = "aei-pulse-pills";

    const rightControls = document.createElement("div");
    rightControls.className = "aei-pulse-controls-right";

    const seg = document.createElement("div");
    seg.className = "aei-pulse-seg";

    const btnTop12 = document.createElement("button");
    btnTop12.type = "button";
    btnTop12.textContent = "Top 12 Risers & Fallers";
    btnTop12.className = "is-active";

    const btnAll = document.createElement("button");
    btnAll.type = "button";
    btnAll.textContent = "All Regions";

    seg.appendChild(btnTop12);
    seg.appendChild(btnAll);

    const mapBtn = document.createElement("button");
    mapBtn.type = "button";
    mapBtn.className = "aei-pulse-map-btn";
    mapBtn.textContent = "Show This Δ on Map";

    rightControls.appendChild(seg);
    rightControls.appendChild(mapBtn);

    toolbar.appendChild(pillsBox);
    toolbar.appendChild(rightControls);

    // Callout
    const callout = document.createElement("div");
    callout.className = "aei-pulse-callout";

    // Scrollable SVG host with sticky X-axis header
    const chartScroll = document.createElement("div");
    chartScroll.className = "aei-pulse-chart-scroll";

    const stickyHead = document.createElement("div");
    stickyHead.className = "aei-pulse-sticky-head";
    chartScroll.appendChild(stickyHead);

    const axisSvg = d3.select(stickyHead)
      .append("svg")
      .attr("class", "aei-pulse-axis-svg")
      .attr("viewBox", "0 0 920 38");

    const gAxisRoot = axisSvg.append("g").attr("transform", "translate(168,36)");
    const gAxisTop = gAxisRoot.append("g").attr("class", "aei-pulse-axis-top");
    const gAxisRef = gAxisRoot.append("g").attr("class", "aei-pulse-axis-ref");

    const svg = d3.select(chartScroll)
      .append("svg")
      .attr("class", "aei-pulse-svg");

    const gRoot = svg.append("g");
    const gGrid = gRoot.append("g").attr("class", "aei-pulse-grid");
    const gRef = gRoot.append("g").attr("class", "aei-pulse-ref");
    const gRows = gRoot.append("g").attr("class", "aei-pulse-rows");
    const gAnnotations = gRoot.append("g").attr("class", "aei-pulse-annotations");

    wrap.appendChild(toolbar);
    wrap.appendChild(callout);
    wrap.appendChild(chartScroll);
    const sampleFoot = document.createElement("div");
    sampleFoot.className = "aei-pulse-sample-foot";
    sampleFoot.innerHTML = `<svg width="34" height="12" aria-hidden="true"><line x1="1" y1="6" x2="24" y2="6" stroke="#9E3B1A" stroke-width="2.2" stroke-dasharray="3,2.5" stroke-opacity="0.8"/><circle cx="27" cy="6" r="4" fill="#FFFDF9" stroke="#9E3B1A" stroke-width="1.6"/></svg><span>Dashed stem, hollow dot = thin sample (under 0.1% of sampled conversations in either month). A big swing there may be noise.</span>`;
    wrap.appendChild(sampleFoot);
    containerEl.appendChild(wrap);

    // Build metric pill buttons
    const pillEls = new Map();
    PULSE_METRICS.forEach((m) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "aei-pulse-btn" + (m.id === activeMetric ? " is-active" : "");
      b.textContent = m.label;
      b.addEventListener("click", () => {
        activeMetric = m.id;
        updateControls();
        render();
      });
      pillsBox.appendChild(b);
      pillEls.set(m.id, b);
    });

    btnTop12.addEventListener("click", () => {
      viewMode = "top12";
      updateControls();
      render();
    });

    btnAll.addEventListener("click", () => {
      viewMode = "all";
      updateControls();
      render();
    });

    mapBtn.addEventListener("click", () => {
      store.set({ period: "delta", metric: activeMetric });
      const mapTarget = document.querySelector("#map-container, .map-section, #atlas-map, [data-view='map']");
      if (mapTarget && typeof mapTarget.scrollIntoView === "function") {
        mapTarget.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    function updateControls() {
      pillEls.forEach((b, id) => b.classList.toggle("is-active", id === activeMetric));
      btnTop12.classList.toggle("is-active", viewMode === "top12");
      btnAll.classList.toggle("is-active", viewMode === "all");

      const items = store.getItems();
      const validCount = items.filter((d) => d.delta && d.delta[activeMetric] != null && !isNaN(d.delta[activeMetric])).length;
      btnAll.textContent = store.state.scope === "us" ? `All ${validCount} States` : `All ${validCount} Countries`;

      const isOnMap = store.state.period === "delta" && store.state.metric === activeMetric;
      mapBtn.classList.toggle("is-on-map", isOnMap);
      mapBtn.textContent = isOnMap ? "Showing Δ on Map ✓" : "Show This Δ on Map";
    }

    function render() {
      if (!store.data) return;
      const state = store.state;
      const scope = state.scope;
      const meta = window.AEI_CONFIG.getMetricMeta(activeMetric, store.data.artifact_catalog);
      const baseline = store.getBaseline(scope);
      const avgDelta = baseline?.delta?.[activeMetric];

      callout.innerHTML = getCalloutText(scope, activeMetric);
      sampleFoot.style.display = state.showSample !== false ? "" : "none";
      updateControls();

      // Gather valid rows
      const allValid = store.getItems(scope)
        .map((d) => {
          const dv = d.delta?.[activeMetric];
          const apr = d.m2026_04?.[activeMetric];
          const may = d.m2026_05?.[activeMetric];
          const sample = window.AEI_CONFIG.getSampleInfo(d, "delta");
          return { item: d, id: d.id, name: d.name, abbr: d.abbr || d.id, region: d.region, delta: dv, apr, may, sample, thin: sample.tier === "thin" };
        })
        .filter((d) => d.delta != null && !isNaN(d.delta))
        .sort((a, b) => d3.descending(a.delta, b.delta));

      let rows = allValid;
      if (viewMode === "top12" && allValid.length > 24) {
        const top = allValid.slice(0, 12);
        const bottom = allValid.slice(-12);
        const seen = new Set(top.map((d) => d.id));
        rows = top.concat(bottom.filter((d) => !seen.has(d.id)));
      }

      chartScroll.classList.toggle("is-tall", viewMode === "all" && rows.length > 18);

      const width = 920;
      const margin = { top: 8, right: 78, bottom: 16, left: 168 };
      const rowH = viewMode === "all" && rows.length > 35 ? 19 : 24;
      const innerW = width - margin.left - margin.right;
      const innerH = Math.max(120, rows.length * rowH);
      const height = margin.top + innerH + margin.bottom;

      axisSvg.attr("viewBox", `0 0 ${width} 38`);
      gAxisRoot.attr("transform", `translate(${margin.left},36)`);

      svg.attr("viewBox", `0 0 ${width} ${height}`);
      gRoot.attr("transform", `translate(${margin.left},${margin.top})`);

      // Domain symmetric or tight with 0 included
      const minVal = Math.min(0, d3.min(rows, (d) => d.delta) ?? 0, avgDelta ?? 0);
      const maxVal = Math.max(0, d3.max(rows, (d) => d.delta) ?? 0, avgDelta ?? 0);
      const pad = Math.max((maxVal - minVal) * 0.12, 0.25);

      const x = d3.scaleLinear()
        .domain([minVal - pad, maxVal + pad])
        .range([0, innerW])
        .nice();

      const y = d3.scaleBand()
        .domain(rows.map((d) => d.id))
        .range([0, innerH])
        .paddingInner(0.22);

      // Top X axis
      const xAxis = d3.axisTop(x)
        .ticks(7)
        .tickFormat((v) => (v === 0 ? "0" : (v > 0 ? `+${v}` : `${v}`)));

      gAxisTop.call(xAxis)
        .call((g) => g.select(".domain").attr("stroke", "#D8D1C5"))
        .call((g) => g.selectAll(".tick line").attr("stroke", "#D8D1C5"))
        .call((g) => g.selectAll(".tick text").attr("fill", "#64605A").attr("font-size", "11px"));

      // Grid lines + zero line
      const ticks = x.ticks(7);
      const gridLines = gGrid.selectAll("line.grid-tick").data(ticks, (d) => d);
      gridLines.join(
        (enter) => enter.append("line").attr("class", "grid-tick")
          .attr("y1", 0).attr("y2", innerH)
          .attr("x1", (d) => x(d)).attr("x2", (d) => x(d))
          .attr("stroke", (d) => (d === 0 ? "#8C857B" : "#EFE9DF"))
          .attr("stroke-width", (d) => (d === 0 ? 1.5 : 1)),
        (update) => update
          .attr("y2", innerH)
          .attr("x1", (d) => x(d)).attr("x2", (d) => x(d))
          .attr("stroke", (d) => (d === 0 ? "#8C857B" : "#EFE9DF"))
          .attr("stroke-width", (d) => (d === 0 ? 1.5 : 1)),
        (exit) => exit.remove()
      );

      // Average reference line
      gRef.selectAll("*").remove();
      gAxisRef.selectAll("*").remove();
      if (avgDelta != null && !isNaN(avgDelta)) {
        const rx = x(avgDelta);
        gRef.append("line")
          .attr("x1", rx).attr("x2", rx)
          .attr("y1", 0).attr("y2", innerH)
          .attr("stroke", "#5C574F")
          .attr("stroke-width", 1.25)
          .attr("stroke-dasharray", "4 3");

        gAxisRef.append("line")
          .attr("x1", rx).attr("x2", rx)
          .attr("y1", -14).attr("y2", 0)
          .attr("stroke", "#5C574F")
          .attr("stroke-width", 1.25)
          .attr("stroke-dasharray", "4 3");

        gAxisRef.append("text")
          .attr("x", rx)
          .attr("y", -20)
          .attr("text-anchor", rx > innerW * 0.75 ? "end" : rx < innerW * 0.25 ? "start" : "middle")
          .attr("fill", "#4A4640")
          .attr("font-size", "10.5px")
          .attr("font-weight", "600")
          .text(`${scope === "us" ? "US" : "Global"} avg: ${meta.formatDelta(avgDelta)}`);
      }

      // Rows
      const zeroX = x(0);
      const rowSel = gRows.selectAll("g.aei-pulse-row")
        .data(rows, (d) => d.id);

      const rowEnter = rowSel.enter()
        .append("g")
        .attr("class", "aei-pulse-row")
        .attr("transform", (d) => `translate(0, ${y(d.id) + y.bandwidth() / 2})`);

      rowEnter.append("rect")
        .attr("class", "aei-pulse-row-bg")
        .attr("x", -margin.left)
        .attr("y", -rowH / 2)
        .attr("width", width)
        .attr("height", rowH)
        .attr("fill", "transparent");

      rowEnter.append("text")
        .attr("class", "aei-pulse-name")
        .attr("x", -10)
        .attr("dy", "0.35em")
        .attr("text-anchor", "end")
        .attr("font-size", rowH < 21 ? "11px" : "12px");

      rowEnter.append("line")
        .attr("class", "aei-pulse-stem")
        .attr("y1", 0).attr("y2", 0)
        .attr("stroke-linecap", "round");

      rowEnter.append("circle")
        .attr("class", "aei-pulse-dot")
        .attr("cy", 0);

      rowEnter.append("text")
        .attr("class", "aei-pulse-val")
        .attr("dy", "0.35em")
        .attr("font-size", rowH < 21 ? "10.5px" : "11px")
        .attr("font-weight", "600");

      const rowMerge = rowEnter.merge(rowSel);
      const showThin = state.showSample !== false;

      rowMerge
        .transition()
        .duration(320)
        .attr("transform", (d) => `translate(0, ${y(d.id) + y.bandwidth() / 2})`);

      rowMerge.style("opacity", (d) => {
        if (state.hoveredId && state.hoveredId === d.id) return 1;
        return store.isActive(d.id) ? 1 : 0.22;
      });

      rowMerge.select(".aei-pulse-row-bg")
        .attr("y", -rowH / 2)
        .attr("height", rowH)
        .attr("fill", (d) => {
          if (d.id === state.selectedId) return "rgba(43, 108, 176, 0.08)";
          if (d.id === state.compareId) return "rgba(29, 120, 116, 0.07)";
          return "transparent";
        });

      rowMerge.select(".aei-pulse-name")
        .attr("font-size", rowH < 21 ? "11px" : "12px")
        .attr("font-weight", (d) => (d.id === state.selectedId || d.id === state.compareId || d.id === state.hoveredId ? "700" : "500"))
        .attr("fill", (d) => (d.id === state.selectedId ? "#1E4E8C" : "#2D2A26"))
        .text((d) => {
          const tag = d.id === state.selectedId ? " ★" : d.id === state.compareId ? " ◇" : "";
          const label = d.name.length > 20 ? d.name.slice(0, 19) + "…" : d.name;
          return label + tag;
        });

      rowMerge.select(".aei-pulse-stem")
        .transition()
        .duration(320)
        .attr("x1", zeroX)
        .attr("x2", (d) => x(d.delta))
        .attr("stroke", (d) => (d.delta >= 0 ? POS_COLOR : NEG_COLOR))
        .attr("stroke-width", (d) => (d.id === state.selectedId || d.id === state.hoveredId ? 3.2 : 2.2))
        .attr("stroke-dasharray", (d) => (showThin && d.thin ? "3,2.5" : null))
        .attr("stroke-opacity", 0.8);

      rowMerge.select(".aei-pulse-dot")
        .transition()
        .duration(320)
        .attr("cx", (d) => x(d.delta))
        .attr("r", (d) => (d.id === state.selectedId || d.id === state.hoveredId ? 5.5 : rowH < 21 ? 3.8 : 4.6))
        .attr("fill", (d) => (showThin && d.thin ? "#FFFDF9" : d.delta >= 0 ? POS_COLOR : NEG_COLOR))
        .attr("stroke", (d) =>
          d.id === state.selectedId ? "#1E1C1A" : showThin && d.thin ? (d.delta >= 0 ? POS_COLOR : NEG_COLOR) : "#FFFDF9"
        )
        .attr("stroke-width", (d) => (d.id === state.selectedId ? 1.8 : showThin && d.thin ? 1.6 : 1.2));

      rowMerge.select(".aei-pulse-val")
        .transition()
        .duration(320)
        .attr("x", (d) => (d.delta >= 0 ? x(d.delta) + 9 : x(d.delta) - 9))
        .attr("text-anchor", (d) => (d.delta >= 0 ? "start" : "end"))
        .attr("fill", (d) => (d.delta >= 0 ? "#1E4E8C" : "#9E3B1A"))
        .text((d) => meta.formatDelta(d.delta));

      rowMerge
        .on("mouseenter", (event, d) => {
          store.set({ hoveredId: d.id });
          const aprStr = d.apr != null ? meta.format(d.apr) : "—";
          const mayStr = d.may != null ? meta.format(d.may) : "—";
          const color = d.delta >= 0 ? POS_COLOR : NEG_COLOR;
          window.AEI_TOOLTIP.show(
            `<div style="font-weight:700;margin-bottom:3px;">${d.name} <span style="opacity:.65;font-weight:500;">(${d.region})</span></div>` +
            `<div style="font-size:12px;">${meta.shortLabel}: <strong style="color:${color}">${meta.formatDelta(d.delta)}</strong></div>` +
            `<div style="font-size:11.5px;opacity:.82;margin-top:2px;">Apr 2026: ${aprStr} → May 2026: ${mayStr}</div>` +
            (d.sample.tier
              ? `<div style="font-size:10.5px;margin-top:4px;color:${d.thin ? "#C85A32" : "#64605A"};">${d.sample.tierMeta.label} (${window.AEI_CONFIG.formatSampleShare(d.sample.share)} of conversations in its thinner month)${d.thin ? ": the change may be noise" : ""}</div>`
              : ""),
            event
          );
        })
        .on("mousemove", (event) => {
          window.AEI_TOOLTIP.move(event);
        })
        .on("mouseleave", () => {
          store.set({ hoveredId: null });
          window.AEI_TOOLTIP.hide();
        })
        .on("click", (event, d) => {
          store.set({ selectedId: d.id });
        });

      rowSel.exit().remove();

      // Inline Data-Driven Callout Annotations (Top 12 coursework mode only)
      gAnnotations.selectAll("*").remove();
      if (activeMetric === "coursework" && viewMode === "top12" && rows.length >= 6) {
        const topLabel = scope === "us" ? "Quarter-system Pacific coast" : "European & Australian May exams";
        const botLabel = scope === "us" ? "Semester finals wrapped up" : "North American semesters ending";

        const topRow = rows[Math.min(1, rows.length - 1)];
        const topY = y(topRow.id) + y.bandwidth() / 2 + 4;
        const leftSpaceTop = Math.min(zeroX, x(topRow.delta));
        const topOnLeft = leftSpaceTop > 190;

        gAnnotations.append("text")
          .attr("class", "aei-pulse-inline-note")
          .attr("x", topOnLeft ? Math.max(10, leftSpaceTop - 16) : Math.min(innerW - 6, Math.max(zeroX, x(topRow.delta)) + 52))
          .attr("y", topY)
          .attr("text-anchor", topOnLeft ? "end" : "start")
          .text(topLabel);

        const botRow = rows[rows.length - 2];
        const botY = y(botRow.id) + y.bandwidth() / 2 + 4;
        const rightSpaceBot = innerW - Math.max(zeroX, x(botRow.delta));

        if (rightSpaceBot > 165) {
          gAnnotations.append("text")
            .attr("class", "aei-pulse-inline-note")
            .attr("x", Math.max(zeroX, x(botRow.delta)) + 14)
            .attr("y", botY)
            .attr("text-anchor", "start")
            .text(botLabel);
        } else {
          // Place cleanly on the right edge into margin or above the zero-side whitespace
          const botNote = gAnnotations.append("text")
            .attr("class", "aei-pulse-inline-note")
            .attr("x", Math.min(innerW + 68, zeroX + 10))
            .attr("y", botY - 5)
            .attr("text-anchor", zeroX > innerW - 60 ? "end" : "start");
          const words = botLabel.split(" ");
          const mid = Math.ceil(words.length / 2);
          botNote.append("tspan").attr("x", zeroX > innerW - 60 ? innerW + 64 : zeroX + 10).text(words.slice(0, mid).join(" "));
          botNote.append("tspan").attr("x", zeroX > innerW - 60 ? innerW + 64 : zeroX + 10).attr("dy", "1.15em").text(words.slice(mid).join(" "));
        }
      }
    }

    const unsub = store.subscribe((state, changed) => {
      if (changed.has("init") || changed.has("scope") || changed.has("period") || changed.has("metric") ||
          changed.has("selectedId") || changed.has("compareId") || changed.has("hoveredId") ||
          changed.has("brushedIds") || changed.has("regionFilter") || changed.has("showSample")) {
        // Lightweight highlight update if only hover/selection/brush changed
        if (!changed.has("init") && !changed.has("scope") && !changed.has("period") && !changed.has("metric") && !changed.has("showSample")) {
          const showThin = state.showSample !== false;
          updateControls();
          gRows.selectAll("g.aei-pulse-row").each(function (d) {
            if (!d) return;
            const g = d3.select(this);
            const active = (state.hoveredId && state.hoveredId === d.id) || store.isActive(d.id);
            g.style("opacity", active ? 1 : 0.22);
            g.select(".aei-pulse-row-bg").attr("fill",
              d.id === state.selectedId ? "rgba(43, 108, 176, 0.08)" :
              d.id === state.compareId ? "rgba(29, 120, 116, 0.07)" : "transparent"
            );
            const hollow = showThin && d.thin;
            g.select(".aei-pulse-dot")
              .attr("r", d.id === state.selectedId || d.id === state.hoveredId ? 5.5 : 4.4)
              .attr("stroke", d.id === state.selectedId ? "#1E1C1A" : hollow ? (d.delta >= 0 ? POS_COLOR : NEG_COLOR) : "#FFFDF9")
              .attr("stroke-width", d.id === state.selectedId ? 1.8 : hollow ? 1.6 : 1.2);
          });
        } else {
          render();
        }
      }
    });

    if (store.data) render();

    return () => {
      unsub();
    };
  }

  window.AEI_VIEWS = window.AEI_VIEWS || {};
  window.AEI_VIEWS.pulse = { mount };
})();
