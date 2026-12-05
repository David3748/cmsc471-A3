// "Time Compression & Education Lift" — Interactive Dumbbell / Arrow Chart
// Attached to window.AEI_VIEWS.compression

(function () {
  function injectStyles() {
    if (document.getElementById("aei-comp-styles")) return;
    const style = document.createElement("style");
    style.id = "aei-comp-styles";
    style.textContent = `
      .aei-comp-wrap { font-family: inherit; color: #1E1C1A; }
      .aei-comp-toolbar {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
        gap: 10px; margin-bottom: 10px;
      }
      .aei-comp-seg {
        display: inline-flex; border: 1px solid #D8D1C5; border-radius: 999px;
        overflow: hidden; background: #FAF7F2;
      }
      .aei-comp-seg button {
        appearance: none; border: none; background: transparent; color: #5C574F;
        padding: 5px 12px; font-size: 12px; font-weight: 500; cursor: pointer;
        transition: all 0.15s ease;
      }
      .aei-comp-seg button.is-active { background: #1D7874; color: #fff; }
      .aei-comp-controls-right { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .aei-comp-select {
        border: 1px solid #D8D1C5; background: #FAF7F2; color: #2D2A26;
        padding: 5px 10px; border-radius: 8px; font-size: 12px; font-weight: 500;
        cursor: pointer;
      }
      .aei-comp-count-seg {
        display: inline-flex; border: 1px solid #D8D1C5; border-radius: 999px;
        overflow: hidden; background: #FAF7F2;
      }
      .aei-comp-count-seg button {
        appearance: none; border: none; background: transparent; color: #5C574F;
        padding: 5px 10px; font-size: 11.5px; font-weight: 500; cursor: pointer;
        transition: all 0.15s ease;
      }
      .aei-comp-count-seg button.is-active { background: #1E1C1A; color: #FAF7F2; }

      .aei-comp-legend {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
        gap: 10px; padding: 7px 12px; background: #F4EFE6; border-radius: 8px;
        margin-bottom: 10px; font-size: 12px; color: #4A4640;
      }
      .aei-comp-legend-items { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; }
      .aei-comp-leg-item { display: inline-flex; align-items: center; gap: 6px; font-weight: 500; }
      .aei-comp-leg-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
      .aei-comp-region-row {
        display: flex; flex-wrap: wrap; gap: 5px; align-items: center;
        flex-basis: 100%; padding-top: 2px;
      }
      .aei-comp-region-pill {
        appearance: none; display: inline-flex; align-items: center; gap: 5px;
        border: 1px solid #D8D1C5; background: #FAF7F2; color: #3D3A35;
        font-size: 11px; font-weight: 500; padding: 3px 9px; border-radius: 999px;
        cursor: pointer; transition: all 0.15s ease; line-height: 1.2;
      }
      .aei-comp-region-pill:hover { border-color: #9C9488; background: #F1ECE3; }
      .aei-comp-region-pill.is-selected { background: #1E1C1A; color: #FAF7F2; border-color: #1E1C1A; }
      .aei-comp-region-pill.is-dimmed { opacity: 0.45; }
      .aei-comp-region-swatch { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
      .aei-comp-summary-banner {
        padding: 6px 12px; border-radius: 8px;
        background: #EFE9DF; border: 1px solid #E2DDD4;
        color: #1E1C1A; font-size: 12px; font-weight: 500;
        margin-bottom: 8px; font-variant-numeric: tabular-nums;
      }

      .aei-comp-scroll {
        width: 100%; overflow-y: auto; border: 1px solid #EAE3D7; border-radius: 8px;
        background: #FFFDF9;
      }
      .aei-comp-scroll.is-tall { max-height: 540px; }
      .aei-comp-svg { display: block; width: 100%; height: auto; }
      .aei-comp-row { cursor: pointer; transition: opacity 0.18s ease; }
      .aei-comp-row:hover .aei-comp-row-bg { fill: rgba(29, 120, 116, 0.06); }
    `;
    document.head.appendChild(style);
  }

  function mount(store, containerEl) {
    injectStyles();

    let mode = "time";       // "time" | "edu"
    let sortBy = "highest";  // "highest" | "lowest" | "aui" | "human_hrs"
    let countMode = "top16"; // "top16" | "topbot10" | "all"

    containerEl.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "aei-comp-wrap";

    // Toolbar
    const toolbar = document.createElement("div");
    toolbar.className = "aei-comp-toolbar";

    const modeSeg = document.createElement("div");
    modeSeg.className = "aei-comp-seg";

    const btnTime = document.createElement("button");
    btnTime.type = "button";
    btnTime.textContent = "Time Compression (Hours → Minutes)";
    btnTime.className = "is-active";

    const btnEdu = document.createElement("button");
    btnEdu.type = "button";
    btnEdu.textContent = "Education Lift (Human → AI Years)";

    modeSeg.appendChild(btnTime);
    modeSeg.appendChild(btnEdu);

    const rightControls = document.createElement("div");
    rightControls.className = "aei-comp-controls-right";

    const sortSelect = document.createElement("select");
    sortSelect.className = "aei-comp-select";
    [
      { value: "highest", label: "Sort: Highest Speedup / Lift" },
      { value: "lowest", label: "Sort: Lowest Speedup / Lift" },
      { value: "aui", label: "Sort: Highest Per-Capita Usage (AUI)" },
      { value: "human_hrs", label: "Sort: Longest Human-Only Tasks" }
    ].forEach((opt) => {
      const o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.label;
      sortSelect.appendChild(o);
    });

    const countSeg = document.createElement("div");
    countSeg.className = "aei-comp-count-seg";
    const countBtns = new Map();
    [
      { id: "top16", label: "Top 16" },
      { id: "topbot10", label: "Top & Bottom 10" },
      { id: "all", label: "All" }
    ].forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = c.label;
      if (c.id === countMode) b.className = "is-active";
      b.addEventListener("click", () => {
        countMode = c.id;
        updateControls();
        render();
      });
      countSeg.appendChild(b);
      countBtns.set(c.id, b);
    });

    rightControls.appendChild(sortSelect);
    rightControls.appendChild(countSeg);

    toolbar.appendChild(modeSeg);
    toolbar.appendChild(rightControls);

    // Interactive Region Filter Pills row inside toolbar
    const regionRow = document.createElement("div");
    regionRow.className = "aei-comp-region-row";
    toolbar.appendChild(regionRow);

    // Live Summary Stat Banner right beneath toolbar
    const summaryBanner = document.createElement("div");
    summaryBanner.className = "aei-comp-summary-banner";

    // Legend bar
    const legendBar = document.createElement("div");
    legendBar.className = "aei-comp-legend";

    // Scrollable SVG container
    const scrollBox = document.createElement("div");
    scrollBox.className = "aei-comp-scroll";

    const svg = d3.select(scrollBox)
      .append("svg")
      .attr("class", "aei-comp-svg");

    const gRoot = svg.append("g");
    const gGrid = gRoot.append("g");
    const gRef = gRoot.append("g");
    const gRows = gRoot.append("g");
    const gAxisTop = gRoot.append("g");

    wrap.appendChild(toolbar);
    wrap.appendChild(summaryBanner);
    wrap.appendChild(legendBar);
    wrap.appendChild(scrollBox);
    containerEl.appendChild(wrap);

    btnTime.addEventListener("click", () => {
      mode = "time";
      updateControls();
      render();
    });
    btnEdu.addEventListener("click", () => {
      mode = "edu";
      updateControls();
      render();
    });
    sortSelect.addEventListener("change", () => {
      sortBy = sortSelect.value;
      render();
    });

    function renderRegionPills(state) {
      const colors =
        state.scope === "us" ? window.AEI_CONFIG.US_REGION_COLORS : window.AEI_CONFIG.WORLD_REGION_COLORS;
      const entries = Object.entries(colors);
      regionRow.innerHTML = "";

      const allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = `aei-comp-region-pill${!state.regionFilter ? " is-selected" : ""}`;
      allBtn.textContent = state.scope === "us" ? "All US" : "All Regions";
      allBtn.addEventListener("click", () => {
        store.set({ regionFilter: null });
      });
      regionRow.appendChild(allBtn);

      entries.forEach(([name, color]) => {
        const isSel = state.regionFilter === name;
        const isDim = state.regionFilter && state.regionFilter !== name;
        const b = document.createElement("button");
        b.type = "button";
        b.className = `aei-comp-region-pill${isSel ? " is-selected" : ""}${isDim ? " is-dimmed" : ""}`;
        b.innerHTML = `<span class="aei-comp-region-swatch" style="background:${color}"></span><span>${name}</span>`;
        b.addEventListener("click", () => {
          store.set({ regionFilter: store.state.regionFilter === name ? null : name });
        });
        regionRow.appendChild(b);
      });
    }

    function updateControls() {
      btnTime.classList.toggle("is-active", mode === "time");
      btnEdu.classList.toggle("is-active", mode === "edu");
      countBtns.forEach((b, id) => b.classList.toggle("is-active", id === countMode));
    }

    function getActiveBucketKey() {
      return store.state.period === "m2026_04" ? "m2026_04" : "m2026_05";
    }

    function render() {
      if (!store.data) return;
      const state = store.state;
      const scope = state.scope;
      const bucketKey = getActiveBucketKey();
      const monthLabel = bucketKey === "m2026_04" ? "Apr 2026" : "May 2026";
      const baseline = store.getBaseline(scope)?.[bucketKey];

      renderRegionPills(state);

      // Legend update
      if (mode === "time") {
        const baseSpeedup = baseline?.speedup != null ? `${baseline.speedup.toFixed(1)}×` : "—";
        legendBar.innerHTML =
          `<div class="aei-comp-legend-items">` +
            `<span class="aei-comp-leg-item"><span class="aei-comp-leg-dot" style="background:#1D7874"></span>Human + AI (mins)</span>` +
            `<span class="aei-comp-leg-item"><span class="aei-comp-leg-dot" style="background:#E09F3E;border:1.5px solid #B45309"></span>Human-Only (hrs)</span>` +
            `<span class="aei-comp-leg-item" style="opacity:.8">← Tapered arrow shows time compression</span>` +
          `</div>` +
          `<div>${scope === "us" ? "US" : "Global"} avg speedup (${monthLabel}): <strong>${baseSpeedup}</strong></div>`;
      } else {
        const baseLift = baseline?.edu_gap != null ? `+${baseline.edu_gap.toFixed(2)} yrs` : "—";
        legendBar.innerHTML =
          `<div class="aei-comp-legend-items">` +
            `<span class="aei-comp-leg-item"><span class="aei-comp-leg-dot" style="background:#FFFDF9;border:2px solid #2D2A26"></span>Human Prompt (yrs)</span>` +
            `<span class="aei-comp-leg-item"><span class="aei-comp-leg-dot" style="background:#2B6CB0"></span>AI Output (yrs)</span>` +
            `<span class="aei-comp-leg-item" style="opacity:.8">→ Education lift</span>` +
          `</div>` +
          `<div>${scope === "us" ? "US" : "Global"} avg lift (${monthLabel}): <strong>${baseLift}</strong></div>`;
      }

      // Build rows
      const raw = store.getItems(scope)
        .map((d) => {
          const b = d[bucketKey];
          if (!b) return null;
          return {
            item: d,
            id: d.id,
            name: d.name,
            region: d.region,
            aui: b.aui ?? 0,
            human_hrs: b.human_hrs,
            ai_mins: b.ai_mins,
            ai_hrs: b.ai_mins != null ? b.ai_mins / 60 : null,
            speedup: b.speedup,
            human_edu: b.human_edu,
            ai_edu: b.ai_edu,
            edu_gap: b.edu_gap
          };
        })
        .filter((d) => {
          if (!d) return false;
          if (state.regionFilter && d.region !== state.regionFilter) return false;
          if (mode === "time") return d.human_hrs != null && d.ai_hrs != null && d.speedup != null;
          return d.human_edu != null && d.ai_edu != null && d.edu_gap != null;
        });

      const primaryVal = (d) => (mode === "time" ? d.speedup : d.edu_gap);

      raw.sort((a, b) => {
        if (sortBy === "highest") return d3.descending(primaryVal(a), primaryVal(b));
        if (sortBy === "lowest") return d3.ascending(primaryVal(a), primaryVal(b));
        if (sortBy === "aui") return d3.descending(a.aui, b.aui);
        return d3.descending(a.human_hrs, b.human_hrs);
      });

      let rows = raw;
      if (countMode === "top16" && raw.length > 16) {
        rows = raw.slice(0, 16);
      } else if (countMode === "topbot10" && raw.length > 20) {
        const top = raw.slice(0, 10);
        const bot = raw.slice(-10);
        const seen = new Set(top.map((d) => d.id));
        rows = top.concat(bot.filter((d) => !seen.has(d.id)));
      }

      // Always include selectedId and compareId if outside top N
      const present = new Set(rows.map((d) => d.id));
      [state.selectedId, state.compareId].forEach((pid) => {
        if (pid && !present.has(pid)) {
          const found = raw.find((d) => d.id === pid);
          if (found) {
            rows.push(found);
            present.add(pid);
          }
        }
      });

      scrollBox.classList.toggle("is-tall", rows.length > 24);

      // Update Live Summary Stat Banner for currently visible rows
      if (rows.length > 0) {
        if (mode === "time") {
          const avgHuman = d3.mean(rows, (d) => d.human_hrs);
          const avgAiMins = d3.mean(rows, (d) => d.ai_mins);
          const avgSpeedup = d3.mean(rows, (d) => d.speedup);
          const filterTag = state.regionFilter ? ` · ${state.regionFilter}` : "";
          summaryBanner.innerHTML =
            `<strong>Shown (${rows.length}${filterTag}):</strong> avg <strong>${avgHuman.toFixed(1)}h</strong> human-only → <strong>${Math.round(avgAiMins)}m</strong> with AI (<strong>${avgSpeedup.toFixed(1)}×</strong> speedup)`;
        } else {
          const avgHumanEdu = d3.mean(rows, (d) => d.human_edu);
          const avgAiEdu = d3.mean(rows, (d) => d.ai_edu);
          const avgLift = d3.mean(rows, (d) => d.edu_gap);
          const filterTag = state.regionFilter ? ` · ${state.regionFilter}` : "";
          summaryBanner.innerHTML =
            `<strong>Shown (${rows.length}${filterTag}):</strong> avg <strong>${avgHumanEdu.toFixed(1)} yrs</strong> human → <strong>${avgAiEdu.toFixed(1)} yrs</strong> AI (<strong>${avgLift >= 0 ? "+" : ""}${avgLift.toFixed(2)} yrs</strong> lift)`;
        }
        summaryBanner.style.display = "block";
      } else {
        summaryBanner.style.display = "none";
      }

      const width = 920;
      const margin = { top: 30, right: 92, bottom: 14, left: 172 };
      const rowH = rows.length > 35 ? 21 : 26;
      const innerW = width - margin.left - margin.right;
      const innerH = Math.max(120, rows.length * rowH);
      const height = margin.top + innerH + margin.bottom;

      svg.attr("viewBox", `0 0 ${width} ${height}`);
      gRoot.attr("transform", `translate(${margin.left},${margin.top})`);

      let x;
      if (mode === "time") {
        const maxHrs = Math.max(d3.max(rows, (d) => d.human_hrs) || 7, 5);
        x = d3.scaleLinear().domain([0, maxHrs * 1.06]).range([0, innerW]).nice();
      } else {
        const minEdu = Math.min(d3.min(rows, (d) => Math.min(d.human_edu, d.ai_edu)) || 9, 9.5);
        const maxEdu = Math.max(d3.max(rows, (d) => Math.max(d.human_edu, d.ai_edu)) || 14, 13.5);
        x = d3.scaleLinear().domain([Math.floor(minEdu * 2) / 2 - 0.3, Math.ceil(maxEdu * 2) / 2 + 0.3]).range([0, innerW]);
      }

      const y = d3.scaleBand()
        .domain(rows.map((d) => d.id))
        .range([0, innerH])
        .paddingInner(0.2);

      // Top X Axis
      gAxisTop.call(
        d3.axisTop(x)
          .ticks(7)
          .tickFormat((v) => (mode === "time" ? `${v}h` : `${v} yrs`))
      )
        .call((g) => g.select(".domain").attr("stroke", "#D8D1C5"))
        .call((g) => g.selectAll(".tick line").attr("stroke", "#D8D1C5"))
        .call((g) => g.selectAll(".tick text").attr("fill", "#64605A").attr("font-size", "11px"));

      // Grid lines
      gGrid.selectAll("line.grid-v")
        .data(x.ticks(7), (d) => d)
        .join("line")
        .attr("class", "grid-v")
        .attr("x1", (d) => x(d)).attr("x2", (d) => x(d))
        .attr("y1", 0).attr("y2", innerH)
        .attr("stroke", "#EFE9DF")
        .attr("stroke-width", 1);

      // Rows
      const rowSel = gRows.selectAll("g.aei-comp-row")
        .data(rows, (d) => d.id);

      const rowEnter = rowSel.enter()
        .append("g")
        .attr("class", "aei-comp-row")
        .attr("transform", (d) => `translate(0, ${y(d.id) + y.bandwidth() / 2})`);

      rowEnter.append("rect")
        .attr("class", "aei-comp-row-bg")
        .attr("x", -margin.left)
        .attr("y", -rowH / 2)
        .attr("width", width)
        .attr("height", rowH)
        .attr("fill", "transparent");

      rowEnter.append("text")
        .attr("class", "aei-comp-name")
        .attr("x", -10)
        .attr("dy", "0.35em")
        .attr("text-anchor", "end");

      // Tapered connector / segment
      rowEnter.append("path")
        .attr("class", "aei-comp-connector");

      // Start dot (human_hrs or human_edu)
      rowEnter.append("circle")
        .attr("class", "aei-comp-dot-start")
        .attr("cy", 0);

      // End dot (ai_hrs or ai_edu)
      rowEnter.append("circle")
        .attr("class", "aei-comp-dot-end")
        .attr("cy", 0);

      // Right-hand badge pill
      rowEnter.append("rect")
        .attr("class", "aei-comp-badge-bg")
        .attr("x", innerW + 14)
        .attr("y", -9)
        .attr("width", 66)
        .attr("height", 18)
        .attr("rx", 9);

      rowEnter.append("text")
        .attr("class", "aei-comp-badge-txt")
        .attr("x", innerW + 47)
        .attr("dy", "0.35em")
        .attr("text-anchor", "middle")
        .attr("font-size", "10.5px")
        .attr("font-weight", "700");

      const rowMerge = rowEnter.merge(rowSel);

      rowMerge
        .transition().duration(320)
        .attr("transform", (d) => `translate(0, ${y(d.id) + y.bandwidth() / 2})`);

      rowMerge.style("opacity", (d) => {
        if (state.hoveredId && state.hoveredId === d.id) return 1;
        return store.isActive(d.id) ? 1 : 0.22;
      });

      rowMerge.select(".aei-comp-row-bg")
        .attr("y", -rowH / 2)
        .attr("height", rowH)
        .attr("fill", (d) => {
          if (d.id === state.selectedId) return "rgba(29, 120, 116, 0.08)";
          if (d.id === state.compareId) return "rgba(43, 108, 176, 0.07)";
          return "transparent";
        });

      rowMerge.select(".aei-comp-name")
        .attr("font-size", rowH < 23 ? "11px" : "12px")
        .attr("font-weight", (d) => (d.id === state.selectedId || d.id === state.compareId || d.id === state.hoveredId ? "700" : "500"))
        .attr("fill", (d) => (d.id === state.selectedId ? "#1D7874" : "#2D2A26"))
        .text((d) => {
          const tag = d.id === state.selectedId ? " ★" : d.id === state.compareId ? " ◇" : "";
          const label = d.name.length > 21 ? d.name.slice(0, 20) + "…" : d.name;
          return label + tag;
        });

      rowMerge.select(".aei-comp-connector")
        .transition().duration(320)
        .attr("d", (d) => {
          if (mode === "time") {
            const xRight = x(d.human_hrs);
            const xLeft = x(d.ai_hrs);
            const tip = Math.min(xRight - 2, xLeft + 5.5);
            // Tapered wedge from human_hrs (thin) toward ai_hrs (wider arrowhead base)
            if (xRight - tip < 6) return `M${xRight},0 L${tip},0`;
            return `M${xRight},-1.2 L${tip + 6},-1.8 L${tip + 6},-4.2 L${tip},0 L${tip + 6},4.2 L${tip + 6},1.8 L${xRight},1.2 Z`;
          } else {
            const x1 = x(d.human_edu);
            const x2 = x(d.ai_edu);
            const dir = x2 >= x1 ? 1 : -1;
            const tip = x2 - dir * 5.5;
            if (Math.abs(x2 - x1) < 10) return `M${x1},0 L${x2},0`;
            return `M${x1},-1.3 L${tip - dir * 5},-1.3 L${tip - dir * 5},-3.8 L${tip},0 L${tip - dir * 5},3.8 L${tip - dir * 5},1.3 L${x1},1.3 Z`;
          }
        })
        .attr("fill", mode === "time" ? "#1D7874" : "#2B6CB0")
        .attr("fill-opacity", 0.55);

      rowMerge.select(".aei-comp-dot-start")
        .transition().duration(320)
        .attr("cx", (d) => (mode === "time" ? x(d.human_hrs) : x(d.human_edu)))
        .attr("r", rowH < 23 ? 4.2 : 4.8)
        .attr("fill", mode === "time" ? "#E09F3E" : "#FFFDF9")
        .attr("stroke", mode === "time" ? "#B45309" : "#2D2A26")
        .attr("stroke-width", mode === "time" ? 1.4 : 2);

      rowMerge.select(".aei-comp-dot-end")
        .transition().duration(320)
        .attr("cx", (d) => (mode === "time" ? x(d.ai_hrs) : x(d.ai_edu)))
        .attr("r", (d) => (d.id === state.selectedId ? 5.8 : rowH < 23 ? 4.6 : 5.2))
        .attr("fill", mode === "time" ? "#1D7874" : "#2B6CB0")
        .attr("stroke", (d) => (d.id === state.selectedId ? "#1E1C1A" : "#FFFDF9"))
        .attr("stroke-width", (d) => (d.id === state.selectedId ? 1.8 : 1.2));

      rowMerge.select(".aei-comp-badge-bg")
        .attr("fill", mode === "time" ? "#E6F4F1" : "#EBF4FF")
        .attr("stroke", mode === "time" ? "#B7E1DA" : "#BEE3F8")
        .attr("stroke-width", 1);

      rowMerge.select(".aei-comp-badge-txt")
        .attr("fill", mode === "time" ? "#125451" : "#1E4E8C")
        .text((d) => (mode === "time" ? `${d.speedup.toFixed(1)}×` : `${d.edu_gap >= 0 ? "+" : ""}${d.edu_gap.toFixed(2)} yrs`));

      rowMerge
        .on("mouseenter", (event, d) => {
          store.set({ hoveredId: d.id });
          window.AEI_TOOLTIP.show(
            `<div style="font-weight:700;margin-bottom:4px;">${d.name} <span style="opacity:.65;font-weight:500;">(${d.region})</span></div>` +
            `<div style="font-size:12px;line-height:1.45;">` +
              `<div>Human-only: <strong>${d.human_hrs.toFixed(2)} hrs</strong> → With AI: <strong>${d.ai_mins.toFixed(1)} min</strong> (<strong>${d.speedup.toFixed(1)}×</strong>)</div>` +
              `<div>Education: <strong>${d.human_edu.toFixed(2)} yrs</strong> → AI: <strong>${d.ai_edu.toFixed(2)} yrs</strong> (<strong>${d.edu_gap >= 0 ? "+" : ""}${d.edu_gap.toFixed(2)} yrs</strong>)</div>` +
              `<div style="opacity:.8;margin-top:2px;">Usage Index (AUI): <strong>${d.aui.toFixed(2)}×</strong></div>` +
            `</div>`,
            event
          );
        })
        .on("mousemove", (event) => window.AEI_TOOLTIP.move(event))
        .on("mouseleave", () => {
          store.set({ hoveredId: null });
          window.AEI_TOOLTIP.hide();
        })
        .on("click", (event, d) => {
          store.set({ selectedId: d.id });
        });

      rowSel.exit().remove();
    }

    const unsub = store.subscribe((state, changed) => {
      if (changed.has("init") || changed.has("scope") || changed.has("period") ||
          changed.has("selectedId") || changed.has("compareId") || changed.has("regionFilter")) {
        render();
      } else if (changed.has("hoveredId") || changed.has("brushedIds")) {
        gRows.selectAll("g.aei-comp-row").each(function (d) {
          if (!d) return;
          const active = (state.hoveredId && state.hoveredId === d.id) || store.isActive(d.id);
          d3.select(this).style("opacity", active ? 1 : 0.22);
        });
      }
    });

    if (store.data) render();

    return () => {
      unsub();
    };
  }

  window.AEI_VIEWS = window.AEI_VIEWS || {};
  window.AEI_VIEWS.compression = { mount };
})();
