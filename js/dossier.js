// Interactive Region Dossier & Head-to-Head Comparator side panel
// Attached to window.AEI_VIEWS.dossier

(function () {
  const STYLE_ID = "aei-dossier-styles";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .aei-dossier {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
        color: #1F1E1C;
        font-variant-numeric: tabular-nums;
        display: flex;
        flex-direction: column;
        gap: 10px;
        font-size: 12.5px;
        line-height: 1.35;
      }
      .aei-dossier * {
        box-sizing: border-box;
      }
      .aei-d-empty {
        padding: 24px 14px;
        text-align: center;
        color: #64605A;
        font-size: 13px;
      }

      /* Header */
      .aei-d-header {
        display: flex;
        flex-direction: column;
        gap: 7px;
        padding-bottom: 9px;
        border-bottom: 1px solid #E6E0D6;
      }
      .aei-d-title-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
      }
      .aei-d-name {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        letter-spacing: -0.02em;
        color: #1F1E1C;
        line-height: 1.15;
      }
      .aei-d-badges {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        margin-top: 3px;
      }
      .aei-d-region-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 600;
        color: #FFFFFF;
        letter-spacing: 0.01em;
      }
      .aei-d-rank-pill {
        display: inline-flex;
        align-items: center;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 600;
        background: #EFEAE1;
        color: #4A4640;
        border: 1px solid #E0D9CE;
      }
      .aei-d-usa-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        width: 100%;
        padding: 6px 10px;
        border-radius: 7px;
        border: 1px solid #1D7874;
        background: rgba(29, 120, 116, 0.08);
        color: #145B58;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s ease, transform 0.1s ease;
      }
      .aei-d-usa-btn:hover {
        background: rgba(29, 120, 116, 0.15);
      }

      /* Compare controls */
      .aei-d-compare-row {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .aei-d-compare-label {
        font-size: 11px;
        font-weight: 600;
        color: #64605A;
        white-space: nowrap;
      }
      .aei-d-compare-select {
        flex: 1;
        min-width: 0;
        height: 28px;
        padding: 0 8px;
        border-radius: 6px;
        border: 1px solid #D8D1C5;
        background: #FFFFFF;
        color: #1F1E1C;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
      }
      .aei-d-compare-select:focus {
        outline: none;
        border-color: #1D7874;
      }
      .aei-d-swap-btn {
        height: 28px;
        padding: 0 9px;
        border-radius: 6px;
        border: 1px solid #D8D1C5;
        background: #FAF8F5;
        color: #1F1E1C;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      .aei-d-swap-btn:hover {
        background: #EFEAE1;
        border-color: #BDB5A7;
      }

      /* KPI 2x2 Grid */
      .aei-d-kpi-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 7px;
      }
      .aei-d-kpi-card {
        background: #FFFFFF;
        border: 1px solid #E6E0D6;
        border-radius: 8px;
        padding: 7px 9px;
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .aei-d-kpi-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
      }
      .aei-d-kpi-label {
        font-size: 10.5px;
        font-weight: 600;
        color: #64605A;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .aei-d-delta-badge {
        font-size: 10px;
        font-weight: 600;
        padding: 1px 5px;
        border-radius: 4px;
        white-space: nowrap;
      }
      .aei-d-delta-pos {
        background: rgba(29, 120, 116, 0.12);
        color: #145B58;
      }
      .aei-d-delta-neg {
        background: rgba(200, 90, 50, 0.12);
        color: #A6421F;
      }
      .aei-d-delta-neu {
        background: #EFEAE1;
        color: #64605A;
      }
      .aei-d-kpi-val {
        font-size: 16px;
        font-weight: 700;
        color: #1F1E1C;
        letter-spacing: -0.02em;
        line-height: 1.15;
      }
      .aei-d-kpi-sub {
        font-size: 10.5px;
        color: #64605A;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .aei-d-kpi-cmp-rows {
        display: flex;
        flex-direction: column;
        gap: 3px;
        margin: 1px 0;
      }
      .aei-d-kpi-cmp-line {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        white-space: nowrap;
      }
      .aei-d-code-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 30px;
        padding: 1px 5px;
        border-radius: 4px;
        font-size: 9.5px;
        font-weight: 700;
        letter-spacing: 0.03em;
        line-height: 1.3;
        flex-shrink: 0;
      }
      .aei-d-code-badge.is-pri {
        background: rgba(20, 91, 88, 0.12);
        color: #145B58;
        border: 1px solid rgba(20, 91, 88, 0.25);
      }
      .aei-d-code-badge.is-sec {
        background: rgba(200, 90, 50, 0.12);
        color: #B44822;
        border: 1px solid rgba(200, 90, 50, 0.28);
      }
      .aei-d-val-pri {
        font-size: 13.5px;
        font-weight: 700;
        color: #145B58;
        line-height: 1.15;
      }
      .aei-d-val-sec {
        font-size: 13px;
        font-weight: 700;
        color: #C85A32;
        line-height: 1.15;
      }
      .aei-d-diff-pill {
        font-size: 10px;
        font-weight: 600;
        color: #4A4640;
        background: #F4F0E8;
        padding: 1px 4px;
        border-radius: 4px;
        white-space: nowrap;
        flex-shrink: 0;
      }

      /* Sample-size reliability note */
      .aei-d-reliability {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 4px 10px;
        align-items: start;
        padding: 8px 10px;
        border-radius: 8px;
        border: 1px solid #E6E0D6;
        background: #FBFAF7;
        font-size: 11.5px;
        line-height: 1.45;
        color: #4A4741;
      }
      .aei-d-reliability.is-thin {
        border-color: rgba(200, 90, 50, 0.4);
        background: #FCF4EF;
      }
      .aei-d-rel-meter {
        display: inline-flex;
        gap: 2px;
        margin-top: 3px;
      }
      .aei-d-rel-meter i {
        width: 6px;
        height: 12px;
        border-radius: 1.5px;
        background: #E2DDD4;
      }
      .aei-d-reliability.is-robust .aei-d-rel-meter i { background: #1D7874; }
      .aei-d-reliability.is-moderate .aei-d-rel-meter i:nth-child(-n+2) { background: #B7791F; }
      .aei-d-reliability.is-thin .aei-d-rel-meter i:nth-child(1) { background: #C85A32; }
      .aei-d-rel-head {
        font-weight: 700;
        color: #1A1918;
      }
      .aei-d-rel-head span {
        font-weight: 500;
        color: #64605A;
      }
      .aei-d-rel-body {
        grid-column: 2;
      }
      .aei-d-rel-cmp {
        grid-column: 2;
        font-size: 10.5px;
        color: #64605A;
      }

      /* Section cards */
      .aei-d-section {
        background: #FFFFFF;
        border: 1px solid #E6E0D6;
        border-radius: 8px;
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .aei-d-sec-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .aei-d-sec-title {
        font-size: 11px;
        font-weight: 700;
        color: #3D3A35;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .aei-d-sec-note {
        font-size: 10.5px;
        color: #64605A;
      }

      /* Stacked bars (Collab DNA & Use-case Mix) */
      .aei-d-stack-wrap {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .aei-d-stack-label-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 10.5px;
        font-weight: 600;
        color: #4A4640;
      }
      .aei-d-stack-bar {
        display: flex;
        width: 100%;
        height: 14px;
        border-radius: 4px;
        overflow: hidden;
        background: #EFEAE1;
      }
      .aei-d-stack-bar.is-secondary {
        height: 10px;
        opacity: 0.9;
      }
      .aei-d-stack-seg {
        height: 100%;
        transition: width 0.2s ease, opacity 0.15s ease;
        cursor: pointer;
        border-right: 1px solid rgba(255, 255, 255, 0.35);
      }
      .aei-d-stack-seg:last-child {
        border-right: none;
      }
      .aei-d-stack-seg:hover {
        opacity: 0.85;
      }
      .aei-d-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 6px 10px;
        font-size: 10.5px;
        color: #4A4640;
      }
      .aei-d-leg-item {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        cursor: default;
      }
      .aei-d-leg-dot {
        width: 8px;
        height: 8px;
        border-radius: 2px;
        flex-shrink: 0;
      }

      /* Tabs */
      .aei-d-tabs {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 3px;
        background: #EFEAE1;
        padding: 3px;
        border-radius: 7px;
      }
      .aei-d-tab {
        border: none;
        background: transparent;
        color: #5C5852;
        font-size: 11px;
        font-weight: 600;
        padding: 5px 4px;
        border-radius: 5px;
        cursor: pointer;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .aei-d-tab:hover {
        color: #1F1E1C;
      }
      .aei-d-tab.is-active {
        background: #FFFFFF;
        color: #1F1E1C;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
      }

      /* Horizontal breakdown bars */
      .aei-d-bars {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-top: 2px;
      }
      .aei-d-bar-item {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 4px 6px;
        border-radius: 6px;
        border: 1px solid transparent;
        transition: background 0.12s ease, border-color 0.12s ease;
      }
      .aei-d-bar-item.is-clickable {
        cursor: pointer;
      }
      .aei-d-bar-item.is-clickable:hover {
        background: #F7F4EE;
        border-color: #E6E0D6;
      }
      .aei-d-bar-item.is-selected-art {
        background: rgba(158, 59, 104, 0.07);
        border: 1px solid #9E3B68;
      }
      .aei-d-bar-item.is-selected-art:hover {
        background: rgba(158, 59, 104, 0.11);
        border-color: #882E57;
      }
      .aei-d-bar-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-width: 0;
        font-size: 11.5px;
      }
      .aei-d-bar-name {
        flex: 1 1 auto;
        min-width: 0;
        color: #1F1E1C;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .aei-d-bar-vals {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
        white-space: nowrap;
        font-size: 11px;
        font-weight: 600;
      }
      .aei-d-on-map-pill {
        display: inline-flex;
        align-items: center;
        padding: 1px 6px;
        border-radius: 999px;
        background: #9E3B68;
        color: #FFFFFF;
        font-size: 9.5px;
        font-weight: 700;
        letter-spacing: 0.02em;
        line-height: 1.35;
      }
      .aei-d-paint-hint {
        display: none;
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(158, 59, 104, 0.1);
        color: #882E57;
        font-size: 9.5px;
        font-weight: 600;
        line-height: 1.35;
      }
      .aei-d-bar-item.is-clickable:hover .aei-d-paint-hint {
        display: inline-flex;
        align-items: center;
      }
      .aei-d-bar-fill-base {
        height: 100%;
        border-radius: 3px;
        background: #C7BFAF;
        transition: width 0.2s ease;
      }
      .aei-d-bar-track {
        position: relative;
        width: 100%;
        height: 7px;
        background: #F2EEE7;
        border-radius: 4px;
        overflow: visible;
      }
      .aei-d-bar-fill {
        height: 100%;
        border-radius: 4px;
        background: #1D7874;
        transition: width 0.2s ease;
      }
      .aei-d-bar-track.has-cmp {
        height: 11px;
        display: flex;
        flex-direction: column;
        gap: 1px;
        background: transparent;
      }
      .aei-d-bar-subtrack {
        position: relative;
        width: 100%;
        height: 5px;
        background: #F2EEE7;
        border-radius: 3px;
        overflow: hidden;
      }
      .aei-d-bar-fill-cmp {
        height: 100%;
        border-radius: 3px;
        background: #C85A32;
        transition: width 0.2s ease;
      }
      .aei-d-baseline-tick {
        position: absolute;
        top: -2px;
        bottom: -2px;
        width: 2px;
        background: #1F1E1C;
        border-radius: 1px;
        opacity: 0.72;
        pointer-events: none;
      }
      .aei-d-pills-wrap {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 4px;
        padding-top: 6px;
        border-top: 1px dashed #E6E0D6;
      }
      .aei-d-pills-title {
        width: 100%;
        font-size: 10px;
        font-weight: 600;
        color: #64605A;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .aei-d-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px;
        border-radius: 999px;
        background: #F4F0E8;
        border: 1px solid #E2DCD0;
        font-size: 10.5px;
        color: #3D3A35;
      }
      .aei-d-pill strong {
        color: #145B58;
        font-weight: 700;
      }
    `;
    document.head.appendChild(style);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getActiveMonth(period) {
    return period === "m2026_04" ? "m2026_04" : "m2026_05";
  }

  function shortCode(item) {
    if (!item) return "";
    return item.abbr || item.id || "";
  }

  function formatHoursMins(hrs, mins) {
    const hStr = hrs != null && !isNaN(hrs) ? `${hrs.toFixed(1)}h` : "—";
    const mStr = mins != null && !isNaN(mins) ? `${Math.round(mins)}m` : "—";
    return `${hStr} → ${mStr}`;
  }

  function formatSigned(val, decimals, suffix = "") {
    if (val == null || isNaN(val)) return "—";
    const sign = val > 0 ? "+" : val < 0 ? "−" : "";
    return `${sign}${Math.abs(val).toFixed(decimals)}${suffix}`;
  }

  function deltaBadgeClass(val) {
    if (val == null || isNaN(val) || Math.abs(val) < 1e-6) return "aei-d-delta-neu";
    return val > 0 ? "aei-d-delta-pos" : "aei-d-delta-neg";
  }

  function showTip(html, event) {
    if (window.AEI_TOOLTIP) window.AEI_TOOLTIP.show(html, event);
  }
  function moveTip(event) {
    if (window.AEI_TOOLTIP) window.AEI_TOOLTIP.move(event);
  }
  function hideTip() {
    if (window.AEI_TOOLTIP) window.AEI_TOOLTIP.hide();
  }

  function mount(store, containerEl) {
    if (!containerEl) return;
    injectStyles();

    let activeTab = "soc"; // "soc" | "requests" | "artifacts" | "onet"

    function computeRank(items, selectedId, metric, period) {
      const scored = items
        .map((d) => ({ id: d.id, val: window.AEI_CONFIG.getMetricValue(d, metric, period) }))
        .filter((x) => x.val != null && !isNaN(x.val))
        .sort((a, b) => b.val - a.val);
      const idx = scored.findIndex((x) => x.id === selectedId);
      return {
        rank: idx >= 0 ? idx + 1 : null,
        total: scored.length || items.length
      };
    }

    function renderKpiCard({ label, priVal, cmpVal, priCode, cmpCode, fmt, diffFmt, sublabel, deltaVal, deltaFmt }) {
      if (cmpVal != null) {
        const diff = priVal != null && cmpVal != null ? priVal - cmpVal : null;
        return `
          <div class="aei-d-kpi-card">
            <div class="aei-d-kpi-top">
              <span class="aei-d-kpi-label">${escapeHtml(label)}</span>
              ${diff != null ? `<span class="aei-d-diff-pill">${escapeHtml(diffFmt(diff))}</span>` : ""}
            </div>
            <div class="aei-d-kpi-cmp-rows">
              <div class="aei-d-kpi-cmp-line">
                <span class="aei-d-code-badge is-pri">${escapeHtml(priCode || "1")}</span>
                <span class="aei-d-val-pri">${escapeHtml(fmt(priVal))}</span>
              </div>
              <div class="aei-d-kpi-cmp-line">
                <span class="aei-d-code-badge is-sec">${escapeHtml(cmpCode || "2")}</span>
                <span class="aei-d-val-sec">${escapeHtml(fmt(cmpVal))}</span>
              </div>
            </div>
            <div class="aei-d-kpi-sub" title="${escapeHtml(sublabel || "")}">${escapeHtml(sublabel || "")}</div>
          </div>
        `;
      }
      return `
        <div class="aei-d-kpi-card">
          <div class="aei-d-kpi-top">
            <span class="aei-d-kpi-label">${escapeHtml(label)}</span>
            ${deltaVal != null ? `<span class="aei-d-delta-badge ${deltaBadgeClass(deltaVal)}">${escapeHtml(deltaFmt(deltaVal))}</span>` : ""}
          </div>
          <div class="aei-d-kpi-val">${escapeHtml(fmt(priVal))}</div>
          <div class="aei-d-kpi-sub" title="${escapeHtml(sublabel || "")}">${escapeHtml(sublabel || "")}</div>
        </div>
      `;
    }

    function renderCollabSection(primary, compare, monthKey) {
      const modes = [
        { key: "directive", label: "Directive", bucket: "Auto", color: "#C85A32" },
        { key: "feedback", label: "Feedback", bucket: "Auto", color: "#E08E55" },
        { key: "iteration", label: "Iteration", bucket: "Aug", color: "#1D7874" },
        { key: "learning", label: "Learning", bucket: "Aug", color: "#2B6CB0" },
        { key: "validation", label: "Validation", bucket: "Aug", color: "#63A4D8" }
      ];

      function buildBar(item, isSecondary) {
        const m = item[monthKey] || item.m2026_05 || {};
        const sum = modes.reduce((acc, md) => acc + (Number(m[md.key]) || 0), 0) || 100;
        const segs = modes
          .map((md) => {
            const raw = Number(m[md.key]) || 0;
            const widthPct = (raw / sum) * 100;
            const tip = `<strong>${escapeHtml(item.name)}</strong><br/>${escapeHtml(md.label)} (${md.bucket}): <strong>${raw.toFixed(1)}%</strong>`;
            return `<div class="aei-d-stack-seg" style="width:${widthPct.toFixed(2)}%;background:${md.color};" data-tip="${escapeHtml(tip)}"></div>`;
          })
          .join("");
        return `
          <div class="aei-d-stack-wrap">
            ${compare ? `<div class="aei-d-stack-label-row">
              <span style="color:${isSecondary ? "#C85A32" : "#145B58"}">${escapeHtml(item.name)}</span>
              <span>${(m.auto || 0).toFixed(1)}% Auto · ${(m.aug || 0).toFixed(1)}% Aug</span>
            </div>` : ""}
            <div class="aei-d-stack-bar ${isSecondary ? "is-secondary" : ""}">${segs}</div>
          </div>
        `;
      }

      const pm = primary[monthKey] || primary.m2026_05 || {};
      const legendHtml = modes
        .map((md) => {
          const val = Number(pm[md.key]) || 0;
          const tip = `${escapeHtml(md.label)} (${md.bucket}): ${val.toFixed(1)}%`;
          return `<span class="aei-d-leg-item" data-tip="${escapeHtml(tip)}">
            <span class="aei-d-leg-dot" style="background:${md.color};"></span>
            <span>${escapeHtml(md.label)} ${val.toFixed(0)}%</span>
          </span>`;
        })
        .join("");

      return `
        <div class="aei-d-section">
          <div class="aei-d-sec-head">
            <span class="aei-d-sec-title">Collaboration DNA</span>
            <span class="aei-d-sec-note">Auto vs. Aug</span>
          </div>
          ${buildBar(primary, false)}
          ${compare ? buildBar(compare, true) : ""}
          <div class="aei-d-legend">${legendHtml}</div>
        </div>
      `;
    }

    function renderUseCaseSection(primary, compare, monthKey) {
      const cases = [
        { key: "work", label: "Work", color: "#2B6CB0" },
        { key: "personal", label: "Personal", color: "#D97706" },
        { key: "coursework", label: "Coursework", color: "#7B3F8C" }
      ];

      function buildBar(item, isSecondary) {
        const m = item[monthKey] || item.m2026_05 || {};
        const sum = cases.reduce((acc, c) => acc + (Number(m[c.key]) || 0), 0) || 100;
        const segs = cases
          .map((c) => {
            const raw = Number(m[c.key]) || 0;
            const widthPct = (raw / sum) * 100;
            const dVal = item.delta?.[c.key];
            const dStr = dVal != null ? ` (${formatSigned(dVal, 1, " pp")} Apr→May)` : "";
            const tip = `<strong>${escapeHtml(item.name)}</strong><br/>${escapeHtml(c.label)}: <strong>${raw.toFixed(1)}%</strong>${escapeHtml(dStr)}`;
            return `<div class="aei-d-stack-seg" style="width:${widthPct.toFixed(2)}%;background:${c.color};" data-tip="${escapeHtml(tip)}"></div>`;
          })
          .join("");
        return `
          <div class="aei-d-stack-wrap">
            ${compare ? `<div class="aei-d-stack-label-row">
              <span style="color:${isSecondary ? "#C85A32" : "#145B58"}">${escapeHtml(item.name)}</span>
              <span>Work ${(m.work || 0).toFixed(0)}% · Pers ${(m.personal || 0).toFixed(0)}% · Cw ${(m.coursework || 0).toFixed(0)}%</span>
            </div>` : ""}
            <div class="aei-d-stack-bar ${isSecondary ? "is-secondary" : ""}">${segs}</div>
          </div>
        `;
      }

      const pm = primary[monthKey] || primary.m2026_05 || {};
      const cwDelta = primary.delta?.coursework;
      const cwCallout = cwDelta != null ? `Coursework Apr→May: ${formatSigned(cwDelta, 1, " pp")}` : "";

      const legendHtml = cases
        .map((c) => {
          const val = Number(pm[c.key]) || 0;
          return `<span class="aei-d-leg-item">
            <span class="aei-d-leg-dot" style="background:${c.color};"></span>
            <span>${escapeHtml(c.label)} ${val.toFixed(1)}%</span>
          </span>`;
        })
        .join("");

      return `
        <div class="aei-d-section">
          <div class="aei-d-sec-head">
            <span class="aei-d-sec-title">Use-Case Mix</span>
            ${cwCallout ? `<span class="aei-d-delta-badge ${deltaBadgeClass(cwDelta)}">${escapeHtml(cwCallout)}</span>` : ""}
          </div>
          ${buildBar(primary, false)}
          ${compare ? buildBar(compare, true) : ""}
          <div class="aei-d-legend">${legendHtml}</div>
        </div>
      `;
    }

    function renderDeepDiveSection(primary, compare, baseline, state, monthKey) {
      const tabs = [
        { id: "soc", label: "Occupations" },
        { id: "requests", label: "Requests" },
        { id: "artifacts", label: "Artifacts" },
        { id: "onet", label: "O*NET" }
      ];

      const catalog = store.data?.artifact_catalog || [];
      const catalogMap = new Map(catalog.map((a) => [a.id, a]));

      let rows = [];
      let isArtifactTab = activeTab === "artifacts";

      if (isArtifactTab) {
        const priArts = (primary[monthKey] || primary.m2026_05)?.artifacts || {};
        const cmpArts = compare ? (compare[monthKey] || compare.m2026_05)?.artifacts || {} : null;
        const baseArts = (baseline?.[monthKey] || baseline?.m2026_05)?.artifacts || {};
        rows = Object.entries(priArts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 7)
          .map(([aid, val]) => {
            const meta = catalogMap.get(aid);
            return {
              id: aid,
              name: meta ? meta.label : aid.replace(/_/g, " "),
              group: meta ? meta.group : null,
              pri: val,
              cmp: cmpArts ? (cmpArts[aid] ?? 0) : null,
              base: baseArts[aid] ?? null
            };
          });
      } else {
        const priList = primary[activeTab] || [];
        const cmpMap = compare ? new Map((compare[activeTab] || []).map((x) => [x.name, x.pct])) : null;
        const baseSource = baseline?.[activeTab] || (activeTab === "onet" ? store.data?.global?.onet : null);
        const baseMap = baseSource ? new Map(baseSource.map((x) => [x.name, x.pct])) : null;
        rows = priList.slice(0, 6).map((x) => ({
          id: x.name,
          name: x.name,
          pri: x.pct,
          cmp: cmpMap ? (cmpMap.get(x.name) ?? 0) : null,
          base: baseMap ? (baseMap.get(x.name) ?? null) : null
        }));
      }

      const maxVal = Math.max(
        1,
        ...rows.map((r) => Math.max(r.pri || 0, r.cmp || 0, r.base || 0))
      );

      const barsHtml = rows
        .map((r) => {
          const priW = Math.min(100, ((r.pri || 0) / maxVal) * 100);
          const cmpW = r.cmp != null ? Math.min(100, (r.cmp / maxVal) * 100) : 0;
          const baseW = r.base != null ? Math.min(100, (r.base / maxVal) * 100) : null;
          const isSelectedArt = isArtifactTab && state.metric === `artifact:${r.id}`;
          const artColor = isArtifactTab && r.group
            ? (window.AEI_CONFIG.ARTIFACT_GROUP_COLORS[r.group] || "#1D7874")
            : "#1D7874";

          const deltaVal = compare
            ? (r.pri || 0) - (r.cmp || 0)
            : (r.base != null ? (r.pri || 0) - r.base : null);

          let tip = `<strong>${escapeHtml(r.name)}</strong><br/>${escapeHtml(primary.name)}: <strong>${(r.pri || 0).toFixed(2)}%</strong>`;
          if (compare) {
            const diff = (r.pri || 0) - (r.cmp || 0);
            tip += `<br/>${escapeHtml(compare.name)}: <strong>${(r.cmp || 0).toFixed(2)}%</strong> (${formatSigned(diff, 2, " pp")})`;
          } else if (r.base != null) {
            const diff = (r.pri || 0) - r.base;
            const bName = state.scope === "us" ? "US Baseline" : "Global Baseline";
            tip += `<br/>${bName}: <strong>${r.base.toFixed(2)}%</strong> (${formatSigned(diff, 2, " pp")})`;
          }
          if (isArtifactTab) {
            tip += `<br/><span style="opacity:0.75">${isSelectedArt ? "Currently painted on map" : "Click to paint map by this artifact"}</span>`;
          }

          const artBadgeHtml = isArtifactTab
            ? (isSelectedArt
                ? `<span class="aei-d-on-map-pill">On Map ✓</span>`
                : `<span class="aei-d-paint-hint">Click to paint map</span>`)
            : "";

          const deltaBadgeHtml = isArtifactTab && deltaVal != null
            ? `<span class="aei-d-delta-badge ${deltaBadgeClass(deltaVal)}">${escapeHtml(formatSigned(deltaVal, 1, " pp"))}</span>`
            : "";

          let trackHtml;
          if (compare) {
            trackHtml = `
              <div class="aei-d-bar-track has-cmp">
                <div class="aei-d-bar-subtrack">
                  <div class="aei-d-bar-fill" style="width:${priW.toFixed(1)}%;"></div>
                </div>
                <div class="aei-d-bar-subtrack">
                  <div class="aei-d-bar-fill-cmp" style="width:${cmpW.toFixed(1)}%;"></div>
                </div>
              </div>
            `;
          } else if (isArtifactTab && baseW != null) {
            trackHtml = `
              <div class="aei-d-bar-track has-cmp">
                <div class="aei-d-bar-subtrack">
                  <div class="aei-d-bar-fill" style="width:${priW.toFixed(1)}%;background:${artColor};"></div>
                </div>
                <div class="aei-d-bar-subtrack">
                  <div class="aei-d-bar-fill-base" style="width:${baseW.toFixed(1)}%;"></div>
                </div>
              </div>
            `;
          } else {
            trackHtml = `
              <div class="aei-d-bar-track">
                <div class="aei-d-bar-fill" style="width:${priW.toFixed(1)}%;${isArtifactTab ? `background:${artColor};` : ""}"></div>
                ${baseW != null ? `<div class="aei-d-baseline-tick" style="left:calc(${baseW.toFixed(1)}% - 1px);"></div>` : ""}
              </div>
            `;
          }

          return `
            <div class="aei-d-bar-item ${isArtifactTab ? "is-clickable" : ""} ${isSelectedArt ? "is-selected-art" : ""}"
                 ${isArtifactTab ? `data-artifact="${escapeHtml(r.id)}"` : ""}
                 data-tip="${escapeHtml(tip)}">
              <div class="aei-d-bar-meta">
                <span class="aei-d-bar-name" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</span>
                <span class="aei-d-bar-vals">
                  ${artBadgeHtml}
                  <span style="color:#145B58">${(r.pri || 0).toFixed(1)}%</span>
                  ${compare ? `<span style="color:#C85A32">${(r.cmp || 0).toFixed(1)}%</span>` : ""}
                  ${deltaBadgeHtml}
                </span>
              </div>
              ${trackHtml}
            </div>
          `;
        })
        .join("");

      let detailedPillsHtml = "";
      if (activeTab === "soc" && Array.isArray(primary.soc_detailed) && primary.soc_detailed.length) {
        const pills = primary.soc_detailed
          .slice(0, 3)
          .map((d) => `<span class="aei-d-pill">${escapeHtml(d.name)} <strong>${d.pct.toFixed(1)}%</strong></span>`)
          .join("");
        detailedPillsHtml = `
          <div class="aei-d-pills-wrap">
            <span class="aei-d-pills-title">Top Detailed Occupations</span>
            ${pills}
          </div>
        `;
      }

      const subNote = isArtifactTab
        ? "Click bar to map"
        : compare
          ? "Teal vs. Terracotta"
          : (state.scope === "us" && activeTab !== "onet" ? "Tick = US baseline" : "Tick = Global baseline");

      return `
        <div class="aei-d-section">
          <div class="aei-d-tabs">
            ${tabs
              .map(
                (t) => `<button type="button" class="aei-d-tab ${activeTab === t.id ? "is-active" : ""}" data-tab="${t.id}">${escapeHtml(t.label)}</button>`
              )
              .join("")}
          </div>
          <div class="aei-d-sec-head">
            <span class="aei-d-sec-title">${escapeHtml(tabs.find((t) => t.id === activeTab)?.label || "")}</span>
            <span class="aei-d-sec-note">${escapeHtml(subNote)}</span>
          </div>
          <div class="aei-d-bars">${barsHtml}</div>
          ${detailedPillsHtml}
        </div>
      `;
    }

    const REL_COPY = {
      robust: "A large sample backs these figures, so even small differences are more likely to be real.",
      moderate: "Enough data for the headline shares above. Finer breakdowns below are partial, since small categories are suppressed.",
      thin: "Few conversations back these figures. Small samples drift toward the extremes, so read rankings and Apr → May changes here with caution."
    };

    function renderReliability(primary, compare, state) {
      const cfg = window.AEI_CONFIG;
      const period = state.period;
      const info = cfg.getSampleInfo(primary, period);
      if (!info.tier) return "";
      const totalNodes =
        store.data?.metadata?.sample_size?.global_detail_nodes?.[period === "m2026_04" ? "m2026_04" : "m2026_05"] || null;
      const oneIn = cfg.formatSampleOneIn(info.share);
      const shareText =
        info.share == null
          ? "No April data, so Apr → May changes can't be computed."
          : `${cfg.formatSampleShare(info.share)} of all sampled conversations${oneIn ? ` (${oneIn})` : ""}${period === "delta" ? " in its thinner month" : ""}.`;
      const nodesText =
        info.nodes != null && totalNodes
          ? ` ${info.nodes.toLocaleString("en-US")} of ${totalNodes.toLocaleString("en-US")} detailed request categories cleared the privacy floor.`
          : "";
      let cmpText = "";
      if (compare) {
        const ci = cfg.getSampleInfo(compare, period);
        if (ci.tier) {
          cmpText = `<div class="aei-d-rel-cmp">${escapeHtml(compare.name)}: ${ci.tierMeta.short.toLowerCase()} sample, ${ci.share == null ? "no April data" : `${cfg.formatSampleShare(ci.share)} of conversations`}.</div>`;
        }
      }
      return `
        <div class="aei-d-reliability is-${info.tier}" role="note" aria-label="Data reliability">
          <span class="aei-d-rel-meter" aria-hidden="true"><i></i><i></i><i></i></span>
          <div class="aei-d-rel-head">${info.tierMeta.label} <span>· ${escapeHtml(info.tierMeta.rule)}</span></div>
          <div class="aei-d-rel-body">${shareText}${nodesText} ${REL_COPY[info.tier]}</div>
          ${cmpText}
        </div>
      `;
    }

    function render() {
      const state = store.state;
      if (!store.data) {
        containerEl.innerHTML = `<div class="aei-dossier"><div class="aei-d-empty">Loading region dossier…</div></div>`;
        return;
      }

      const items = store.getItems(state.scope);
      const primary = store.getItem(state.selectedId, state.scope) || items[0];
      if (!primary) {
        containerEl.innerHTML = `<div class="aei-dossier"><div class="aei-d-empty">Select a region to inspect.</div></div>`;
        return;
      }

      const compare = state.compareId && state.compareId !== primary.id
        ? store.getItem(state.compareId, state.scope)
        : null;

      const baseline = store.getBaseline(state.scope);
      const monthKey = getActiveMonth(state.period);
      const pm = primary[monthKey] || primary.m2026_05 || {};
      const cm = compare ? (compare[monthKey] || compare.m2026_05 || {}) : null;

      const metricMeta = window.AEI_CONFIG.getMetricMeta(state.metric, store.data.artifact_catalog);
      const { rank, total } = computeRank(items, primary.id, state.metric, state.period);
      const regionColor = window.AEI_CONFIG.getRegionColor(primary.region, state.scope);

      const sortedOptions = [...items].sort((a, b) => a.name.localeCompare(b.name));
      const optionsHtml = [
        `<option value="">None (vs. Baseline)</option>`,
        ...sortedOptions.map(
          (d) => `<option value="${escapeHtml(d.id)}" ${compare && compare.id === d.id ? "selected" : ""}>${escapeHtml(d.name)}</option>`
        )
      ].join("");

      const showUsaDrilldown = state.scope === "world" && primary.id === "USA";

      const priCode = shortCode(primary);
      const cmpCode = shortCode(compare);

      const kpiHtml = `
        <div class="aei-d-kpi-grid">
          ${renderKpiCard({
            label: "Usage (AUI)",
            priVal: pm.aui,
            cmpVal: cm ? cm.aui : null,
            priCode,
            cmpCode,
            fmt: (v) => (v != null ? `${v.toFixed(2)}×` : "—"),
            diffFmt: (d) => formatSigned(d, 2, "×"),
            sublabel: compare ? `Share: ${(pm.usage_pct || 0).toFixed(1)}% vs ${(cm.usage_pct || 0).toFixed(1)}%` : `Share: ${(pm.usage_pct || 0).toFixed(2)}% of total`,
            deltaVal: primary.delta?.aui,
            deltaFmt: (d) => formatSigned(d, 2, "×")
          })}
          ${renderKpiCard({
            label: "Automation",
            priVal: pm.auto,
            cmpVal: cm ? cm.auto : null,
            priCode,
            cmpCode,
            fmt: (v) => (v != null ? `${v.toFixed(1)}%` : "—"),
            diffFmt: (d) => formatSigned(d, 1, " pp"),
            sublabel: compare ? `Aug: ${(pm.aug || 0).toFixed(1)}% vs ${(cm.aug || 0).toFixed(1)}%` : `${(pm.aug || 0).toFixed(1)}% Augmentation`,
            deltaVal: primary.delta?.auto,
            deltaFmt: (d) => formatSigned(d, 1, " pp")
          })}
          ${renderKpiCard({
            label: "Time Speedup",
            priVal: pm.speedup,
            cmpVal: cm ? cm.speedup : null,
            priCode,
            cmpCode,
            fmt: (v) => (v != null ? `${v.toFixed(1)}×` : "—"),
            diffFmt: (d) => formatSigned(d, 1, "×"),
            sublabel: compare ? `${priCode}: ${formatHoursMins(pm.human_hrs, pm.ai_mins)}` : formatHoursMins(pm.human_hrs, pm.ai_mins),
            deltaVal: primary.delta?.speedup,
            deltaFmt: (d) => formatSigned(d, 2, "×")
          })}
          ${renderKpiCard({
            label: "AI Autonomy",
            priVal: pm.autonomy,
            cmpVal: cm ? cm.autonomy : null,
            priCode,
            cmpCode,
            fmt: (v) => (v != null ? `${v.toFixed(2)} / 5` : "—"),
            diffFmt: (d) => formatSigned(d, 2, ""),
            sublabel: `Edu: ${pm.ai_edu != null ? `${pm.ai_edu.toFixed(1)}y` : "—"}${compare && cm?.ai_edu != null ? ` vs ${cm.ai_edu.toFixed(1)}y` : ""}`,
            deltaVal: primary.delta?.autonomy,
            deltaFmt: (d) => formatSigned(d, 2, "")
          })}
        </div>
      `;

      containerEl.innerHTML = `
        <div class="aei-dossier">
          <div class="aei-d-header">
            <div class="aei-d-title-row">
              <div>
                <h2 class="aei-d-name">${escapeHtml(primary.name)}</h2>
                <div class="aei-d-badges">
                  <span class="aei-d-region-chip" style="background:${regionColor};">${escapeHtml(primary.region || "Other")}</span>
                  <span class="aei-d-rank-pill">${rank != null ? `#${rank}` : "#—"} of ${total} · ${escapeHtml(metricMeta.shortLabel)}</span>
                </div>
              </div>
            </div>
            ${showUsaDrilldown ? `<button type="button" class="aei-d-usa-btn" data-action="explore-us">Explore 51 US States →</button>` : ""}
            <div class="aei-d-compare-row">
              <span class="aei-d-compare-label">Compare with…</span>
              <select class="aei-d-compare-select" aria-label="Compare with region">${optionsHtml}</select>
              ${compare ? `<button type="button" class="aei-d-swap-btn" data-action="swap" title="Swap primary and comparison regions">Swap ⇄</button>` : ""}
            </div>
          </div>
          ${renderReliability(primary, compare, state)}
          ${kpiHtml}
          ${renderCollabSection(primary, compare, monthKey)}
          ${renderUseCaseSection(primary, compare, monthKey)}
          ${renderDeepDiveSection(primary, compare, baseline, state, monthKey)}
        </div>
      `;

      wireEvents();
    }

    function wireEvents() {
      const usaBtn = containerEl.querySelector('[data-action="explore-us"]');
      if (usaBtn) {
        usaBtn.addEventListener("click", () => {
          store.set({ scope: "us", selectedId: "US-MD", compareId: "US-DC" });
        });
      }

      const selectEl = containerEl.querySelector(".aei-d-compare-select");
      if (selectEl) {
        selectEl.addEventListener("change", (e) => {
          const val = e.target.value;
          store.set({ compareId: val || null });
        });
      }

      const swapBtn = containerEl.querySelector('[data-action="swap"]');
      if (swapBtn) {
        swapBtn.addEventListener("click", () => {
          const { selectedId, compareId } = store.state;
          if (compareId) {
            store.set({ selectedId: compareId, compareId: selectedId });
          }
        });
      }

      containerEl.querySelectorAll(".aei-d-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextTab = btn.getAttribute("data-tab");
          if (nextTab && nextTab !== activeTab) {
            activeTab = nextTab;
            hideTip();
            render();
          }
        });
      });

      containerEl.querySelectorAll("[data-artifact]").forEach((row) => {
        row.addEventListener("click", () => {
          const aid = row.getAttribute("data-artifact");
          if (aid) {
            store.set({ selectedArtifact: aid, metric: `artifact:${aid}` });
          }
        });
      });

      containerEl.querySelectorAll("[data-tip]").forEach((el) => {
        el.addEventListener("mouseenter", (e) => {
          showTip(el.getAttribute("data-tip"), e);
        });
        el.addEventListener("mousemove", (e) => {
          moveTip(e);
        });
        el.addEventListener("mouseleave", () => {
          hideTip();
        });
      });
    }

    const unsubscribe = store.subscribe((_state, changed) => {
      if (changed && changed.size === 1 && changed.has("hoveredId")) {
        return;
      }
      render();
    });

    render();
    return { destroy: unsubscribe };
  }

  window.AEI_VIEWS = window.AEI_VIEWS || {};
  window.AEI_VIEWS.dossier = { mount };
})();
