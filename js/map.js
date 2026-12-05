// Hero Interactive Dual Choropleth Map + Interactive Histogram-Brush Legend
// Exported to window.AEI_VIEWS.map = { mount }

(function () {
  const MAP_W = 960;
  const MAP_H = 500;
  const LEGEND_W = 960;
  const LEGEND_H = 86;

  // East Coast small states rendered in the right-side inset column in US view
  // Ordered geographically north-to-south for intuitive scanning
  const US_INSET_ABBRS = ["VT", "NH", "MA", "RI", "CT", "NJ", "DE", "MD", "DC"];
  const US_INSET_SET = new Set(US_INSET_ABBRS);

  // Microstates/city-states where we always render clickable point markers + optional label
  const LABELED_MICROSTATES = new Set(["SGP"]);

  const MAP_STYLE_ID = "aei-map-styles";
  function injectMapStyles() {
    if (document.getElementById(MAP_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = MAP_STYLE_ID;
    style.textContent = `
      @keyframes aeiFocusPulse {
        0% {
          transform: scale(0.85);
          opacity: 0.85;
        }
        70% {
          transform: scale(1.75);
          opacity: 0;
        }
        100% {
          transform: scale(1.75);
          opacity: 0;
        }
      }
      @keyframes aeiInsetPulse {
        0%, 100% {
          stroke-opacity: 0.9;
        }
        50% {
          stroke-opacity: 0.3;
        }
      }
      .aei-focus-pulse {
        transform-box: fill-box;
        transform-origin: center;
        animation: aeiFocusPulse 2.1s cubic-bezier(0.22, 1, 0.36, 1) infinite;
      }
      .aei-focus-inset-pulse {
        animation: aeiInsetPulse 1.8s ease-in-out infinite;
      }
      .aei-region-strip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        padding: 7px 10px 6px;
        border-top: 1px solid #EAE6DE;
        background: rgba(250, 248, 244, 0.72);
      }
      .aei-region-strip-label {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #8A847C;
        margin-right: 3px;
      }
      .aei-region-chip {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 9px;
        border-radius: 999px;
        border: 1px solid #DFD9CE;
        background: #FFFFFF;
        color: #4A4640;
        font-family: inherit;
        font-size: 11px;
        font-weight: 600;
        line-height: 1.25;
        cursor: pointer;
        transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
      }
      .aei-region-chip:hover {
        background: #F4F0E8;
        border-color: #C7BFAF;
        color: #1A1918;
      }
      .aei-region-chip.is-active {
        background: #1A1918;
        border-color: #1A1918;
        color: #FAF8F4;
        box-shadow: 0 1px 3px rgba(26, 25, 24, 0.16);
      }
      .aei-region-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        flex-shrink: 0;
      }
      .aei-region-chip.is-active .aei-region-dot {
        box-shadow: 0 0 0 1.5px rgba(250, 248, 244, 0.85);
      }
    `;
    document.head.appendChild(style);
  }

  function mount(store, { mapEl, legendEl }) {
    if (!mapEl || !legendEl) {
      throw new Error("AEI_VIEWS.map.mount requires { mapEl, legendEl }");
    }

    injectMapStyles();

    // Ensure mapEl can host floating controls
    if (getComputedStyle(mapEl).position === "static") {
      mapEl.style.position = "relative";
    }
    mapEl.innerHTML = "";
    legendEl.innerHTML = "";

    // =========================================================================
    // 1. MAP SVG + FLOATING CONTROLS
    // =========================================================================
    const mapSvg = d3
      .select(mapEl)
      .append("svg")
      .attr("class", "aei-map-svg")
      .attr("viewBox", `0 0 ${MAP_W} ${MAP_H}`)
      .attr("preserveAspectRatio", "xMidYMid meet")
      .style("width", "100%")
      .style("height", "auto")
      .style("display", "block")
      .style("user-select", "none");

    // Diagonal hatch for thin-sample geographies: paired dark + light strokes so
    // it reads on both pale and saturated fills.
    const hatchId = `aei-thin-hatch-${Math.random().toString(36).slice(2, 8)}`;
    const hatchPattern = mapSvg
      .append("defs")
      .append("pattern")
      .attr("id", hatchId)
      .attr("patternUnits", "userSpaceOnUse")
      .attr("width", 5)
      .attr("height", 5)
      .attr("patternTransform", "rotate(45)");
    hatchPattern
      .append("line")
      .attr("x1", 0.6).attr("y1", 0).attr("x2", 0.6).attr("y2", 5)
      .attr("stroke", "#1A1918").attr("stroke-opacity", 0.5).attr("stroke-width", 0.9);
    hatchPattern
      .append("line")
      .attr("x1", 1.6).attr("y1", 0).attr("x2", 1.6).attr("y2", 5)
      .attr("stroke", "#FFFFFF").attr("stroke-opacity", 0.55).attr("stroke-width", 0.9);
    const hatchFill = `url(#${hatchId})`;

    const zoomLayer = mapSvg.append("g").attr("class", "aei-map-zoom-layer");
    const worldLayer = zoomLayer.append("g").attr("class", "aei-world-layer");
    const usLayer = zoomLayer.append("g").attr("class", "aei-us-layer");

    // Inline Region Quick-Filter Strip directly below the map SVG (between map and legend)
    const regionStripEl = document.createElement("div");
    regionStripEl.className = "aei-region-strip";
    regionStripEl.setAttribute("role", "group");
    regionStripEl.setAttribute("aria-label", "Filter by region");
    mapEl.appendChild(regionStripEl);

    // Floating mini controls in top-right of mapEl
    const controls = d3
      .select(mapEl)
      .append("div")
      .attr("class", "aei-map-controls")
      .style("position", "absolute")
      .style("top", "10px")
      .style("right", "10px")
      .style("z-index", "5")
      .style("display", "flex")
      .style("align-items", "center")
      .style("gap", "4px")
      .style("background", "rgba(250, 248, 244, 0.92)")
      .style("backdrop-filter", "blur(6px)")
      .style("border", "1px solid #E2DDD4")
      .style("border-radius", "8px")
      .style("padding", "4px")
      .style("box-shadow", "0 2px 8px rgba(26, 25, 24, 0.08)");

    function styleControlBtn(sel) {
      return sel
        .style("appearance", "none")
        .style("border", "1px solid transparent")
        .style("background", "transparent")
        .style("color", "#1A1918")
        .style("font-family", "inherit")
        .style("font-size", "12px")
        .style("font-weight", "600")
        .style("line-height", "1")
        .style("padding", "5px 8px")
        .style("border-radius", "5px")
        .style("cursor", "pointer")
        .on("mouseenter", function () {
          d3.select(this).style("background", "#EAE6DE");
        })
        .on("mouseleave", function () {
          d3.select(this).style("background", "transparent");
        });
    }

    const btnZoomIn = styleControlBtn(
      controls.append("button").attr("type", "button").attr("title", "Zoom in").text("+")
    );
    const btnZoomOut = styleControlBtn(
      controls.append("button").attr("type", "button").attr("title", "Zoom out").text("−")
    );
    const btnReset = styleControlBtn(
      controls.append("button").attr("type", "button").attr("title", "Reset zoom").text("Reset")
    );

    controls
      .append("span")
      .style("width", "1px")
      .style("height", "16px")
      .style("background", "#E2DDD4")
      .style("margin", "0 2px");

    const btnScope = styleControlBtn(
      controls
        .append("button")
        .attr("type", "button")
        .attr("class", "aei-scope-jump-btn")
        .style("color", "#2B6CB0")
    );

    // D3 Zoom behavior
    const zoom = d3
      .zoom()
      .scaleExtent([1, 7])
      .translateExtent([
        [-120, -80],
        [MAP_W + 120, MAP_H + 80]
      ])
      .on("zoom", (event) => {
        zoomLayer.attr("transform", event.transform);
      });

    mapSvg.call(zoom).on("dblclick.zoom", null); // reserve double-click for USA -> US scope

    // Click empty ocean / non-feature space to clear active brush (without breaking zoom/pan drag)
    mapSvg.on("click", (event) => {
      if (event.defaultPrevented) return;
      if (store.state.brushedIds && store.state.brushedIds.size > 0) {
        store.clearBrush();
      }
    });

    btnZoomIn.on("click", () => {
      mapSvg.transition().duration(250).call(zoom.scaleBy, 1.5);
    });
    btnZoomOut.on("click", () => {
      mapSvg.transition().duration(250).call(zoom.scaleBy, 1 / 1.5);
    });
    btnReset.on("click", () => {
      mapSvg.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
    });
    btnScope.on("click", () => {
      const nextScope = store.state.scope === "world" ? "us" : "world";
      store.set({ scope: nextScope, activeStory: null });
    });

    // =========================================================================
    // 2. LEGEND SVG (HISTOGRAM + GRADIENT BAR + 1D BRUSH)
    // =========================================================================
    const legendSvg = d3
      .select(legendEl)
      .append("svg")
      .attr("class", "aei-legend-svg")
      .attr("viewBox", `0 0 ${LEGEND_W} ${LEGEND_H}`)
      .attr("preserveAspectRatio", "xMidYMid meet")
      .style("width", "100%")
      .style("height", "auto")
      .style("display", "block")
      .style("user-select", "none");

    const L_LEFT = 44;
    const L_RIGHT = LEGEND_W - 44;
    const L_WIDTH = L_RIGHT - L_LEFT;
    const HIST_TOP = 18;
    const HIST_H = 26;
    const BAR_TOP = 46;
    const BAR_H = 10;
    const AXIS_TOP = 57;

    const defs = legendSvg.append("defs");
    const gradId = `aei-legend-grad-${Math.random().toString(36).slice(2, 8)}`;
    const legendGrad = defs
      .append("linearGradient")
      .attr("id", gradId)
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "100%")
      .attr("y2", "0%");

    const legendTitle = legendSvg
      .append("text")
      .attr("x", L_LEFT)
      .attr("y", 12)
      .attr("font-size", "11px")
      .attr("font-weight", "600")
      .attr("fill", "#1A1918");

    const legendHint = legendSvg
      .append("text")
      .attr("x", L_RIGHT)
      .attr("y", 12)
      .attr("text-anchor", "end")
      .attr("font-size", "10.5px")
      .attr("fill", "#64605A")
      .text("Drag across the distribution to filter regions on the map & charts");

    const histG = legendSvg.append("g").attr("class", "aei-legend-hist");

    legendSvg
      .append("rect")
      .attr("class", "aei-legend-bar")
      .attr("x", L_LEFT)
      .attr("y", BAR_TOP)
      .attr("width", L_WIDTH)
      .attr("height", BAR_H)
      .attr("rx", 2)
      .attr("fill", `url(#${gradId})`)
      .attr("stroke", "#D6D0C4")
      .attr("stroke-width", 0.7);

    const ticksG = legendSvg.append("g").attr("class", "aei-legend-ticks");
    const baselineG = legendSvg.append("g").attr("class", "aei-legend-baseline");
    const brushG = legendSvg.append("g").attr("class", "aei-legend-brush");

    let currentLegendState = {
      xScale: null,
      items: [],
      metric: null,
      period: null,
      hasSelection: false
    };

    const brush = d3
      .brushX()
      .extent([
        [L_LEFT, HIST_TOP - 2],
        [L_RIGHT, BAR_TOP + BAR_H + 1]
      ])
      .on("brush end", (event) => {
        if (!event.sourceEvent) return;
        const sel = event.selection;
        if (!sel) {
          currentLegendState.hasSelection = false;
          if (store.state.brushSource === "map-legend") {
            store.clearBrush();
          }
          return;
        }
        currentLegendState.hasSelection = true;
        const [bx0, bx1] = sel;
        const { xScale, items, metric, period } = currentLegendState;
        if (!xScale) return;

        const matched = new Set();
        for (const item of items) {
          const v = AEI_CONFIG.getMetricValue(item, metric, period);
          if (v == null || isNaN(v)) continue;
          const px = xScale(v);
          if (px >= bx0 - 0.5 && px <= bx1 + 0.5) {
            matched.add(item.id);
          }
        }
        store.set({
          brushedIds: matched,
          brushSource: "map-legend"
        });
      });

    brushG.call(brush);
    brushG.selectAll(".selection").attr("fill", "#1A1918").attr("fill-opacity", 0.14).attr("stroke", "#1A1918").attr("stroke-width", 1);

    // =========================================================================
    // 3. GEOMETRY & PROJECTIONS (LAZILY BUILT ONCE TOPO IS READY)
    // =========================================================================
    let geometryReady = false;
    let worldProjection = null;
    let worldPath = null;
    let usProjection = null;
    let usPath = null;
    let usInsetMap = new Map(); // abbr -> { x, y, w, h, item }
    let worldFocusG = null;
    let usFocusG = null;
    let worldFeatureById = new Map();
    let usFeatureById = new Map();

    function ensureGeometry() {
      if (geometryReady || !store.topo.world || !store.topo.us) return;

      // --- WORLD ---
      const allCountries = topojson.feature(
        store.topo.world,
        store.topo.world.objects.countries
      ).features;
      // Exclude Antarctica ("010") so inhabited world fills frame generously
      const worldFeatures = allCountries.filter(
        (f) => String(f.id).padStart(3, "0") !== "010"
      );

      worldProjection = d3
        .geoNaturalEarth1()
        .fitExtent(
          [
            [12, 12],
            [MAP_W - 12, MAP_H - 12]
          ],
          { type: "FeatureCollection", features: worldFeatures }
        );
      worldPath = d3.geoPath(worldProjection);

      // Ocean sphere
      worldLayer
        .append("path")
        .datum({ type: "Sphere" })
        .attr("class", "aei-world-sphere")
        .attr("d", worldPath)
        .attr("fill", "#F2EFE8")
        .attr("stroke", "#E2DDD4")
        .attr("stroke-width", 0.8);

      // Graticule
      worldLayer
        .append("path")
        .datum(d3.geoGraticule10())
        .attr("class", "aei-world-graticule")
        .attr("d", worldPath)
        .attr("fill", "none")
        .attr("stroke", "#E8E3D9")
        .attr("stroke-width", 0.5);

      // Country polygons
      const countriesG = worldLayer.append("g").attr("class", "aei-world-countries");
      countriesG
        .selectAll("path.aei-country")
        .data(worldFeatures)
        .join("path")
        .attr("class", "aei-country")
        .attr("d", worldPath)
        .attr("data-id", (f) => {
          const item = store.getCountryByNum(f.id);
          if (item) worldFeatureById.set(item.id, f);
          return item ? item.id : "";
        });

      // Thin-sample hatch overlay (non-interactive, toggled per render)
      worldLayer
        .append("g")
        .attr("class", "aei-world-hatch")
        .style("pointer-events", "none")
        .selectAll("path.aei-hatch")
        .data(worldFeatures.filter((f) => store.getCountryByNum(f.id)))
        .join("path")
        .attr("class", "aei-hatch")
        .attr("d", worldPath)
        .attr("fill", hatchFill)
        .attr("stroke", "none")
        .attr("display", "none");

      // Microstate / city-state markers
      const microItems = store
        .getItems("world")
        .filter((d) => (!d.hasPolygon || d.isMicrostate) && Array.isArray(d.coords));

      const microG = worldLayer.append("g").attr("class", "aei-world-microstates");
      const microNodes = microG
        .selectAll("g.aei-microstate-group")
        .data(microItems, (d) => d.id)
        .join("g")
        .attr("class", "aei-microstate-group")
        .attr("data-id", (d) => d.id)
        .attr("transform", (d) => {
          const pt = worldProjection(d.coords);
          return pt ? `translate(${pt[0]},${pt[1]})` : "translate(-999,-999)";
        })
        .style("cursor", "pointer");

      microNodes
        .append("circle")
        .attr("class", "aei-microstate-dot")
        .attr("r", 6)
        .attr("stroke", "#FAF8F4")
        .attr("stroke-width", 1.5);

      microNodes
        .append("circle")
        .attr("class", "aei-microstate-hatch")
        .attr("r", 5.2)
        .attr("fill", hatchFill)
        .attr("display", "none")
        .style("pointer-events", "none");

      // Clean label + subtle leader for Singapore (SGP)
      microNodes
        .filter((d) => LABELED_MICROSTATES.has(d.id))
        .each(function () {
          const g = d3.select(this);
          g.append("line")
            .attr("x1", 5)
            .attr("y1", 3)
            .attr("x2", 14)
            .attr("y2", 9)
            .attr("stroke", "#1A1918")
            .attr("stroke-width", 0.9)
            .attr("opacity", 0.7);

          g.append("text")
            .attr("x", 16)
            .attr("y", 12)
            .attr("font-size", "9.5px")
            .attr("font-weight", "700")
            .attr("fill", "#1A1918")
            .style("paint-order", "stroke")
            .style("stroke", "#FAF8F4")
            .style("stroke-width", "3px")
            .style("stroke-linejoin", "round")
            .text("SGP");
        });

      worldFocusG = worldLayer
        .append("g")
        .attr("class", "aei-world-focus")
        .style("pointer-events", "none");

      // --- US STATES ---
      const allStates = topojson.feature(
        store.topo.us,
        store.topo.us.objects.states
      ).features;
      const usFeatures = allStates.filter((f) => Boolean(store.getStateByFips(f.id)));

      usProjection = d3
        .geoAlbersUsa()
        .fitExtent(
          [
            [14, 14],
            [790, 480]
          ],
          { type: "FeatureCollection", features: usFeatures }
        );
      usPath = d3.geoPath(usProjection);

      // Subtle background frame for the US East Coast inset column
      const insetColX = 815;
      const insetColW = 130;
      usLayer
        .append("rect")
        .attr("x", insetColX - 6)
        .attr("y", 14)
        .attr("width", insetColW + 12)
        .attr("height", 468)
        .attr("rx", 8)
        .attr("fill", "#F4F1EA")
        .attr("stroke", "#E5E0D5")
        .attr("stroke-width", 0.8);

      usLayer
        .append("text")
        .attr("x", insetColX + insetColW / 2)
        .attr("y", 31)
        .attr("text-anchor", "middle")
        .attr("font-size", "9.5px")
        .attr("font-weight", "700")
        .attr("letter-spacing", "0.06em")
        .attr("fill", "#64605A")
        .text("EAST COAST INSET");

      // Connector lines from small East Coast states to their inset tiles
      const connectorsG = usLayer.append("g").attr("class", "aei-us-connectors");

      // State polygons
      const statesG = usLayer.append("g").attr("class", "aei-us-states");
      statesG
        .selectAll("path.aei-state")
        .data(usFeatures)
        .join("path")
        .attr("class", "aei-state")
        .attr("d", usPath)
        .attr("data-id", (f) => {
          const item = store.getStateByFips(f.id);
          if (item) usFeatureById.set(item.id, f);
          return item ? item.id : "";
        })
        .style("cursor", "pointer");

      usLayer
        .append("g")
        .attr("class", "aei-us-hatch")
        .style("pointer-events", "none")
        .selectAll("path.aei-hatch")
        .data(usFeatures)
        .join("path")
        .attr("class", "aei-hatch")
        .attr("d", usPath)
        .attr("fill", hatchFill)
        .attr("stroke", "none")
        .attr("display", "none");

      // Centroid labels for larger states (skipping the 9 East Coast inset states)
      const stateLabelsG = usLayer
        .append("g")
        .attr("class", "aei-us-labels")
        .style("pointer-events", "none");

      stateLabelsG
        .selectAll("text.aei-state-label")
        .data(
          usFeatures.filter((f) => {
            const item = store.getStateByFips(f.id);
            if (!item || US_INSET_SET.has(item.abbr)) return false;
            const c = usPath.centroid(f);
            return c && !isNaN(c[0]) && !isNaN(c[1]);
          })
        )
        .join("text")
        .attr("class", "aei-state-label")
        .attr("x", (f) => {
          const item = store.getStateByFips(f.id);
          const c = usPath.centroid(f);
          if (item?.abbr === "FL") return c[0] + 8;
          if (item?.abbr === "LA") return c[0] - 5;
          if (item?.abbr === "MI") return c[0] + 6;
          return c[0];
        })
        .attr("y", (f) => {
          const item = store.getStateByFips(f.id);
          const c = usPath.centroid(f);
          if (item?.abbr === "MI") return c[1] + 10;
          return c[1] + 3;
        })
        .attr("text-anchor", "middle")
        .attr("font-size", "9.5px")
        .attr("font-weight", "600")
        .attr("fill", "#1A1918")
        .style("paint-order", "stroke")
        .style("stroke", "rgba(250, 248, 244, 0.85)")
        .style("stroke-width", "2.5px")
        .style("stroke-linejoin", "round")
        .text((f) => store.getStateByFips(f.id).abbr);

      // East Coast Small-State Inset Tiles
      const stateByAbbr = new Map(store.getItems("us").map((s) => [s.abbr, s]));
      const featureByAbbr = new Map(
        usFeatures
          .map((f) => [store.getStateByFips(f.id)?.abbr, f])
          .filter(([abbr]) => Boolean(abbr))
      );

      const tileY0 = 42;
      const tileStep = 48;
      const tileH = 38;

      const insetTilesG = usLayer.append("g").attr("class", "aei-us-inset-tiles");
      US_INSET_ABBRS.forEach((abbr, idx) => {
        const item = stateByAbbr.get(abbr);
        if (!item) return;
        const y = tileY0 + idx * tileStep;
        usInsetMap.set(abbr, { x: insetColX, y, w: insetColW, h: tileH, item });

        // Thin connector line if polygon centroid is available
        const feat = featureByAbbr.get(abbr);
        if (feat) {
          const c = usPath.centroid(feat);
          if (c && !isNaN(c[0]) && !isNaN(c[1])) {
            connectorsG
              .append("line")
              .attr("class", "aei-inset-connector")
              .attr("data-id", item.id)
              .attr("x1", c[0])
              .attr("y1", c[1])
              .attr("x2", insetColX)
              .attr("y2", y + tileH / 2)
              .attr("stroke", "#C8C2B8")
              .attr("stroke-width", 0.8)
              .attr("stroke-dasharray", "2,2")
              .attr("opacity", 0.75);
          }
        }

        const tileG = insetTilesG
          .append("g")
          .attr("class", "aei-inset-tile")
          .attr("data-id", item.id)
          .datum(item)
          .attr("transform", `translate(${insetColX}, ${y})`)
          .style("cursor", "pointer");

        tileG
          .append("rect")
          .attr("class", "aei-inset-rect")
          .attr("width", insetColW)
          .attr("height", tileH)
          .attr("rx", 6);

        tileG
          .append("rect")
          .attr("class", "aei-inset-hatch")
          .attr("width", insetColW)
          .attr("height", tileH)
          .attr("rx", 6)
          .attr("fill", hatchFill)
          .attr("display", "none")
          .style("pointer-events", "none");

        tileG
          .append("text")
          .attr("class", "aei-inset-abbr")
          .attr("x", 10)
          .attr("y", 16)
          .attr("font-size", "11.5px")
          .attr("font-weight", "700")
          .text(abbr === "DC" ? "D.C." : abbr);

        tileG
          .append("text")
          .attr("class", "aei-inset-name")
          .attr("x", 10)
          .attr("y", 29)
          .attr("font-size", "9px")
          .text(item.name === "District of Columbia" ? "District of Col." : item.name);

        tileG
          .append("text")
          .attr("class", "aei-inset-val")
          .attr("x", insetColW - 9)
          .attr("y", 22)
          .attr("text-anchor", "end")
          .attr("font-size", "11px")
          .attr("font-weight", "700");
      });

      usFocusG = usLayer
        .append("g")
        .attr("class", "aei-us-focus")
        .style("pointer-events", "none");

      geometryReady = true;
    }

    // =========================================================================
    // 4. TOOLTIP & RANKING HELPERS
    // =========================================================================
    function computeRankMap(items, metric, period) {
      const scored = [];
      for (const item of items) {
        const v = AEI_CONFIG.getMetricValue(item, metric, period);
        if (v != null && !isNaN(v)) {
          scored.push({ id: item.id, v });
        }
      }
      scored.sort((a, b) => b.v - a.v);
      const map = new Map();
      scored.forEach((entry, idx) => {
        map.set(entry.id, { rank: idx + 1, total: scored.length });
      });
      return map;
    }

    function buildTooltipHtml(item, fallbackName, state, rankMap) {
      const { scope, metric, period } = state;
      const catalog = store.data?.artifact_catalog;
      if (!item) {
        return `
          <div style="min-width:190px;">
            <div style="font-weight:700;font-size:13px;color:#1A1918;margin-bottom:3px;">${fallbackName || "Unknown Region"}</div>
            <div style="font-size:11.5px;color:#64605A;">No published data (below sample floor)</div>
          </div>
        `;
      }

      const meta = AEI_CONFIG.getMetricMeta(metric, catalog);
      const regionColor = AEI_CONFIG.getRegionColor(item.region, scope);
      const val = AEI_CONFIG.getMetricValue(item, metric, period);
      const valStr = AEI_CONFIG.formatMetricValue(val, metric, period, catalog);

      const deltaVal = AEI_CONFIG.getMetricValue(item, metric, "delta");
      const deltaStr = AEI_CONFIG.formatMetricValue(deltaVal, metric, "delta", catalog);

      const rankInfo = rankMap.get(item.id);
      const rankStr = rankInfo ? `#${rankInfo.rank} of ${rankInfo.total}` : "—";

      const extraHint = item.id === "USA" && scope === "world" ? " · Double-click for US States" : "";

      return `
        <div style="min-width:215px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
            <span style="font-weight:700;font-size:13px;color:#1A1918;">${item.name}</span>
            <span style="font-size:10px;font-weight:600;padding:2px 6px;border-radius:999px;background:${regionColor}18;color:${regionColor};white-space:nowrap;">${item.region}</span>
          </div>
          <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:4px 0;">
            <span style="font-size:11px;color:#64605A;">${meta.shortLabel}</span>
            <span style="font-size:14px;font-weight:700;color:#1A1918;">${valStr}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:11px;color:#64605A;margin-bottom:6px;">
            <span>Rank: <strong style="color:#1A1918;">${rankStr}</strong></span>
            <span>Apr → May: <strong style="color:${deltaVal > 0 ? "#1D7874" : deltaVal < 0 ? "#C85A32" : "#1A1918"};">${deltaStr}</strong></span>
          </div>
          ${sampleTooltipLine(item, period)}
          <div style="font-size:10px;color:#8A847C;border-top:1px solid #EAE6DE;padding-top:4px;">
            Click to inspect · Shift-click to compare${extraHint}
          </div>
        </div>
      `;
    }

    function sampleTooltipLine(item, period) {
      const info = AEI_CONFIG.getSampleInfo(item, period);
      if (!info.tier) return "";
      const color = info.tier === "thin" ? "#C85A32" : info.tier === "moderate" ? "#9C6B21" : "#1D7874";
      const shareStr = period === "delta" && info.share == null
        ? "no April data"
        : `${AEI_CONFIG.formatSampleShare(info.share)} of sampled conversations`;
      return `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:10.5px;color:#64605A;margin-bottom:6px;">
            <span>Sample: ${shareStr}</span>
            <span style="font-weight:700;color:${color};white-space:nowrap;">${info.tierMeta.short}</span>
          </div>`;
    }

    function contrastTextColor(bgColor) {
      const c = d3.color(bgColor);
      if (!c) return "#1A1918";
      const rgb = c.rgb();
      // Relative luminance
      const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
      return lum < 0.54 ? "#FAF8F4" : "#1A1918";
    }

    // =========================================================================
    // 5. RENDER MAP & LINKED STATES
    // =========================================================================
    let lastRenderedScope = null;

    function renderMap(state, changed) {
      ensureGeometry();
      if (!geometryReady) return;

      const { scope, metric, period, selectedId, compareId, hoveredId } = state;
      const items = store.getItems(scope);
      const catalog = store.data?.artifact_catalog;
      const colorInfo = AEI_CONFIG.buildColorScale(items, metric, period, catalog);
      const rankMap = computeRankMap(items, metric, period);

      // Update floating scope toggle label
      btnScope.text(scope === "world" ? "Zoom to US States →" : "← Back to World");

      // Toggle visibility & reset zoom on scope switch
      const scopeChanged = lastRenderedScope !== scope;
      if (scopeChanged) {
        worldLayer.style("display", scope === "world" ? null : "none");
        usLayer.style("display", scope === "us" ? null : "none");
        mapSvg.call(zoom.transform, d3.zoomIdentity);
        lastRenderedScope = scope;
      }

      const animateFill =
        !scopeChanged &&
        (changed.has("metric") || changed.has("period") || changed.has("activeStory"));

      const isHatched = (item) =>
        Boolean(item) && state.showSample !== false && AEI_CONFIG.isThinSample(item, period);

      const fillForItem = (item) => {
        if (!item) return "#EAE6DE";
        const v = AEI_CONFIG.getMetricValue(item, metric, period);
        if (v == null || isNaN(v)) return "#EAE6DE";
        return colorInfo.scale(v);
      };

      const strokeStyle = (id, defaultStroke, defaultWidth) => {
        if (id && id === selectedId) {
          return { stroke: "#1A1918", width: 2.2, dash: null };
        }
        if (id && id === compareId) {
          return { stroke: "#C85A32", width: 2, dash: "4,2" };
        }
        if (id && id === hoveredId) {
          return { stroke: "#1A1918", width: 1.8, dash: null };
        }
        return { stroke: defaultStroke, width: defaultWidth, dash: null };
      };

      const bindEvents = (sel, getItemFn, getFallbackNameFn) => {
        sel
          .on("mouseenter", function (event, d) {
            const item = getItemFn(d);
            if (item) {
              store.set({ hoveredId: item.id });
            }
            window.AEI_TOOLTIP.show(
              buildTooltipHtml(item, getFallbackNameFn(d), store.state, rankMap),
              event
            );
          })
          .on("mousemove", (event) => {
            window.AEI_TOOLTIP.move(event);
          })
          .on("mouseleave", () => {
            if (store.state.hoveredId != null) {
              store.set({ hoveredId: null });
            }
            window.AEI_TOOLTIP.hide();
          })
          .on("click", (event, d) => {
            const item = getItemFn(d);
            if (!item) return;
            event.stopPropagation();
            if (event.shiftKey) {
              store.set({ compareId: item.id, activeStory: null });
            } else {
              store.set({ selectedId: item.id, activeStory: null });
            }
          });
      };

      if (scope === "world") {
        const countries = worldLayer.selectAll("path.aei-country");
        bindEvents(
          countries,
          (f) => store.getCountryByNum(f.id),
          (f) => f.properties?.name || "Region"
        );

        // Double-click USA to switch to US States view
        countries.on("dblclick", (event, f) => {
          const item = store.getCountryByNum(f.id);
          if (item && item.id === "USA") {
            event.stopPropagation();
            store.set({ scope: "us", activeStory: null });
          }
        });

        const fillTarget = animateFill ? countries.transition().duration(350) : countries;
        fillTarget.attr("fill", (f) => fillForItem(store.getCountryByNum(f.id)));

        countries
          .style("cursor", (f) => (store.getCountryByNum(f.id) ? "pointer" : "default"))
          .attr("opacity", (f) => {
            const item = store.getCountryByNum(f.id);
            if (!item) return 1;
            return store.isActive(item.id) ? 1 : 0.18;
          })
          .each(function (f) {
            const item = store.getCountryByNum(f.id);
            const id = item ? item.id : null;
            const st = strokeStyle(id, "#FAF8F4", 0.6);
            d3.select(this)
              .attr("stroke", st.stroke)
              .attr("stroke-width", st.width)
              .attr("stroke-dasharray", st.dash);
          });

        // Raise hovered, compare, selected polygons in order so selected is always on top
        countries
          .filter((f) => {
            const id = store.getCountryByNum(f.id)?.id;
            return id && (id === hoveredId || id === compareId || id === selectedId);
          })
          .sort((a, b) => {
            const rank = (f) => {
              const id = store.getCountryByNum(f.id)?.id;
              if (id === selectedId) return 3;
              if (id === compareId) return 2;
              if (id === hoveredId) return 1;
              return 0;
            };
            return rank(a) - rank(b);
          })
          .raise();

        // Microstate markers
        const microGroups = worldLayer.selectAll("g.aei-microstate-group");
        bindEvents(
          microGroups,
          (d) => d,
          (d) => d.name
        );

        const microDots = microGroups.select("circle.aei-microstate-dot");
        const dotFillTarget = animateFill ? microDots.transition().duration(350) : microDots;
        dotFillTarget.attr("fill", (d) => fillForItem(d));

        microGroups
          .attr("opacity", (d) => (store.isActive(d.id) ? 1 : 0.18))
          .each(function (d) {
            const st = strokeStyle(d.id, "#FAF8F4", 1.5);
            d3.select(this)
              .select("circle.aei-microstate-dot")
              .attr("stroke", st.stroke)
              .attr("stroke-width", st.width)
              .attr("stroke-dasharray", st.dash);
          });

        microGroups
          .filter((d) => d.id === hoveredId || d.id === compareId || d.id === selectedId)
          .raise();

        // Thin-sample hatching
        worldLayer
          .selectAll("g.aei-world-hatch path.aei-hatch")
          .attr("display", (f) => (isHatched(store.getCountryByNum(f.id)) ? null : "none"))
          .attr("opacity", (f) => {
            const item = store.getCountryByNum(f.id);
            return item && store.isActive(item.id) ? 1 : 0.25;
          });
        microGroups
          .select("circle.aei-microstate-hatch")
          .attr("display", (d) => (isHatched(d) ? null : "none"));
      } else {
        // US STATES VIEW
        const states = usLayer.selectAll("path.aei-state");
        bindEvents(
          states,
          (f) => store.getStateByFips(f.id),
          (f) => f.properties?.name || "State"
        );

        const stateFillTarget = animateFill ? states.transition().duration(350) : states;
        stateFillTarget.attr("fill", (f) => fillForItem(store.getStateByFips(f.id)));

        states
          .attr("opacity", (f) => {
            const item = store.getStateByFips(f.id);
            return item && !store.isActive(item.id) ? 0.18 : 1;
          })
          .each(function (f) {
            const item = store.getStateByFips(f.id);
            const id = item ? item.id : null;
            const st = strokeStyle(id, "#FAF8F4", 0.8);
            d3.select(this)
              .attr("stroke", st.stroke)
              .attr("stroke-width", st.width)
              .attr("stroke-dasharray", st.dash);
          });

        states
          .filter((f) => {
            const id = store.getStateByFips(f.id)?.id;
            return id && (id === hoveredId || id === compareId || id === selectedId);
          })
          .sort((a, b) => {
            const rank = (f) => {
              const id = store.getStateByFips(f.id)?.id;
              if (id === selectedId) return 3;
              if (id === compareId) return 2;
              if (id === hoveredId) return 1;
              return 0;
            };
            return rank(a) - rank(b);
          })
          .raise();

        // Thin-sample hatching
        usLayer
          .selectAll("g.aei-us-hatch path.aei-hatch")
          .attr("display", (f) => (isHatched(store.getStateByFips(f.id)) ? null : "none"))
          .attr("opacity", (f) => {
            const item = store.getStateByFips(f.id);
            return item && store.isActive(item.id) ? 1 : 0.25;
          });
        usLayer
          .selectAll("g.aei-inset-tile")
          .select("rect.aei-inset-hatch")
          .attr("display", (d) => (isHatched(d) ? null : "none"));

        // Update state abbreviation label contrast & brush opacity
        usLayer.selectAll("text.aei-state-label").each(function (f) {
          const item = store.getStateByFips(f.id);
          const bg = fillForItem(item);
          const fg = contrastTextColor(bg);
          d3.select(this)
            .attr("fill", fg)
            .attr("opacity", item && !store.isActive(item.id) ? 0.22 : 0.9);
        });

        // East Coast Inset Tiles
        const tiles = usLayer.selectAll("g.aei-inset-tile");
        bindEvents(
          tiles,
          (d) => d,
          (d) => d.name
        );

        tiles.each(function (d) {
          const g = d3.select(this);
          const bg = fillForItem(d);
          const fg = contrastTextColor(bg);
          const st = strokeStyle(d.id, "#FAF8F4", 1);
          const val = AEI_CONFIG.getMetricValue(d, metric, period);
          const valStr = AEI_CONFIG.formatMetricValue(val, metric, period, catalog);

          g.attr("opacity", store.isActive(d.id) ? 1 : 0.18);

          const rect = g.select("rect.aei-inset-rect");
          (animateFill ? rect.transition().duration(350) : rect).attr("fill", bg);
          rect
            .attr("stroke", st.stroke)
            .attr("stroke-width", st.width)
            .attr("stroke-dasharray", st.dash);

          g.select("text.aei-inset-abbr").attr("fill", fg);
          g.select("text.aei-inset-name").attr("fill", fg).attr("opacity", 0.85);
          g.select("text.aei-inset-val").attr("fill", fg).text(valStr);
        });

        // Highlight connector lines on hover/select/compare
        usLayer.selectAll("line.aei-inset-connector").each(function () {
          const el = d3.select(this);
          const id = el.attr("data-id");
          const isFocus = id === selectedId || id === compareId || id === hoveredId;
          el.attr("stroke", id === compareId ? "#C85A32" : isFocus ? "#1A1918" : "#C8C2B8")
            .attr("stroke-width", isFocus ? 1.4 : 0.8)
            .attr("opacity", isFocus ? 0.95 : store.isActive(id) ? 0.65 : 0.15);
        });
      }

      renderFocusRing(state);
    }

    function renderFocusRing(state) {
      if (!geometryReady) return;
      const { scope, selectedId } = state;
      worldFocusG.selectAll("*").remove();
      usFocusG.selectAll("*").remove();
      if (!selectedId) return;

      const selectedItem = store.getItem(selectedId, scope);
      if (!selectedItem) return;

      if (scope === "world") {
        let pt = null;
        if (Array.isArray(selectedItem.coords)) {
          pt = worldProjection(selectedItem.coords);
        } else {
          const feat = worldFeatureById.get(selectedId);
          if (feat) {
            const c = worldPath.centroid(feat);
            if (c && !isNaN(c[0]) && !isNaN(c[1])) pt = c;
          }
        }
        if (!pt || isNaN(pt[0]) || isNaN(pt[1])) return;

        const isMicro = !selectedItem.hasPolygon || selectedItem.isMicrostate;
        const g = worldFocusG.append("g").attr("transform", `translate(${pt[0]}, ${pt[1]})`);

        // Expanding animated pulse halo
        g.append("circle")
          .attr("class", "aei-focus-pulse")
          .attr("r", isMicro ? 11 : 10)
          .attr("fill", "none")
          .attr("stroke", "#C85A32")
          .attr("stroke-width", isMicro ? 2 : 1.6);

        // Crisp double-ring around microstates (or subtle target ring for larger countries)
        g.append("circle")
          .attr("r", isMicro ? 10.5 : 7.5)
          .attr("fill", "none")
          .attr("stroke", "#FAF8F4")
          .attr("stroke-width", 2.4)
          .attr("opacity", 0.9);

        g.append("circle")
          .attr("r", isMicro ? 10.5 : 7.5)
          .attr("fill", "none")
          .attr("stroke", "#1A1918")
          .attr("stroke-width", 1.3);
      } else {
        // US View: highlight state centroid and/or East Coast inset tile
        const feat = usFeatureById.get(selectedId);
        if (feat) {
          const c = usPath.centroid(feat);
          if (c && !isNaN(c[0]) && !isNaN(c[1])) {
            let cx = c[0];
            let cy = c[1];
            if (selectedItem.abbr === "FL") cx += 8;
            if (selectedItem.abbr === "LA") cx -= 5;
            if (selectedItem.abbr === "MI") {
              cx += 6;
              cy += 10;
            }
            const g = usFocusG.append("g").attr("transform", `translate(${cx}, ${cy})`);
            g.append("circle")
              .attr("class", "aei-focus-pulse")
              .attr("r", 12)
              .attr("fill", "none")
              .attr("stroke", "#C85A32")
              .attr("stroke-width", 1.8);
            g.append("circle")
              .attr("r", 10)
              .attr("fill", "none")
              .attr("stroke", "#1A1918")
              .attr("stroke-width", 1.2)
              .attr("opacity", 0.7);
          }
        }

        const insetBox = usInsetMap.get(selectedItem.abbr);
        if (insetBox) {
          usFocusG
            .append("rect")
            .attr("class", "aei-focus-inset-pulse")
            .attr("x", insetBox.x - 3)
            .attr("y", insetBox.y - 3)
            .attr("width", insetBox.w + 6)
            .attr("height", insetBox.h + 6)
            .attr("rx", 8)
            .attr("fill", "none")
            .attr("stroke", "#C85A32")
            .attr("stroke-width", 2);
        }
      }
    }

    function renderRegionStrip(state) {
      const { scope, regionFilter } = state;
      const regions =
        scope === "us"
          ? ["Northeast", "Midwest", "South", "West"]
          : Object.keys(AEI_CONFIG.WORLD_REGION_COLORS);

      const allBtn = `<button type="button" class="aei-region-chip${!regionFilter ? " is-active" : ""}" data-region="">All</button>`;
      const regionBtns = regions
        .map((reg) => {
          const color = AEI_CONFIG.getRegionColor(reg, scope);
          const active = regionFilter === reg ? " is-active" : "";
          return `<button type="button" class="aei-region-chip${active}" data-region="${reg}" title="Isolate ${reg}"><span class="aei-region-dot" style="background:${color};"></span><span>${reg}</span></button>`;
        })
        .join("");

      regionStripEl.innerHTML = `<span class="aei-region-strip-label">Region</span>${allBtn}${regionBtns}`;

      regionStripEl.querySelectorAll(".aei-region-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          const reg = btn.getAttribute("data-region");
          if (!reg) {
            store.set({ regionFilter: null });
          } else {
            store.set({
              regionFilter: reg === store.state.regionFilter ? null : reg
            });
          }
        });
      });
    }

    // =========================================================================
    // 6. RENDER INTERACTIVE HISTOGRAM + BRUSH LEGEND
    // =========================================================================
    function renderLegend(state) {
      if (!store.data) return;
      const { scope, metric, period, brushSource } = state;
      const items = store.getItems(scope);
      const catalog = store.data.artifact_catalog;
      const colorInfo = AEI_CONFIG.buildColorScale(items, metric, period, catalog);
      const { scale, domain, isLog } = colorInfo;

      legendTitle.text(
        `${colorInfo.meta.label}${period === "delta" ? " · Apr → May Change" : ""}`
      );

      // Build matching xScale in the same mathematical space as the color scale
      let xScale;
      if (isLog) {
        xScale = d3.scaleLog().domain(domain).range([L_LEFT, L_RIGHT]).clamp(true);
      } else if (colorInfo.meta.scaleType === "sqrt" && period !== "delta") {
        xScale = d3.scaleSqrt().domain(domain).range([L_LEFT, L_RIGHT]).clamp(true);
      } else {
        xScale = d3.scaleLinear().domain(domain).range([L_LEFT, L_RIGHT]).clamp(true);
      }

      currentLegendState.xScale = xScale;
      currentLegendState.items = items;
      currentLegendState.metric = metric;
      currentLegendState.period = period;

      // Update gradient stops (32 samples across pixel range)
      const numStops = 32;
      const stops = d3.range(numStops + 1).map((i) => {
        const t = i / numStops;
        const px = L_LEFT + t * L_WIDTH;
        const val = xScale.invert(px);
        return { offset: `${(t * 100).toFixed(1)}%`, color: scale(val) };
      });

      legendGrad
        .selectAll("stop")
        .data(stops)
        .join("stop")
        .attr("offset", (d) => d.offset)
        .attr("stop-color", (d) => d.color);

      // Build 30 equal-width pixel bins so histogram aligns 1:1 with gradient & brush
      const numBins = 30;
      const binW = L_WIDTH / numBins;
      const bins = Array.from({ length: numBins }, (_, i) => ({
        i,
        x0: L_LEFT + i * binW,
        x1: L_LEFT + (i + 1) * binW,
        count: 0,
        activeCount: 0
      }));

      for (const item of items) {
        const v = AEI_CONFIG.getMetricValue(item, metric, period);
        if (v == null || isNaN(v)) continue;
        const px = xScale(v);
        const idx = Math.min(numBins - 1, Math.max(0, Math.floor((px - L_LEFT) / binW)));
        bins[idx].count += 1;
        if (store.isActive(item.id)) {
          bins[idx].activeCount += 1;
        }
      }

      const maxCount = Math.max(1, d3.max(bins, (b) => b.count) || 1);
      const yScale = d3.scaleLinear().domain([0, maxCount]).range([0, HIST_H]);

      const bars = histG.selectAll("rect.aei-hist-bar").data(bins, (b) => b.i);
      bars
        .join("rect")
        .attr("class", "aei-hist-bar")
        .attr("x", (b) => b.x0 + 0.75)
        .attr("width", Math.max(1, binW - 1.5))
        .attr("rx", 1)
        .attr("y", (b) => BAR_TOP - 1 - yScale(b.count))
        .attr("height", (b) => yScale(b.count))
        .attr("fill", (b) => scale(xScale.invert((b.x0 + b.x1) / 2)))
        .attr("opacity", (b) => (b.count === 0 ? 0 : b.activeCount > 0 ? 0.88 : 0.22));

      // Ticks along the bottom of the color bar
      const tickVals = isLog
        ? xScale.ticks(5).filter((t) => t >= domain[0] && t <= domain[1])
        : xScale.ticks(6);

      ticksG.selectAll("*").remove();
      const tickNodes = ticksG
        .selectAll("g.aei-legend-tick")
        .data(tickVals)
        .join("g")
        .attr("class", "aei-legend-tick")
        .attr("transform", (t) => `translate(${xScale(t)}, ${AXIS_TOP})`);

      tickNodes
        .append("line")
        .attr("y1", 0)
        .attr("y2", 4)
        .attr("stroke", "#8A847C")
        .attr("stroke-width", 0.8);

      tickNodes
        .append("text")
        .attr("y", 14)
        .attr("text-anchor", "middle")
        .attr("font-size", "10px")
        .attr("fill", "#64605A")
        .text((t) => AEI_CONFIG.formatMetricValue(t, metric, period, catalog));

      // Baseline marker triangle (Global or US baseline)
      baselineG.selectAll("*").remove();
      const baseline = store.getBaseline(scope);
      const baseVal = AEI_CONFIG.getMetricValue(baseline, metric, period);
      if (baseVal != null && !isNaN(baseVal)) {
        const bx = xScale(baseVal);
        const labelPrefix = scope === "us" ? "US" : "Global";
        const baseLabel = `${labelPrefix}: ${AEI_CONFIG.formatMetricValue(
          baseVal,
          metric,
          period,
          catalog
        )}`;

        baselineG
          .append("path")
          .attr("d", `M ${bx} ${BAR_TOP - 1} L ${bx - 4.5} ${BAR_TOP - 8} L ${bx + 4.5} ${BAR_TOP - 8} Z`)
          .attr("fill", "#1A1918");

        const anchor = bx > L_RIGHT - 70 ? "end" : bx < L_LEFT + 70 ? "start" : "middle";
        baselineG
          .append("text")
          .attr("x", bx)
          .attr("y", BAR_TOP - 10)
          .attr("text-anchor", anchor)
          .attr("font-size", "9.5px")
          .attr("font-weight", "700")
          .attr("fill", "#1A1918")
          .style("paint-order", "stroke")
          .style("stroke", "#FAF8F4")
          .style("stroke-width", "3px")
          .text(baseLabel);
      }

      // Clear visual brush if another chart owns the brush or brush was cleared externally
      if (
        currentLegendState.hasSelection &&
        (brushSource !== "map-legend" || state.brushedIds.size === 0)
      ) {
        currentLegendState.hasSelection = false;
        brushG.call(brush.move, null);
      }
    }

    // Sample-size legend line (hatching key + toggle)
    const sampleNoteEl = document.createElement("div");
    sampleNoteEl.className = "atlas-sample-note";
    legendEl.appendChild(sampleNoteEl);

    function renderSampleNote(state) {
      const items = store.getItems(state.scope);
      const thin = items.filter((d) => AEI_CONFIG.isThinSample(d, state.period)).length;
      const noun = state.scope === "us" ? "states" : "countries";
      const on = state.showSample !== false;
      const basis = state.period === "delta" ? " in either month" : "";
      sampleNoteEl.innerHTML = `
        <span class="sample-key-swatch${on ? "" : " is-off"}" aria-hidden="true"></span>
        <span class="sample-note-text"><strong>Hatched = thin sample:</strong> under 0.1% of all sampled conversations${basis} (${thin} of ${items.length} ${noun}). Extreme values there can be noise.</span>
        <button type="button" class="sample-toggle" aria-pressed="${on}">${on ? "Hide hatching" : "Show hatching"}</button>
      `;
      sampleNoteEl.querySelector(".sample-toggle").addEventListener("click", () => {
        store.set({ showSample: !(store.state.showSample !== false) });
      });
    }

    // Live Top 5 / Bottom 5 Ranked Strip directly below legend
    const rankingsEl = document.createElement("div");
    rankingsEl.className = "atlas-rankings-strip";
    legendEl.appendChild(rankingsEl);

    function renderRankings(state) {
      const { scope, metric, period, selectedId } = state;
      const items = store.getItems(scope);
      const catalog = store.data?.artifact_catalog;
      const valid = items
        .map((d) => ({ item: d, val: AEI_CONFIG.getMetricValue(d, metric, period) }))
        .filter((x) => x.val != null && !isNaN(x.val))
        .sort((a, b) => b.val - a.val);

      if (!valid.length) {
        rankingsEl.innerHTML = "";
        return;
      }

      const top5 = valid.slice(0, 5);
      const bottom5 = valid.slice(-5).reverse();
      const total = valid.length;
      const topLabel = period === "delta" ? "Biggest Risers (Apr → May)" : "Highest 5";
      const botLabel = period === "delta" ? "Biggest Drops (Apr → May)" : "Lowest 5";

      const chipHtml = (entry, rank, isLow) => {
        const d = entry.item;
        const label = scope === "us" ? d.abbr : d.name;
        const valStr = AEI_CONFIG.formatMetricValue(entry.val, metric, period, catalog);
        const selCls = d.id === selectedId ? " is-selected" : "";
        const lowCls = isLow ? " is-low" : "";
        const thin = state.showSample !== false && AEI_CONFIG.isThinSample(d, period);
        const thinCls = thin ? " is-thin" : "";
        const thinNote = thin ? " · thin sample, treat with caution" : "";
        return `<button type="button" class="rank-chip${selCls}${lowCls}${thinCls}" data-id="${d.id}" title="${d.name}: ${valStr}${thinNote} (Click to inspect · Shift-click to compare)">
          <span class="rank-chip-num">#${rank}</span>
          <span>${label}</span>${thin ? `<span class="rank-chip-thin" aria-label="thin sample"></span>` : ""}
          <span class="rank-chip-val">${valStr}</span>
        </button>`;
      };

      rankingsEl.innerHTML = `
        <div>
          <div class="rankings-col-title">${topLabel}</div>
          <div class="rankings-chips">${top5.map((e, i) => chipHtml(e, i + 1, false)).join("")}</div>
        </div>
        <div>
          <div class="rankings-col-title">${botLabel}</div>
          <div class="rankings-chips">${bottom5.map((e, i) => chipHtml(e, total - i, true)).join("")}</div>
        </div>
      `;

      rankingsEl.querySelectorAll(".rank-chip").forEach((btn) => {
        const id = btn.dataset.id;
        btn.addEventListener("click", (evt) => {
          if (evt.shiftKey && id !== store.state.selectedId) {
            store.set({ compareId: id });
          } else {
            store.set({ selectedId: id, activeStory: null });
          }
        });
        btn.addEventListener("mouseenter", () => store.set({ hoveredId: id }));
        btn.addEventListener("mouseleave", () => {
          if (store.state.hoveredId === id) store.set({ hoveredId: null });
        });
      });
    }

    // =========================================================================
    // 7. STORE SUBSCRIPTION & INITIAL RENDER
    // =========================================================================
    const unsubscribe = store.subscribe((state, changed) => {
      if (!store.data || !store.topo.world || !store.topo.us) return;
      renderMap(state, changed);
      renderLegend(state);
      if (!changed || changed.size !== 1 || !changed.has("hoveredId")) {
        renderRegionStrip(state);
        renderSampleNote(state);
        renderRankings(state);
      }
    });

    if (store.data && store.topo.world && store.topo.us) {
      renderMap(store.state, new Set(["init"]));
      renderRegionStrip(store.state);
      renderLegend(store.state);
      renderSampleNote(store.state);
      renderRankings(store.state);
    }

    return {
      destroy() {
        unsubscribe();
      }
    };
  }

  window.AEI_VIEWS = window.AEI_VIEWS || {};
  window.AEI_VIEWS.map = { mount };
})();
