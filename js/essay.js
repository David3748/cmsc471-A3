// "The Automation Paradox" — scroll-driven visual essay that opens the atlas.
// One sticky SVG morphs from a world choropleth into the adoption × automation
// scatter, then layers on sample size before handing off to the explorer.
// Attached to window.AEI_VIEWS.essay = { mount }

(function () {
  "use strict";

  // Each step's graphic state. Step copy lives in index.html (.essay-step[data-step]).
  const STEPS = [
    { mode: "map", metric: "aui", labels: ["AUS", "TZA", "USA"] },
    { mode: "map", metric: "auto", labels: ["NOR", "ZWE"] },
    { mode: "scatter", scope: "world", y: "auto", trend: "all", labels: ["AUS", "TZA", "USA"] },
    { mode: "scatter", scope: "world", y: "auto", trend: "all", labels: ["NOR", "ZWE"], focus: ["NOR", "ZWE"] },
    { mode: "scatter", scope: "world", y: "auto", trend: "all", sample: true, labels: ["ZWE", "MNG", "UGA", "USA", "IND"] },
    { mode: "scatter", scope: "world", y: "auto", trend: "robust", sample: true, hideThin: true, labels: ["IND", "NOR", "USA", "KEN"] },
    { mode: "scatter", scope: "us", y: "auto", trend: "robust", sample: true, hideThin: true, labels: ["US-DC", "US-SC", "US-CA", "US-FL", "US-NY"] },
    { mode: "scatter", scope: "world", y: "speedup", trend: "robust", sample: true, labels: ["ZWE", "NOR", "IND", "USA"] }
  ];

  const INK = "#1A1918";
  const MUTED = "#64605A";
  const TEAL = "#1D7874";
  const SAMPLE_FILL = "#6B7F8E"; // neutral: in sample steps size, not color, carries the message
  const THIN_STROKE = "#8C867E";

  const fmtR = (r) => (r < 0 ? `−${Math.abs(r).toFixed(2)}` : r.toFixed(2));

  function pearson(points, xf, yf) {
    const n = points.length;
    if (n < 3) return null;
    const xs = points.map(xf);
    const ys = points.map(yf);
    const mx = d3.mean(xs);
    const my = d3.mean(ys);
    let sxy = 0;
    let sxx = 0;
    let syy = 0;
    for (let i = 0; i < n; i++) {
      sxy += (xs[i] - mx) * (ys[i] - my);
      sxx += (xs[i] - mx) ** 2;
      syy += (ys[i] - my) ** 2;
    }
    if (!sxx || !syy) return null;
    const slope = sxy / sxx;
    return { n, r: sxy / Math.sqrt(sxx * syy), slope, intercept: my - slope * mx };
  }

  function mount(store, rootEl) {
    if (!rootEl || !store.data || !store.topo.world) return;
    const cfg = window.AEI_CONFIG;
    const graphicEl = rootEl.querySelector(".essay-graphic");
    const steps = Array.from(rootEl.querySelectorAll(".essay-step"));
    if (!graphicEl || !steps.length) return;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const DUR = reduceMotion ? 0 : 750;

    // ---------- Data ----------
    const toPoint = (item, scope) => {
      const m = item.m2026_05 || {};
      const sample = cfg.getSampleInfo(item, "m2026_05");
      return {
        id: item.id,
        scope,
        item,
        name: item.name,
        short: scope === "us" ? (item.abbr === "DC" ? "D.C." : item.name) : item.name,
        aui: m.aui,
        auto: m.auto,
        speedup: m.speedup,
        share: sample.share || 0.005,
        tier: sample.tier,
        thin: sample.tier === "thin"
      };
    };
    const world = store.data.countries
      .filter((d) => d.m2026_05?.aui > 0 && d.m2026_05?.auto != null)
      .map((d) => toPoint(d, "world"));
    const us = store.data.states
      .filter((d) => d.m2026_05?.aui > 0 && d.m2026_05?.auto != null)
      .map((d) => toPoint(d, "us"));
    const worldById = new Map(world.map((p) => [p.id, p]));

    const aui = cfg.buildColorScale(store.data.countries, "aui", "m2026_05");
    const auto = cfg.buildColorScale(store.data.countries, "auto", "m2026_05");

    const worldFeatures = topojson
      .feature(store.topo.world, store.topo.world.objects.countries)
      .features.filter((f) => String(f.id).padStart(3, "0") !== "010");

    // ---------- DOM ----------
    graphicEl.innerHTML = "";
    const svg = d3
      .select(graphicEl)
      .append("svg")
      .attr("class", "essay-svg")
      .attr("role", "img");
    const mapG = svg.append("g").attr("class", "essay-map");
    const sphere = mapG.append("path").attr("class", "essay-sphere");
    const countryPaths = mapG
      .selectAll("path.essay-country")
      .data(worldFeatures)
      .join("path")
      .attr("class", "essay-country")
      .each(function (f) {
        f.__item = store.getCountryByNum(f.id);
      });

    const axesG = svg.append("g").attr("class", "essay-axes").attr("opacity", 0);
    const xAxisG = axesG.append("g").attr("class", "essay-axis essay-axis-x");
    const yAxisG = axesG.append("g").attr("class", "essay-axis essay-axis-y");
    const refG = axesG.append("g").attr("class", "essay-ref");
    const xTitle = axesG.append("text").attr("class", "essay-axis-title").attr("text-anchor", "middle");
    const yTitle = axesG.append("text").attr("class", "essay-axis-title").attr("text-anchor", "start");
    const trendAll = svg.append("line").attr("class", "essay-trend essay-trend-all").attr("opacity", 0);
    const trendRobust = svg.append("line").attr("class", "essay-trend essay-trend-robust").attr("opacity", 0);
    const dotsG = svg.append("g").attr("class", "essay-dots");
    const labelsG = svg.append("g").attr("class", "essay-labels");

    const overlay = d3.select(graphicEl).append("div").attr("class", "essay-overlay");
    const legendEl = overlay.append("div").attr("class", "essay-legend");
    const badgeEl = overlay.append("div").attr("class", "essay-badge");
    const counterEl = d3.select(graphicEl).append("div").attr("class", "essay-counter").attr("aria-hidden", "true");

    let W = 0;
    let H = 0;
    let projection = null;
    let path = null;
    let current = -1;
    const centroid = new Map();

    function layout() {
      const rect = graphicEl.getBoundingClientRect();
      W = Math.max(280, Math.round(rect.width));
      H = Math.max(260, Math.round(rect.height));
      svg.attr("width", W).attr("height", H).attr("viewBox", `0 0 ${W} ${H}`);
      const narrow = W < 560;
      const topPad = narrow ? 64 : 70;
      projection = d3.geoNaturalEarth1().fitExtent(
        [
          [8, topPad],
          [W - 8, H - 10]
        ],
        { type: "FeatureCollection", features: worldFeatures }
      );
      path = d3.geoPath(projection);
      sphere.attr("d", path({ type: "Sphere" }));
      countryPaths.attr("d", path);
      centroid.clear();
      worldFeatures.forEach((f) => {
        if (f.__item) centroid.set(f.__item.id, path.centroid(f));
      });
      world.forEach((p) => {
        if (!centroid.has(p.id) || isNaN(centroid.get(p.id)[0])) {
          centroid.set(p.id, projection(p.item.coords || [0, 0]));
        }
      });
    }

    function scatterFrame(step, overlayH) {
      const narrow = W < 560;
      const m = { top: Math.max(narrow ? 84 : 96, overlayH + (narrow ? 34 : 40)), right: narrow ? 14 : 28, bottom: narrow ? 40 : 48, left: narrow ? 38 : 56 };
      const isUs = step.scope === "us";
      const xDomain = isUs ? [0.2, 4.2] : [0.05, 8];
      let yDomain;
      if (step.y === "speedup") yDomain = [4, 13.5];
      else yDomain = isUs ? [44.5, 55] : [40, 59];
      const x = d3.scaleLog().domain(xDomain).range([m.left, W - m.right]);
      const y = d3.scaleLinear().domain(yDomain).range([H - m.bottom, m.top]);
      return { m, x, y, isUs };
    }

    function setLegend(step, points, stats) {
      const isMap = step.mode === "map";
      let html = "";
      if (isMap) {
        const info = step.metric === "aui" ? aui : auto;
        const stops = d3.range(0, 1.0001, 0.1).map((t) => {
          const [lo, hi] = info.domain;
          const v = info.isLog ? lo * Math.pow(hi / lo, t) : lo + (hi - lo) * t;
          return `${info.scale(v)} ${Math.round(t * 100)}%`;
        });
        const labels =
          step.metric === "aui"
            ? ["Less use per person", "More"]
            : ["Works with AI", "Hands off tasks"];
        html = `<div class="essay-legend-title">${step.metric === "aui" ? "Claude use per working-age person" : "Share of conversations that are automation"}</div>
          <div class="essay-ramp" style="background:linear-gradient(90deg, ${stops.join(",")})"></div>
          <div class="essay-ramp-labels"><span>${labels[0]}</span><span>${labels[1]}</span></div>
          <div class="essay-legend-foot">Gray: no published data</div>`;
      } else {
        const unit = step.scope === "us" ? "state" : "country";
        html = `<div class="essay-legend-title">Each dot is a ${unit}</div>`;
        if (step.sample) {
          html += `<div class="essay-legend-rows">
            <span class="essay-legend-row">
              <svg width="30" height="20" aria-hidden="true"><circle cx="5" cy="13" r="3" fill="${SAMPLE_FILL}" fill-opacity="0.8"/><circle cx="20" cy="10" r="8.5" fill="${SAMPLE_FILL}" fill-opacity="0.8"/></svg>
              <span>Area = share of all sampled conversations</span></span>
            <span class="essay-legend-row">
              <svg width="18" height="20" aria-hidden="true"><circle cx="9" cy="10" r="6.5" fill="#FFFFFF" stroke="${THIN_STROKE}" stroke-width="1.3" stroke-dasharray="2.2,1.6"/></svg>
              <span>Hollow = thin sample (&lt; 0.1% each)</span></span></div>`;
        } else {
          html += `<div class="essay-legend-row"><span class="essay-legend-swatch" style="background:linear-gradient(90deg, ${auto.scale(42)}, ${auto.scale(50)}, ${auto.scale(58)})"></span><span>Color = automation share, as on the map</span></div>`;
        }
      }
      legendEl.html(html);

      if (!isMap && stats) {
        const unit = step.scope === "us" ? "states" : "countries";
        const rows = [];
        if (stats.all && (step.trend === "all" || step.trend === "both" || !step.hideThin)) {
          rows.push(`<div class="essay-badge-row${step.trend === "robust" ? " is-faint" : ""}"><span class="essay-badge-key is-all"></span>All ${stats.all.n} ${unit}: <strong>r = ${fmtR(stats.all.r)}</strong></div>`);
        }
        if (stats.robust && (step.trend === "robust" || step.trend === "both")) {
          rows.push(`<div class="essay-badge-row"><span class="essay-badge-key is-robust"></span>Without thin samples (${stats.robust.n}): <strong>r = ${fmtR(stats.robust.r)}</strong></div>`);
        }
        badgeEl.html(rows.join("")).style("display", rows.length ? null : "none");
      } else {
        badgeEl.style("display", "none");
      }
    }

    function describe(step) {
      if (step.mode === "map") {
        return step.metric === "aui"
          ? "World map shaded by Claude use per working-age person; Australia, Singapore and Switzerland darkest, much of Africa lightest."
          : "World map shaded by automation share; Sub-Saharan Africa leans toward automation, Northern Europe toward augmentation.";
      }
      const what = step.y === "speedup" ? "estimated speedup" : "automation share";
      return `Scatter plot of ${step.scope === "us" ? "US states" : "countries"}: usage per person on a log scale against ${what}, with a downward-sloping trend line.`;
    }

    function render(index, animate) {
      const step = STEPS[index];
      if (!step || !W) return;
      const t = (sel) => (animate && DUR ? sel.transition().duration(DUR).ease(d3.easeCubicInOut) : sel);
      svg.attr("aria-label", describe(step));
      counterEl.text(`${index + 1} / ${STEPS.length}`);

      const isMap = step.mode === "map";
      const yKey = step.y || "auto";
      const pts = step.scope === "us" && !isMap ? us : world;
      const fitStats = (subset) => pearson(subset, (p) => Math.log10(p.aui), (p) => p[yKey]);
      const stats = isMap ? null : { all: fitStats(pts), robust: fitStats(pts.filter((p) => !p.thin)) };
      setLegend(step, pts, stats);
      const overlayH = overlay.node().getBoundingClientRect().height;
      const frame = isMap ? null : scatterFrame(step, overlayH);

      // Map layer
      t(mapG).attr("opacity", isMap ? 1 : 0);
      mapG.style("pointer-events", isMap ? null : "none");
      if (isMap) {
        const info = step.metric === "aui" ? aui : auto;
        t(countryPaths).attr("fill", (f) => {
          const v = f.__item?.m2026_05?.[step.metric];
          return v == null ? "#E6E1D6" : info.scale(v);
        });
      }

      // Points on screen this step
      const focus = new Set(step.focus || []);
      const rScale = d3
        .scaleSqrt()
        .domain([0, d3.max(pts, (p) => p.share)])
        .range([W < 560 ? 2.8 : 3.4, W < 560 ? 15 : 22]);

      const pos = (p) => {
        if (isMap) return centroid.get(p.id) || [W / 2, H / 2];
        return [frame.x(p.aui), frame.y(p[yKey])];
      };
      const radius = (p) => {
        if (isMap) return p.item.hasPolygon && !p.item.isMicrostate ? 0 : 3.2;
        if (step.sample) return rScale(p.share);
        return W < 560 ? 4 : 5.2;
      };
      const fill = (p) => {
        if (isMap) return (step.metric === "aui" ? aui : auto).scale(p.item.m2026_05[step.metric]);
        if (step.sample) return p.thin ? "#FFFFFF" : SAMPLE_FILL;
        return auto.scale(p.auto);
      };
      const stroke = (p) => {
        if (step.sample && p.thin) return THIN_STROKE;
        if (isMap || step.sample) return "#FFFFFF";
        return d3.color(fill(p)).darker(0.9).formatHex();
      };
      const opacity = (p) => {
        if (step.hideThin && p.thin) return 0.12;
        if (focus.size && !focus.has(p.id)) return 0.28;
        return step.sample && p.thin ? 0.95 : 0.92;
      };

      const dots = dotsG.selectAll("circle.essay-dot").data(pts, (p) => `${p.scope}:${p.id}`);
      dots
        .exit()
        .interrupt()
        .call((e) => t(e).attr("r", 0).attr("opacity", 0).remove());
      const entered = dots
        .enter()
        .append("circle")
        .attr("class", "essay-dot")
        .attr("cx", (p) => pos(p)[0])
        .attr("cy", (p) => pos(p)[1])
        .attr("r", 0)
        .attr("opacity", 0)
        .on("mouseenter", (event, p) => {
          const s = cfg.formatSampleShare(p.share);
          window.AEI_TOOLTIP.show(
            `<div style="font-weight:700;margin-bottom:3px">${p.name}</div>
             <div style="font-size:11.5px;display:grid;grid-template-columns:auto auto;gap:2px 10px">
               <span>Use per person</span><strong>${p.aui.toFixed(2)}×</strong>
               <span>Automation</span><strong>${p.auto.toFixed(1)}%</strong>
               <span>Speedup</span><strong>${p.speedup != null ? p.speedup.toFixed(1) + "×" : "—"}</strong>
               <span>Sample</span><strong style="color:${p.thin ? "#C85A32" : INK}">${s} · ${cfg.SAMPLE_TIERS[p.tier].short}</strong>
             </div>`,
            event
          );
        })
        .on("mousemove", (event) => window.AEI_TOOLTIP.move(event))
        .on("mouseleave", () => window.AEI_TOOLTIP.hide());
      const merged = entered.merge(dots);
      merged
        .attr("fill-opacity", (p) => (step.sample ? (p.thin ? 0.6 : 0.78) : 1))
        .attr("stroke-dasharray", (p) => (step.sample && p.thin ? "2.2,1.6" : null))
        .attr("stroke-width", (p) => (step.sample && p.thin ? 1.3 : 0.9))
        .style("pointer-events", isMap ? "none" : null);
      t(merged)
        .attr("cx", (p) => pos(p)[0])
        .attr("cy", (p) => pos(p)[1])
        .attr("r", radius)
        .attr("fill", fill)
        .attr("stroke", stroke)
        .attr("opacity", opacity);
      // Draw bigger dots first so small ones stay hoverable
      merged.sort((a, b) => b.share - a.share);

      // Axes
      if (!isMap) {
        const { x, y, m } = frame;
        const xTicks = (frame.isUs ? [0.25, 0.5, 1, 2, 4] : [0.1, 0.25, 0.5, 1, 2, 5]).filter(
          (v) => v >= x.domain()[0] && v <= x.domain()[1]
        );
        t(xAxisG.attr("transform", `translate(0,${H - m.bottom})`)).call(
          d3.axisBottom(x).tickValues(xTicks).tickFormat((d) => `${d}×`).tickSize(-(H - m.bottom - m.top)).tickPadding(7)
        );
        t(yAxisG.attr("transform", `translate(${m.left},0)`)).call(
          d3
            .axisLeft(y)
            .ticks(W < 560 ? 5 : 6)
            .tickFormat((d) => (yKey === "speedup" ? `${d}×` : `${d}%`))
            .tickSize(-(W - m.left - m.right))
            .tickPadding(6)
        );
        xTitle
          .attr("x", m.left + (W - m.left - m.right) / 2)
          .attr("y", H - 6)
          .text("Claude use per working-age person (log scale) →");
        yTitle
          .attr("x", m.left - (W < 560 ? 30 : 46))
          .attr("y", m.top - 14)
          .text(yKey === "speedup" ? "↑ Estimated speedup on the task" : "↑ Share of conversations that are automation");

        const refs = [];
        if (x.domain()[0] < 1 && x.domain()[1] > 1) {
          refs.push({ id: "x1", x1: x(1), x2: x(1), y1: m.top, y2: H - m.bottom, label: "average", lx: x(1) + 4, ly: H - m.bottom - 6 });
        }
        if (yKey === "auto") {
          refs.push({ id: "y50", x1: m.left, x2: W - m.right, y1: y(50), y2: y(50), label: "50%", lx: W - m.right - 4, ly: y(50) - 5, anchor: "end" });
        }
        refG
          .selectAll("g.essay-ref-item")
          .data(refs, (d) => d.id)
          .join((enter) => {
            const g = enter.append("g").attr("class", "essay-ref-item");
            g.append("line");
            g.append("text");
            return g;
          })
          .each(function (d) {
            const g = d3.select(this);
            t(g.select("line")).attr("x1", d.x1).attr("x2", d.x2).attr("y1", d.y1).attr("y2", d.y2);
            t(g.select("text")).attr("x", d.lx).attr("y", d.ly);
            g.select("text").attr("text-anchor", d.anchor || "start").text(d.label);
          });

        // Trend lines (OLS on log10 x)
        const lineFor = (s, sel, visible, faint) => {
          if (!s) return t(sel).attr("opacity", 0);
          const [x0, x1] = x.domain();
          const lx0 = Math.max(x0, d3.min(pts, (p) => p.aui));
          const lx1 = Math.min(x1, d3.max(pts, (p) => p.aui));
          const ya = s.slope * Math.log10(lx0) + s.intercept;
          const yb = s.slope * Math.log10(lx1) + s.intercept;
          t(sel)
            .attr("x1", x(lx0))
            .attr("x2", x(lx1))
            .attr("y1", y(ya))
            .attr("y2", y(yb))
            .attr("opacity", visible ? (faint ? 0.35 : 0.85) : 0);
        };
        const showAll = step.trend === "all" || step.trend === "both" || (step.trend === "robust" && !step.hideThin);
        lineFor(stats.all, trendAll, showAll, step.trend === "robust");
        lineFor(stats.robust, trendRobust, step.trend === "robust" || step.trend === "both", false);
      } else {
        t(trendAll).attr("opacity", 0);
        t(trendRobust).attr("opacity", 0);
      }
      t(axesG).attr("opacity", isMap ? 0 : 1);

      // Labels
      const byId = step.scope === "us" && !isMap ? new Map(us.map((p) => [p.id, p])) : worldById;
      const labelData = (step.labels || [])
        .map((id) => byId.get(id))
        .filter(Boolean)
        .map((p) => {
          const [px, py] = pos(p);
          const rr = isMap ? 4 : radius(p);
          const val =
            isMap && step.metric === "aui"
              ? `${p.aui.toFixed(2)}×`
              : isMap || yKey === "auto"
                ? `${p.auto.toFixed(1)}%`
                : `${p.speedup.toFixed(1)}×`;
          const right = px < W * 0.62;
          return { id: `${p.scope}:${p.id}`, p, x: px + (right ? rr + 5 : -rr - 5), y: py - rr - 2, anchor: right ? "start" : "end", text: p.short, val };
        });
      // Nudge overlapping labels apart vertically
      labelData.sort((a, b) => a.y - b.y);
      for (let i = 1; i < labelData.length; i++) {
        for (let j = 0; j < i; j++) {
          const a = labelData[j];
          const b = labelData[i];
          if (Math.abs(a.x - b.x) < 110 && Math.abs(a.y - b.y) < 26) b.y = a.y + 26;
        }
      }
      const labels = labelsG.selectAll("g.essay-label").data(labelData, (d) => d.id);
      labels.exit().remove();
      const lEnter = labels.enter().append("g").attr("class", "essay-label").attr("opacity", 0);
      lEnter.append("text").attr("class", "essay-label-name");
      lEnter.append("text").attr("class", "essay-label-val").attr("dy", "1.15em");
      const lMerged = lEnter.merge(labels);
      lMerged.select(".essay-label-name").attr("text-anchor", (d) => d.anchor).text((d) => d.text);
      lMerged.select(".essay-label-val").attr("text-anchor", (d) => d.anchor).text((d) => d.val);
      t(lMerged).attr("transform", (d) => `translate(${d.x},${d.y})`).attr("opacity", 1);
      lMerged.selectAll("text").attr("x", 0);

    }

    function activate(index, animate = true) {
      if (index === current) return;
      current = index;
      steps.forEach((el, i) => el.classList.toggle("is-active", i === index));
      render(index, animate);
    }

    layout();
    activate(0, false);

    // Step trigger: the step whose card crosses the trigger line becomes active.
    const triggerLine = () => (window.innerWidth <= 860 ? 0.8 : 0.55);
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const line = window.innerHeight * triggerLine();
        let idx = 0;
        steps.forEach((el, i) => {
          const card = el.querySelector(".essay-card") || el;
          if (card.getBoundingClientRect().top < line) idx = i;
        });
        activate(idx);
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    let resizeTimer = null;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const rect = graphicEl.getBoundingClientRect();
        if (Math.round(rect.width) === W && Math.round(rect.height) === H) return;
        layout();
        render(current, false);
      }, 120);
    });
    ro.observe(graphicEl);
  }

  window.AEI_VIEWS = window.AEI_VIEWS || {};
  window.AEI_VIEWS.essay = { mount };
})();
