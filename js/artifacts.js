// "What Each Place Actually Builds" — 20-Artifact Selector + Force Beeswarm Strip Plot
// Attached to window.AEI_VIEWS.artifacts

(function () {
  function injectStyles() {
    if (document.getElementById("aei-artifacts-styles")) return;
    const style = document.createElement("style");
    style.id = "aei-artifacts-styles";
    style.textContent = `
      .aei-art-wrap { font-family: inherit; color: #1E1C1A; }
      .aei-art-groups {
        display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 8px;
      }
      .aei-art-group-btn {
        appearance: none; border: 1px solid #DDD6CA; background: #FAF7F2; color: #5C574F;
        padding: 3px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 500;
        cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
        transition: all 0.15s ease;
      }
      .aei-art-group-btn:hover { border-color: #9C9488; color: #1E1C1A; }
      .aei-art-group-btn.is-active { background: #1E1C1A; color: #FAF7F2; border-color: #1E1C1A; }
      .aei-art-dot-swatch { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }

      .aei-art-pill-grid {
        display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px;
      }
      .aei-art-pill {
        appearance: none; border: 1px solid #DFD8CC; background: #FFFDF9; color: #2D2A26;
        padding: 5px 10px; border-radius: 8px; font-size: 12px; cursor: pointer;
        display: inline-flex; align-items: center; gap: 6px; transition: all 0.15s ease;
      }
      .aei-art-pill:hover { border-color: #8C857B; background: #F5F0E7; transform: translateY(-1px); }
      .aei-art-pill.is-active {
        background: #1E1C1A; color: #FFFDF9; border-color: #1E1C1A;
        box-shadow: 0 2px 6px rgba(30, 28, 26, 0.14);
      }
      .aei-art-pill-pct {
        font-size: 11px; font-weight: 600; opacity: 0.72;
        font-variant-numeric: tabular-nums;
      }
      .aei-art-pill.is-active .aei-art-pill-pct { opacity: 0.9; }

      .aei-art-bar {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
        gap: 10px; padding: 8px 12px; background: #F4EFE6; border-radius: 8px;
        margin-bottom: 10px;
      }
      .aei-art-bar-info { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 13px; }
      .aei-art-bar-title { font-weight: 700; color: #1E1C1A; }
      .aei-art-bar-badge {
        font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; color: #fff;
      }
      .aei-art-bar-avg { font-size: 12px; color: #5C574F; }

      .aei-art-paint-btn {
        appearance: none; border: 1px solid #9E3B63; background: #FDF2F6; color: #8B224D;
        padding: 6px 13px; border-radius: 999px; font-size: 12px; font-weight: 600;
        cursor: pointer; transition: all 0.15s ease;
      }
      .aei-art-paint-btn:hover { background: #FCE4EE; }
      .aei-art-paint-btn.is-active { background: #9E3B63; color: #fff; border-color: #9E3B63; }

      .aei-art-svg-wrap {
        width: 100%; border: 1px solid #EAE3D7; border-radius: 8px; background: #FFFDF9;
        overflow: hidden; margin-bottom: 10px;
      }
      .aei-art-svg { display: block; width: 100%; height: auto; }
      .aei-art-node { cursor: pointer; transition: opacity 0.18s ease; }

      .aei-art-summary {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px;
      }
      .aei-art-sum-card {
        background: #FAF7F2; border: 1px solid #EAE3D7; border-radius: 8px; padding: 9px 12px;
      }
      .aei-art-sum-title {
        font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
        color: #64605A; margin-bottom: 7px;
      }
      .aei-art-chips { display: flex; flex-wrap: wrap; gap: 6px; }
      .aei-art-chip {
        appearance: none; border: 1px solid #DCD4C8; background: #FFFDF9; color: #2D2A26;
        padding: 4px 9px; border-radius: 999px; font-size: 11.5px; cursor: pointer;
        display: inline-flex; align-items: center; gap: 5px; transition: all 0.14s ease;
      }
      .aei-art-chip:hover { border-color: #2B6CB0; background: #F0F6FC; }
      .aei-art-chip.is-selected { border-color: #1E1C1A; background: #1E1C1A; color: #fff; }
      .aei-art-chip-val { font-weight: 700; font-variant-numeric: tabular-nums; }
    `;
    document.head.appendChild(style);
  }

  function mount(store, containerEl) {
    injectStyles();

    let activeGroupFilter = "ALL";

    containerEl.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "aei-art-wrap";

    const groupsBar = document.createElement("div");
    groupsBar.className = "aei-art-groups";

    const pillGrid = document.createElement("div");
    pillGrid.className = "aei-art-pill-grid";

    const actionBar = document.createElement("div");
    actionBar.className = "aei-art-bar";

    const barInfo = document.createElement("div");
    barInfo.className = "aei-art-bar-info";

    const paintBtn = document.createElement("button");
    paintBtn.type = "button";
    paintBtn.className = "aei-art-paint-btn";

    actionBar.appendChild(barInfo);
    actionBar.appendChild(paintBtn);

    const svgWrap = document.createElement("div");
    svgWrap.className = "aei-art-svg-wrap";

    const width = 960;
    const height = 260;
    const margin = { top: 26, right: 28, bottom: 34, left: 28 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const svg = d3.select(svgWrap)
      .append("svg")
      .attr("class", "aei-art-svg")
      .attr("viewBox", `0 0 ${width} ${height}`);

    const gRoot = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    const gGrid = gRoot.append("g");
    const gAvg = gRoot.append("g");
    const gNodes = gRoot.append("g");
    const gLabels = gRoot.append("g").style("pointer-events", "none");
    const gAxis = gRoot.append("g").attr("transform", `translate(0,${innerH})`);

    const summaryGrid = document.createElement("div");
    summaryGrid.className = "aei-art-summary";

    wrap.appendChild(groupsBar);
    wrap.appendChild(pillGrid);
    wrap.appendChild(actionBar);
    wrap.appendChild(svgWrap);
    wrap.appendChild(summaryGrid);
    containerEl.appendChild(wrap);

    paintBtn.addEventListener("click", () => {
      const artId = store.state.selectedArtifact || "code_fix_or_debug";
      store.set({ metric: "artifact:" + artId });
    });

    function getActiveBucketKey() {
      return store.state.period === "m2026_04" ? "m2026_04" : "m2026_05";
    }

    function renderPills() {
      if (!store.data) return;
      const catalog = store.data.artifact_catalog || [];
      const groupColors = window.AEI_CONFIG.ARTIFACT_GROUP_COLORS || {};
      const bucketKey = getActiveBucketKey();
      const baseline = store.getBaseline(store.state.scope);
      const baseArts = baseline?.[bucketKey]?.artifacts || {};
      const activeArtId = store.state.selectedArtifact || (catalog[0] && catalog[0].id);

      // Group filter bar
      const groups = ["ALL", ...Object.keys(groupColors)];
      groupsBar.innerHTML = "";
      groups.forEach((grp) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "aei-art-group-btn" + (activeGroupFilter === grp ? " is-active" : "");
        if (grp !== "ALL") {
          const sw = document.createElement("span");
          sw.className = "aei-art-dot-swatch";
          sw.style.background = groupColors[grp] || "#64605A";
          b.appendChild(sw);
        }
        const txt = document.createElement("span");
        txt.textContent = grp === "ALL" ? "All 20 Artifacts" : grp;
        b.appendChild(txt);
        b.addEventListener("click", () => {
          activeGroupFilter = grp;
          renderPills();
        });
        groupsBar.appendChild(b);
      });

      // Artifact pills
      pillGrid.innerHTML = "";
      const filtered = activeGroupFilter === "ALL"
        ? catalog
        : catalog.filter((a) => a.group === activeGroupFilter);

      filtered.forEach((a) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "aei-art-pill" + (a.id === activeArtId ? " is-active" : "");
        const col = groupColors[a.group] || "#64605A";

        const sw = document.createElement("span");
        sw.className = "aei-art-dot-swatch";
        sw.style.background = col;
        btn.appendChild(sw);

        const lbl = document.createElement("span");
        lbl.textContent = a.label;
        btn.appendChild(lbl);

        const meanVal = baseArts[a.id];
        if (meanVal != null) {
          const pct = document.createElement("span");
          pct.className = "aei-art-pill-pct";
          pct.textContent = `${meanVal.toFixed(1)}%`;
          btn.appendChild(pct);
        }

        btn.addEventListener("click", () => {
          store.set({ selectedArtifact: a.id });
        });
        pillGrid.appendChild(btn);
      });
    }

    function renderBeeswarm() {
      if (!store.data) return;
      const state = store.state;
      const scope = state.scope;
      const bucketKey = getActiveBucketKey();
      const catalog = store.data.artifact_catalog || [];
      const activeArtId = state.selectedArtifact || (catalog[0] && catalog[0].id) || "code_fix_or_debug";
      const artMeta = catalog.find((a) => a.id === activeArtId) || { id: activeArtId, label: activeArtId, group: "Code & Tech" };
      const groupColor = (window.AEI_CONFIG.ARTIFACT_GROUP_COLORS || {})[artMeta.group] || "#1D7874";

      const items = store.getItems(scope);
      const baseline = store.getBaseline(scope);
      const baseAvg = baseline?.[bucketKey]?.artifacts?.[activeArtId];

      // Action bar update
      const monthLabel = bucketKey === "m2026_04" ? "Apr 2026" : "May 2026";
      const scopeLabel = scope === "us" ? "US average" : "Global average";
      const avgText = baseAvg != null ? `${scopeLabel}: <strong>${baseAvg.toFixed(2)}%</strong> (${monthLabel})` : monthLabel;

      barInfo.innerHTML =
        `<span class="aei-art-bar-title">${artMeta.label}</span>` +
        `<span class="aei-art-bar-badge" style="background:${groupColor}">${artMeta.group}</span>` +
        `<span class="aei-art-bar-avg">${avgText}</span>`;

      const isOnMap = state.metric === "artifact:" + activeArtId;
      paintBtn.classList.toggle("is-active", isOnMap);
      paintBtn.textContent = isOnMap ? "Active on Map ✓" : "Paint Choropleth Map with This Artifact";

      // Prepare nodes
      const rScale = d3.scaleSqrt().domain([0.05, 6.5]).range([3.8, 8.6]).clamp(true);
      const nodes = items
        .map((d) => {
          const val = d[bucketKey]?.artifacts?.[activeArtId];
          const aui = d[bucketKey]?.aui ?? 1;
          return {
            item: d,
            id: d.id,
            name: d.name,
            abbr: d.abbr || d.id,
            region: d.region,
            val,
            aui,
            r: rScale(aui)
          };
        })
        .filter((d) => d.val != null && !isNaN(d.val))
        .sort((a, b) => d3.descending(a.val, b.val));

      nodes.forEach((d, idx) => { d.rank = idx + 1; });

      const meanVal = baseAvg != null ? baseAvg : d3.mean(nodes, (d) => d.val) || 1;
      const minVal = d3.min(nodes, (d) => d.val) ?? 0;
      const maxVal = d3.max(nodes, (d) => d.val) ?? 10;
      const pad = Math.max((maxVal - minVal) * 0.07, 0.3);

      const x = d3.scaleLinear()
        .domain([Math.max(0, minVal - pad), maxVal + pad])
        .range([0, innerW])
        .nice();

      // Deterministic initial positions + synchronous force simulation
      const centerY = innerH / 2;
      nodes.forEach((d, i) => {
        d.x = x(d.val);
        d.y = centerY + ((i % 7) - 3) * 2.5;
      });

      const sim = d3.forceSimulation(nodes)
        .force("x", d3.forceX((d) => x(d.val)).strength(0.95))
        .force("y", d3.forceY(centerY).strength(0.08))
        .force("collide", d3.forceCollide((d) => d.r + 1.5).strength(0.95))
        .stop();

      for (let i = 0; i < 140; i++) sim.tick();

      nodes.forEach((d) => {
        d.x = Math.max(d.r, Math.min(innerW - d.r, d.x));
        d.y = Math.max(d.r + 14, Math.min(innerH - d.r - 8, d.y));
      });

      // X Axis
      gAxis.call(d3.axisBottom(x).ticks(8).tickFormat((v) => `${v}%`))
        .call((g) => g.select(".domain").attr("stroke", "#D8D1C5"))
        .call((g) => g.selectAll(".tick line").attr("stroke", "#D8D1C5"))
        .call((g) => g.selectAll(".tick text").attr("fill", "#64605A").attr("font-size", "11px"));

      // Subtle vertical grid
      const ticks = x.ticks(8);
      gGrid.selectAll("line.grid-v")
        .data(ticks, (d) => d)
        .join("line")
        .attr("class", "grid-v")
        .attr("x1", (d) => x(d)).attr("x2", (d) => x(d))
        .attr("y1", 0).attr("y2", innerH)
        .attr("stroke", "#F1ECE3")
        .attr("stroke-width", 1);

      // Average line
      gAvg.selectAll("*").remove();
      if (meanVal != null && !isNaN(meanVal)) {
        const ax = x(meanVal);
        gAvg.append("line")
          .attr("x1", ax).attr("x2", ax)
          .attr("y1", -4).attr("y2", innerH)
          .attr("stroke", "#4A4640")
          .attr("stroke-width", 1.5)
          .attr("stroke-dasharray", "4 3");

        gAvg.append("text")
          .attr("x", ax)
          .attr("y", -10)
          .attr("text-anchor", ax > innerW * 0.78 ? "end" : ax < innerW * 0.22 ? "start" : "middle")
          .attr("fill", "#3D3934")
          .attr("font-size", "11px")
          .attr("font-weight", "600")
          .text(`${scope === "us" ? "US" : "Global"} avg: ${meanVal.toFixed(2)}%`);
      }

      // Nodes
      const circleSel = gNodes.selectAll("circle.aei-art-node")
        .data(nodes, (d) => d.id);

      circleSel.join(
        (enter) => enter.append("circle")
          .attr("class", "aei-art-node")
          .attr("cx", (d) => d.x)
          .attr("cy", (d) => d.y)
          .attr("r", (d) => d.r),
        (update) => update
          .transition().duration(320)
          .attr("cx", (d) => d.x)
          .attr("cy", (d) => d.y)
          .attr("r", (d) => d.r),
        (exit) => exit.remove()
      );

      gNodes.selectAll("circle.aei-art-node")
        .attr("fill", (d) => window.AEI_CONFIG.getRegionColor(d.region, scope))
        .attr("fill-opacity", 0.88)
        .attr("stroke", (d) => {
          if (d.id === state.selectedId) return "#1E1C1A";
          if (d.id === state.compareId) return "#9E3B63";
          return "#FFFDF9";
        })
        .attr("stroke-width", (d) => (d.id === state.selectedId || d.id === state.compareId ? 2.4 : 1.1))
        .style("opacity", (d) => {
          if (state.hoveredId && state.hoveredId === d.id) return 1;
          return store.isActive(d.id) ? 1 : 0.18;
        })
        .on("mouseenter", (event, d) => {
          store.set({ hoveredId: d.id });
          const ratio = meanVal > 0 ? (d.val / meanVal) : null;
          const ratioStr = ratio != null ? `${ratio.toFixed(2)}× ${scope === "us" ? "US" : "global"} avg` : "";
          window.AEI_TOOLTIP.show(
            `<div style="font-weight:700;margin-bottom:3px;">${d.name} <span style="opacity:.65;font-weight:500;">(${d.region})</span></div>` +
            `<div style="font-size:12px;">${artMeta.label}: <strong>${d.val.toFixed(2)}%</strong></div>` +
            `<div style="font-size:11.5px;opacity:.82;margin-top:2px;">Rank #${d.rank} of ${nodes.length}${ratioStr ? " · " + ratioStr : ""}</div>`,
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

      // Labels for Top 4, Bottom 2, and selectedId / compareId
      const labelIds = new Set();
      nodes.slice(0, 4).forEach((d) => labelIds.add(d.id));
      nodes.slice(-2).forEach((d) => labelIds.add(d.id));
      if (state.selectedId) labelIds.add(state.selectedId);
      if (state.compareId) labelIds.add(state.compareId);

      const labelNodes = nodes.filter((d) => labelIds.has(d.id));

      const lblSel = gLabels.selectAll("text.aei-art-lbl")
        .data(labelNodes, (d) => d.id);

      lblSel.join(
        (enter) => enter.append("text").attr("class", "aei-art-lbl")
          .attr("font-size", "10.5px"),
        (update) => update,
        (exit) => exit.remove()
      )
        .attr("x", (d) => d.x)
        .attr("y", (d) => (d.y < centerY ? d.y - d.r - 4 : d.y + d.r + 11))
        .attr("text-anchor", (d) => (d.x > innerW - 45 ? "end" : d.x < 45 ? "start" : "middle"))
        .attr("font-weight", (d) => (d.id === state.selectedId || d.id === state.compareId ? "700" : "600"))
        .attr("fill", (d) => (d.id === state.selectedId ? "#1E1C1A" : "#3D3934"))
        .attr("stroke", "#FFFDF9")
        .attr("stroke-width", 2.5)
        .attr("paint-order", "stroke")
        .text((d) => {
          const shortName = scope === "us" ? d.abbr : (d.name.length > 13 ? d.id : d.name);
          const tag = d.id === state.selectedId ? "★ " : d.id === state.compareId ? "◇ " : "";
          return `${tag}${shortName} ${d.val.toFixed(1)}%`;
        });

      // Summary strip: Top 5 Specialists vs Lowest 5
      const top5 = nodes.slice(0, 5);
      const bot5 = nodes.slice(-5).reverse();

      summaryGrid.innerHTML = "";
      [
        { title: "Top 5 Specialists", list: top5 },
        { title: "Lowest 5", list: bot5 }
      ].forEach((sec) => {
        const card = document.createElement("div");
        card.className = "aei-art-sum-card";

        const h = document.createElement("div");
        h.className = "aei-art-sum-title";
        h.textContent = sec.title;
        card.appendChild(h);

        const chips = document.createElement("div");
        chips.className = "aei-art-chips";
        sec.list.forEach((d) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "aei-art-chip" + (d.id === state.selectedId ? " is-selected" : "");
          chip.innerHTML = `<span>${d.name}</span><span class="aei-art-chip-val">${d.val.toFixed(2)}%</span>`;
          chip.addEventListener("click", () => store.set({ selectedId: d.id }));
          chip.addEventListener("mouseenter", () => store.set({ hoveredId: d.id }));
          chip.addEventListener("mouseleave", () => store.set({ hoveredId: null }));
          chips.appendChild(chip);
        });
        card.appendChild(chips);
        summaryGrid.appendChild(card);
      });
    }

    function renderAll() {
      renderPills();
      renderBeeswarm();
    }

    const unsub = store.subscribe((state, changed) => {
      if (changed.has("init") || changed.has("scope") || changed.has("period") || changed.has("selectedArtifact")) {
        renderAll();
      } else if (changed.has("metric") || changed.has("selectedId") || changed.has("compareId") ||
                 changed.has("hoveredId") || changed.has("brushedIds") || changed.has("regionFilter")) {
        renderBeeswarm();
      }
    });

    if (store.data) renderAll();

    return () => {
      unsub();
    };
  }

  window.AEI_VIEWS = window.AEI_VIEWS || {};
  window.AEI_VIEWS.artifacts = { mount };
})();
