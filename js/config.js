// Shared configuration, metric definitions, color scales, and guided stories
// Global namespace attached to window.AEI_CONFIG (no bundler required for GitHub Pages)

(function () {
  const WORLD_REGION_COLORS = {
    "Europe": "#2B6CB0",
    "Americas": "#C85A32",
    "Asia-Pacific": "#1D7874",
    "MENA": "#B7791F",
    "Sub-Saharan Africa": "#7B3F8C",
    "Europe & Central Asia": "#5A7D9A"
  };

  const US_REGION_COLORS = {
    "Northeast": "#2B6CB0",
    "West": "#1D7874",
    "South": "#C85A32",
    "Midwest": "#9C6B21"
  };

  const ARTIFACT_GROUP_COLORS = {
    "Code & Tech": "#1D7874",
    "Writing": "#C85A32",
    "Analysis": "#2B6CB0",
    "Learning": "#7B3F8C",
    "Strategy": "#B7791F",
    "Creative": "#C0486E"
  };

  // Core metric definitions for map, scatter, legend, and dossier
  const METRICS = {
    aui: {
      id: "aui",
      label: "Per-Capita Usage Index (AUI)",
      shortLabel: "Usage Index (AUI)",
      group: "Adoption",
      unit: "×",
      scaleType: "log",
      interpolator: (t) => d3.interpolateYlGnBu(0.08 + t * 0.88),
      deltaInterpolator: (t) => d3.interpolateRdBu(t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(2)}×`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(2)}×`),
      description: "Share of Claude usage divided by working-age (15–64) population share. 1.00× equals proportional usage."
    },
    usage_pct: {
      id: "usage_pct",
      label: "Share of Total Usage (%)",
      shortLabel: "Usage Share",
      group: "Adoption",
      unit: "%",
      scaleType: "sqrt",
      interpolator: (t) => d3.interpolateBlues(0.08 + t * 0.88),
      deltaInterpolator: (t) => d3.interpolateRdBu(t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(2)}%`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(2)} pp`),
      description: "Percentage of global usage (for countries) or US usage (for states)."
    },
    auto: {
      id: "auto",
      label: "Automation Share (%)",
      shortLabel: "Automation %",
      group: "Collaboration",
      unit: "%",
      scaleType: "diverging",
      center: 50,
      interpolator: (t) => d3.interpolatePuOr(0.1 + t * 0.8), // purple = augmentation, orange = automation
      deltaInterpolator: (t) => d3.interpolatePRGn(1 - t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(1)}%`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(1)} pp`),
      description: "Share of conversations classified as Automation (directive + feedback loop) rather than Augmentation. Above 50% tilts automated."
    },
    aug: {
      id: "aug",
      label: "Augmentation Share (%)",
      shortLabel: "Augmentation %",
      group: "Collaboration",
      unit: "%",
      scaleType: "linear",
      interpolator: (t) => d3.interpolateGnBu(0.1 + t * 0.85),
      deltaInterpolator: (t) => d3.interpolateRdBu(t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(1)}%`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(1)} pp`),
      description: "Share of conversations classified as Augmentation (task iteration, learning, validation)."
    },
    speedup: {
      id: "speedup",
      label: "Estimated Speedup (×)",
      shortLabel: "Speedup Ratio",
      group: "Time & Skill",
      unit: "×",
      scaleType: "linear",
      interpolator: (t) => d3.interpolateYlOrRd(0.08 + t * 0.86),
      deltaInterpolator: (t) => d3.interpolateRdBu(t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(1)}×`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(2)}×`),
      description: "Ratio of estimated human-only task time (hours × 60) to human-with-AI completion time (minutes)."
    },
    coursework: {
      id: "coursework",
      label: "Coursework Share (%)",
      shortLabel: "Coursework %",
      group: "Use Case",
      unit: "%",
      scaleType: "linear",
      interpolator: (t) => d3.interpolateBuPu(0.08 + t * 0.88),
      deltaInterpolator: (t) => d3.interpolateRdBu(t), // red = drop, blue = rise
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(1)}%`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(1)} pp`),
      description: "Share of conversations tied to academic coursework — revealing global university semester & exam calendars."
    },
    work: {
      id: "work",
      label: "Work Share (%)",
      shortLabel: "Work %",
      group: "Use Case",
      unit: "%",
      scaleType: "linear",
      interpolator: (t) => d3.interpolatePuBu(0.1 + t * 0.86),
      deltaInterpolator: (t) => d3.interpolateRdBu(t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(1)}%`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(1)} pp`),
      description: "Share of conversations classified as professional work."
    },
    personal: {
      id: "personal",
      label: "Personal Share (%)",
      shortLabel: "Personal %",
      group: "Use Case",
      unit: "%",
      scaleType: "linear",
      interpolator: (t) => d3.interpolateOranges(0.08 + t * 0.84),
      deltaInterpolator: (t) => d3.interpolateRdBu(t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(1)}%`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(1)} pp`),
      description: "Share of conversations classified as everyday personal use."
    },
    autonomy: {
      id: "autonomy",
      label: "AI Autonomy (1–5)",
      shortLabel: "AI Autonomy",
      group: "Collaboration",
      unit: "",
      scaleType: "linear",
      interpolator: (t) => d3.interpolateOrRd(0.1 + t * 0.85),
      deltaInterpolator: (t) => d3.interpolateRdBu(t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(2)} / 5`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(2)}`),
      description: "Mean degree of AI autonomy granted during task completion on a 1 (minimal) to 5 (full delegation) scale."
    },
    ai_edu: {
      id: "ai_edu",
      label: "AI Education Level (yrs)",
      shortLabel: "AI Edu Years",
      group: "Time & Skill",
      unit: "yrs",
      scaleType: "linear",
      interpolator: (t) => d3.interpolateViridis(0.15 + t * 0.8),
      deltaInterpolator: (t) => d3.interpolateRdBu(t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(1)} yrs`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(2)} yrs`),
      description: "Estimated equivalent years of education demonstrated by Claude's output."
    },
    edu_gap: {
      id: "edu_gap",
      label: "Education Lift (AI − Human)",
      shortLabel: "Edu Lift",
      group: "Time & Skill",
      unit: "yrs",
      scaleType: "linear",
      interpolator: (t) => d3.interpolateYlGn(0.1 + t * 0.85),
      deltaInterpolator: (t) => d3.interpolateRdBu(t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(2)} yrs`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(2)} yrs`),
      description: "Difference between AI education years demonstrated and human education years required for the prompt."
    },
    human_hrs: {
      id: "human_hrs",
      label: "Human-Only Task Hours",
      shortLabel: "Human-Only Hrs",
      group: "Time & Skill",
      unit: "hrs",
      scaleType: "linear",
      interpolator: (t) => d3.interpolateYlOrBr(0.1 + t * 0.84),
      deltaInterpolator: (t) => d3.interpolateRdBu(t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(2)} hrs`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(2)} hrs`),
      description: "Mean estimated hours a human would take to finish the task without AI assistance."
    },
    human_only: {
      id: "human_only",
      label: "Human-Only Ability (%)",
      shortLabel: "Human-Only %",
      group: "Time & Skill",
      unit: "%",
      scaleType: "linear",
      interpolator: (t) => d3.interpolateTeal ? d3.interpolateGnBu(0.1 + t * 0.85) : d3.interpolateGnBu(0.1 + t * 0.85),
      deltaInterpolator: (t) => d3.interpolateRdBu(t),
      format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(1)}%`),
      formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(1)} pp`),
      description: "Share of tasks judged completable by a human without AI assistance."
    }
  };

  // Guided stories that orchestrate the entire interactive canvas
  const STORY_PRESETS = [
    {
      id: "global-divide",
      pill: "1. The 90× Adoption Divide",
      scope: "world",
      period: "m2026_05",
      metric: "aui",
      selectedId: "AUS",
      compareId: "USA",
      scatterX: "aui",
      scatterY: "auto",
      caption: "Per-capita Claude usage spans a 90× gap — led by Australia (6.40×), Singapore (5.81×), and Switzerland (5.02×), down to Tanzania (0.07×) and Mozambique (0.08×)."
    },
    {
      id: "automation-paradox",
      pill: "2. The Automation Paradox",
      scope: "world",
      period: "m2026_05",
      metric: "auto",
      selectedId: "NOR",
      compareId: "ZWE",
      scatterX: "aui",
      scatterY: "auto",
      caption: "Surprisingly, higher-adoption countries automate LESS (r = −0.73). Norway (41.3% auto) leans heavily into iterative augmentation, while Zimbabwe (57.6%) and Uganda (56.0%) delegate full tasks."
    },
    {
      id: "semester-pulse",
      pill: "3. The Semester Pulse (Apr → May)",
      scope: "us",
      period: "delta",
      metric: "coursework",
      selectedId: "US-IN",
      compareId: "US-WA",
      scatterX: "aui",
      scatterY: "coursework",
      caption: "Between April and May 2026, semester-system states plunged in coursework share (Indiana −10.1 pp, Alabama −9.5 pp, Michigan −9.1 pp), while quarter-system Pacific states (WA +0.1 pp, OR −0.1 pp) held steady."
    },
    {
      id: "speedup-leverage",
      pill: "4. 12× Speedup Leverage",
      scope: "world",
      period: "m2026_05",
      metric: "speedup",
      selectedId: "ZWE",
      compareId: "NOR",
      scatterX: "aui",
      scatterY: "speedup",
      caption: "Lower-adoption regions report the largest time compression (r = −0.81): Zimbabwe compresses 6.72-hour tasks to 32 min (12.5× speedup), versus 5.2× in Norway (3.86 hrs → 44 min)."
    },
    {
      id: "us-hubs",
      pill: "5. D.C., Maryland & The US Map",
      scope: "us",
      period: "m2026_05",
      metric: "aui",
      selectedId: "US-MD",
      compareId: "US-DC",
      scatterX: "aui",
      scatterY: "auto",
      caption: "Within the US, per-capita usage varies 13× — from D.C. (3.32×), California (1.62×), and New York (1.55×) down to West Virginia (0.25×), with Maryland above average at 1.09×."
    }
  ];

  function isArtifactMetric(metricId) {
    return typeof metricId === "string" && metricId.startsWith("artifact:");
  }

  function getMetricMeta(metricId, artifactCatalog) {
    if (isArtifactMetric(metricId)) {
      const aid = metricId.slice("artifact:".length);
      const found = (artifactCatalog || []).find((a) => a.id === aid);
      const label = found ? found.label : aid.replace(/_/g, " ");
      return {
        id: metricId,
        label: `Artifact: ${label} (%)`,
        shortLabel: label,
        group: "Artifacts",
        unit: "%",
        scaleType: "linear",
        interpolator: (t) => d3.interpolatePuRd(0.08 + t * 0.86),
        deltaInterpolator: (t) => d3.interpolateRdBu(t),
        format: (v) => (v == null || isNaN(v) ? "—" : `${v.toFixed(2)}%`),
        formatDelta: (v) => (v == null || isNaN(v) ? "—" : `${v >= 0 ? "+" : ""}${v.toFixed(2)} pp`),
        description: `Percentage of conversations whose primary concrete output was "${label}".`
      };
    }
    return METRICS[metricId] || METRICS.aui;
  }

  function getMetricValue(item, metricId, period) {
    if (!item) return null;
    if (isArtifactMetric(metricId)) {
      const aid = metricId.slice("artifact:".length);
      if (period === "delta") {
        const a = item.m2026_04?.artifacts?.[aid];
        const m = item.m2026_05?.artifacts?.[aid];
        return a != null && m != null ? +(m - a).toFixed(2) : null;
      }
      const bucket = item[period] || item.m2026_05;
      const val = bucket?.artifacts?.[aid];
      return val != null ? val : null;
    }
    if (period === "delta") {
      const v = item.delta?.[metricId];
      return v != null ? v : null;
    }
    const bucket = item[period] || item.m2026_05;
    const v = bucket?.[metricId];
    return v != null ? v : null;
  }

  function formatMetricValue(val, metricId, period, artifactCatalog) {
    const meta = getMetricMeta(metricId, artifactCatalog);
    if (val == null || isNaN(val)) return "—";
    return period === "delta" ? meta.formatDelta(val) : meta.format(val);
  }

  function buildColorScale(items, metricId, period, artifactCatalog) {
    const meta = getMetricMeta(metricId, artifactCatalog);
    const vals = items
      .map((d) => getMetricValue(d, metricId, period))
      .filter((v) => v != null && !isNaN(v));

    if (!vals.length) {
      return {
        scale: () => "#E2DDD4",
        domain: [0, 1],
        isDiverging: false,
        isLog: false,
        meta
      };
    }

    const min = d3.min(vals);
    const max = d3.max(vals);

    if (period === "delta") {
      const absMax = Math.max(Math.abs(min), Math.abs(max), 0.1);
      const scale = d3.scaleDiverging(meta.deltaInterpolator).domain([-absMax, 0, absMax]).clamp(true);
      return { scale, domain: [-absMax, absMax], center: 0, isDiverging: true, isLog: false, meta };
    }

    if (meta.scaleType === "diverging") {
      const c = meta.center != null ? meta.center : (min + max) / 2;
      const spread = Math.max(Math.abs(max - c), Math.abs(c - min), 1);
      const scale = d3.scaleDiverging(meta.interpolator).domain([c - spread, c, c + spread]).clamp(true);
      return { scale, domain: [c - spread, c + spread], center: c, isDiverging: true, isLog: false, meta };
    }

    if (meta.scaleType === "log") {
      const lo = Math.max(min, 0.05);
      const hi = Math.max(max, lo * 1.1);
      const scale = d3.scaleSequentialLog(meta.interpolator).domain([lo, hi]).clamp(true);
      return { scale, domain: [lo, hi], isDiverging: false, isLog: true, meta };
    }

    if (meta.scaleType === "sqrt") {
      const scale = d3.scaleSequentialSqrt(meta.interpolator).domain([Math.max(0, min), Math.max(max, 0.1)]).clamp(true);
      return { scale, domain: [Math.max(0, min), Math.max(max, 0.1)], isDiverging: false, isLog: false, meta };
    }

    const scale = d3.scaleSequential(meta.interpolator).domain([min, max === min ? min + 1 : max]).clamp(true);
    return { scale, domain: [min, max === min ? min + 1 : max], isDiverging: false, isLog: false, meta };
  }

  // ---------------------------------------------------------------------------
  // Sample size / reliability. The release publishes no raw counts, so each
  // geography's share of ALL sampled conversations (global %) is the signal.
  // US states are rescaled onto the same global basis in build_data.py.
  // ---------------------------------------------------------------------------
  const SAMPLE_TIERS = {
    robust: { id: "robust", label: "Robust sample", short: "Robust", floor: 0.5, rule: "≥ 0.5% of sampled conversations" },
    moderate: { id: "moderate", label: "Moderate sample", short: "Moderate", floor: 0.1, rule: "0.1–0.5% of sampled conversations" },
    thin: { id: "thin", label: "Thin sample", short: "Thin", floor: 0, rule: "< 0.1% of sampled conversations" }
  };

  function tierForShare(share) {
    if (share == null || isNaN(share)) return null;
    if (share >= SAMPLE_TIERS.robust.floor) return "robust";
    if (share >= SAMPLE_TIERS.moderate.floor) return "moderate";
    return "thin";
  }

  // Returns { share, tier, tierMeta, nodes } for the period on screen.
  // For Apr → May deltas the weaker of the two months governs reliability.
  function getSampleInfo(item, period) {
    const s = item && item.sample;
    if (!s) return { share: null, tier: null, tierMeta: null, nodes: null };
    let share;
    let nodes;
    if (period === "delta") {
      const a = s.m2026_04;
      const m = s.m2026_05;
      share = a == null || m == null ? null : Math.min(a, m);
      nodes = Math.min(s.detail_nodes?.m2026_04 ?? 0, s.detail_nodes?.m2026_05 ?? 0);
    } else {
      const key = period === "m2026_04" ? "m2026_04" : "m2026_05";
      share = s[key];
      nodes = s.detail_nodes?.[key] ?? null;
    }
    const tier = share == null ? "thin" : tierForShare(share);
    return { share, tier, tierMeta: SAMPLE_TIERS[tier], nodes };
  }

  // Thin = has data for the period but under the 0.1% floor. Geographies with no
  // data at all (e.g. no April release) are already drawn as "no data".
  function isThinSample(item, period) {
    const info = getSampleInfo(item, period);
    return info.tier === "thin" && info.share != null;
  }

  function formatSampleShare(share) {
    if (share == null || isNaN(share)) return "no April data";
    if (share >= 1) return `${share.toFixed(1)}%`;
    if (share >= 0.1) return `${share.toFixed(2)}%`;
    return `${share.toFixed(share < 0.01 ? 3 : 2)}%`;
  }

  // "about 1 in 2,500 sampled conversations"
  function formatSampleOneIn(share) {
    if (share == null || isNaN(share) || share <= 0) return null;
    const n = 100 / share;
    if (n < 10) return `about 1 in ${n.toFixed(1).replace(/\.0$/, "")}`;
    const mag = Math.pow(10, Math.floor(Math.log10(n)) - 1);
    return `about 1 in ${(Math.round(n / mag) * mag).toLocaleString("en-US")}`;
  }

  function getRegionColor(region, scope) {
    if (scope === "us") return US_REGION_COLORS[region] || "#64605A";
    return WORLD_REGION_COLORS[region] || "#64605A";
  }

  window.AEI_CONFIG = {
    METRICS,
    WORLD_REGION_COLORS,
    US_REGION_COLORS,
    ARTIFACT_GROUP_COLORS,
    STORY_PRESETS,
    isArtifactMetric,
    getMetricMeta,
    getMetricValue,
    formatMetricValue,
    buildColorScale,
    getRegionColor,
    SAMPLE_TIERS,
    tierForShare,
    getSampleInfo,
    isThinSample,
    formatSampleShare,
    formatSampleOneIn
  };
})();
