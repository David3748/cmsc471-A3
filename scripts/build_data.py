#!/usr/bin/env python3
"""
Transform raw Anthropic Economic Index (June 2026 Cadences release) CSV into
compact, structured JSON for the interactive Geographic Atlas web app.

Source: https://huggingface.co/datasets/Anthropic/EconomicIndex
File:   release_2026_06_26/data/aei_claude_ai_2026-06-26.csv (CC-BY)
"""

import csv
import json
import os
import sys
from collections import defaultdict

RAW_CSV = sys.argv[1] if len(sys.argv) > 1 else "/tmp/aei-ff3ad6a1/aei_claude_ai_2026-06-26.csv"
WORLD_TOPO = os.path.join(os.path.dirname(__file__), "..", "data", "geo", "countries-110m.json")
US_TOPO = os.path.join(os.path.dirname(__file__), "..", "data", "geo", "states-10m.json")
OUT_JSON = os.path.join(os.path.dirname(__file__), "..", "data", "aei_atlas.json")

# ISO-3 -> (ISO-3166 numeric 3-digit string, Display Name, World Region, [lon, lat] fallback)
COUNTRY_META = {
    "AGO": ("024", "Angola", "Sub-Saharan Africa", [17.87, -11.20]),
    "ALB": ("008", "Albania", "Europe", [20.17, 41.15]),
    "ARE": ("784", "United Arab Emirates", "MENA", [53.85, 23.42]),
    "ARG": ("032", "Argentina", "Americas", [-63.62, -38.42]),
    "ARM": ("051", "Armenia", "Europe & Central Asia", [45.04, 40.07]),
    "AUS": ("036", "Australia", "Asia-Pacific", [133.78, -25.27]),
    "AUT": ("040", "Austria", "Europe", [14.55, 47.52]),
    "AZE": ("031", "Azerbaijan", "Europe & Central Asia", [47.58, 40.14]),
    "BEL": ("056", "Belgium", "Europe", [4.47, 50.50]),
    "BEN": ("204", "Benin", "Sub-Saharan Africa", [2.32, 9.31]),
    "BFA": ("854", "Burkina Faso", "Sub-Saharan Africa", [-1.56, 12.24]),
    "BGD": ("050", "Bangladesh", "Asia-Pacific", [90.36, 23.68]),
    "BGR": ("100", "Bulgaria", "Europe", [25.49, 42.73]),
    "BHR": ("048", "Bahrain", "MENA", [50.55, 26.07]),
    "BIH": ("070", "Bosnia & Herzegovina", "Europe", [17.68, 43.92]),
    "BOL": ("068", "Bolivia", "Americas", [-63.59, -16.29]),
    "BRA": ("076", "Brazil", "Americas", [-51.93, -14.24]),
    "BWA": ("072", "Botswana", "Sub-Saharan Africa", [24.68, -22.33]),
    "CAN": ("124", "Canada", "Americas", [-106.35, 56.13]),
    "CHE": ("756", "Switzerland", "Europe", [8.23, 46.82]),
    "CHL": ("152", "Chile", "Americas", [-71.54, -35.68]),
    "CIV": ("384", "Côte d'Ivoire", "Sub-Saharan Africa", [-5.55, 7.54]),
    "CMR": ("120", "Cameroon", "Sub-Saharan Africa", [12.35, 7.37]),
    "COG": ("178", "Republic of the Congo", "Sub-Saharan Africa", [15.83, -0.23]),
    "COL": ("170", "Colombia", "Americas", [-74.30, 4.57]),
    "CRI": ("188", "Costa Rica", "Americas", [-83.75, 9.75]),
    "CYP": ("196", "Cyprus", "Europe", [33.43, 35.13]),
    "CZE": ("203", "Czechia", "Europe", [15.47, 49.82]),
    "DEU": ("276", "Germany", "Europe", [10.45, 51.17]),
    "DNK": ("208", "Denmark", "Europe", [9.50, 56.26]),
    "DOM": ("214", "Dominican Republic", "Americas", [-70.16, 18.74]),
    "DZA": ("012", "Algeria", "MENA", [1.66, 28.03]),
    "ECU": ("218", "Ecuador", "Americas", [-78.18, -1.83]),
    "EGY": ("818", "Egypt", "MENA", [30.80, 26.82]),
    "ESP": ("724", "Spain", "Europe", [-3.75, 40.46]),
    "EST": ("233", "Estonia", "Europe", [25.01, 58.60]),
    "FIN": ("246", "Finland", "Europe", [25.75, 61.92]),
    "FRA": ("250", "France", "Europe", [2.21, 46.23]),
    "GBR": ("826", "United Kingdom", "Europe", [-3.44, 55.38]),
    "GEO": ("268", "Georgia", "Europe & Central Asia", [43.36, 42.32]),
    "GHA": ("288", "Ghana", "Sub-Saharan Africa", [-1.02, 7.95]),
    "GRC": ("300", "Greece", "Europe", [21.82, 39.07]),
    "GTM": ("320", "Guatemala", "Americas", [-90.23, 15.78]),
    "HND": ("340", "Honduras", "Americas", [-86.24, 15.20]),
    "HRV": ("191", "Croatia", "Europe", [15.20, 45.10]),
    "HTI": ("332", "Haiti", "Americas", [-72.29, 18.97]),
    "HUN": ("348", "Hungary", "Europe", [19.50, 47.16]),
    "IDN": ("360", "Indonesia", "Asia-Pacific", [113.92, -0.79]),
    "IND": ("356", "India", "Asia-Pacific", [78.96, 20.59]),
    "IRL": ("372", "Ireland", "Europe", [-8.24, 53.41]),
    "IRQ": ("368", "Iraq", "MENA", [43.68, 33.22]),
    "ISL": ("352", "Iceland", "Europe", [-19.02, 64.96]),
    "ISR": ("376", "Israel", "MENA", [34.85, 31.05]),
    "ITA": ("380", "Italy", "Europe", [12.57, 41.87]),
    "JAM": ("388", "Jamaica", "Americas", [-77.30, 18.11]),
    "JOR": ("400", "Jordan", "MENA", [36.24, 30.59]),
    "JPN": ("392", "Japan", "Asia-Pacific", [138.25, 36.20]),
    "KAZ": ("398", "Kazakhstan", "Europe & Central Asia", [66.92, 48.02]),
    "KEN": ("404", "Kenya", "Sub-Saharan Africa", [37.91, -0.02]),
    "KGZ": ("417", "Kyrgyzstan", "Europe & Central Asia", [74.77, 41.20]),
    "KHM": ("116", "Cambodia", "Asia-Pacific", [104.99, 12.57]),
    "KOR": ("410", "South Korea", "Asia-Pacific", [127.77, 35.91]),
    "KWT": ("414", "Kuwait", "MENA", [47.48, 29.31]),
    "LBN": ("422", "Lebanon", "MENA", [35.86, 33.85]),
    "LKA": ("144", "Sri Lanka", "Asia-Pacific", [80.77, 7.87]),
    "LTU": ("440", "Lithuania", "Europe", [23.88, 55.17]),
    "LUX": ("442", "Luxembourg", "Europe", [6.13, 49.82]),
    "LVA": ("428", "Latvia", "Europe", [24.60, 56.88]),
    "MAR": ("504", "Morocco", "MENA", [-7.09, 31.79]),
    "MDA": ("498", "Moldova", "Europe", [28.37, 47.41]),
    "MDG": ("450", "Madagascar", "Sub-Saharan Africa", [46.87, -18.77]),
    "MEX": ("484", "Mexico", "Americas", [-102.55, 23.63]),
    "MKD": ("807", "North Macedonia", "Europe", [21.75, 41.61]),
    "MLT": ("470", "Malta", "Europe", [14.38, 35.94]),
    "MNG": ("496", "Mongolia", "Asia-Pacific", [103.85, 46.86]),
    "MOZ": ("508", "Mozambique", "Sub-Saharan Africa", [35.53, -18.67]),
    "MUS": ("480", "Mauritius", "Sub-Saharan Africa", [57.55, -20.35]),
    "MYS": ("458", "Malaysia", "Asia-Pacific", [101.98, 4.21]),
    "NAM": ("516", "Namibia", "Sub-Saharan Africa", [18.49, -22.96]),
    "NGA": ("566", "Nigeria", "Sub-Saharan Africa", [8.68, 9.08]),
    "NLD": ("528", "Netherlands", "Europe", [5.29, 52.13]),
    "NOR": ("578", "Norway", "Europe", [8.47, 60.47]),
    "NPL": ("524", "Nepal", "Asia-Pacific", [84.12, 28.39]),
    "NZL": ("554", "New Zealand", "Asia-Pacific", [174.89, -40.90]),
    "OMN": ("512", "Oman", "MENA", [55.98, 21.47]),
    "PAK": ("586", "Pakistan", "Asia-Pacific", [69.35, 30.38]),
    "PAN": ("591", "Panama", "Americas", [-80.78, 8.54]),
    "PER": ("604", "Peru", "Americas", [-75.02, -9.19]),
    "PHL": ("608", "Philippines", "Asia-Pacific", [121.77, 12.88]),
    "POL": ("616", "Poland", "Europe", [19.15, 51.92]),
    "PRI": ("630", "Puerto Rico", "Americas", [-66.59, 18.22]),
    "PRT": ("620", "Portugal", "Europe", [-8.22, 39.40]),
    "PRY": ("600", "Paraguay", "Americas", [-58.44, -23.44]),
    "PSE": ("275", "Palestine", "MENA", [35.23, 31.95]),
    "QAT": ("634", "Qatar", "MENA", [51.18, 25.35]),
    "ROU": ("642", "Romania", "Europe", [24.97, 45.94]),
    "RWA": ("646", "Rwanda", "Sub-Saharan Africa", [29.87, -1.94]),
    "SAU": ("682", "Saudi Arabia", "MENA", [45.08, 23.89]),
    "SEN": ("686", "Senegal", "Sub-Saharan Africa", [-14.45, 14.50]),
    "SGP": ("702", "Singapore", "Asia-Pacific", [103.82, 1.35]),
    "SLV": ("222", "El Salvador", "Americas", [-88.90, 13.79]),
    "SRB": ("688", "Serbia", "Europe", [21.01, 44.02]),
    "SVK": ("703", "Slovakia", "Europe", [19.70, 48.67]),
    "SVN": ("705", "Slovenia", "Europe", [15.00, 46.15]),
    "SWE": ("752", "Sweden", "Europe", [18.64, 60.13]),
    "TGO": ("768", "Togo", "Sub-Saharan Africa", [0.82, 8.62]),
    "THA": ("764", "Thailand", "Asia-Pacific", [100.99, 15.87]),
    "TTO": ("780", "Trinidad & Tobago", "Americas", [-61.22, 10.69]),
    "TUN": ("788", "Tunisia", "MENA", [9.54, 33.89]),
    "TUR": ("792", "Turkey", "MENA", [35.24, 38.96]),
    "TWN": ("158", "Taiwan", "Asia-Pacific", [120.96, 23.70]),
    "TZA": ("834", "Tanzania", "Sub-Saharan Africa", [34.89, -6.37]),
    "UGA": ("800", "Uganda", "Sub-Saharan Africa", [32.29, 1.37]),
    "UKR": ("804", "Ukraine", "Europe", [31.17, 48.38]),
    "URY": ("858", "Uruguay", "Americas", [-55.77, -32.52]),
    "USA": ("840", "United States", "Americas", [-95.71, 37.09]),
    "UZB": ("860", "Uzbekistan", "Europe & Central Asia", [64.59, 41.38]),
    "VNM": ("704", "Vietnam", "Asia-Pacific", [108.28, 14.06]),
    "ZAF": ("710", "South Africa", "Sub-Saharan Africa", [22.94, -30.56]),
    "ZMB": ("894", "Zambia", "Sub-Saharan Africa", [27.85, -13.13]),
    "ZWE": ("716", "Zimbabwe", "Sub-Saharan Africa", [29.15, -19.02]),
}

# US state ISO-3166-2 -> (FIPS, Name, Census Region)
US_STATE_META = {
    "US-AL": ("01", "Alabama", "South"),
    "US-AK": ("02", "Alaska", "West"),
    "US-AZ": ("04", "Arizona", "West"),
    "US-AR": ("05", "Arkansas", "South"),
    "US-CA": ("06", "California", "West"),
    "US-CO": ("08", "Colorado", "West"),
    "US-CT": ("09", "Connecticut", "Northeast"),
    "US-DE": ("10", "Delaware", "South"),
    "US-DC": ("11", "District of Columbia", "South"),
    "US-FL": ("12", "Florida", "South"),
    "US-GA": ("13", "Georgia", "South"),
    "US-HI": ("15", "Hawaii", "West"),
    "US-ID": ("16", "Idaho", "West"),
    "US-IL": ("17", "Illinois", "Midwest"),
    "US-IN": ("18", "Indiana", "Midwest"),
    "US-IA": ("19", "Iowa", "Midwest"),
    "US-KS": ("20", "Kansas", "Midwest"),
    "US-KY": ("21", "Kentucky", "South"),
    "US-LA": ("22", "Louisiana", "South"),
    "US-ME": ("23", "Maine", "Northeast"),
    "US-MD": ("24", "Maryland", "South"),
    "US-MA": ("25", "Massachusetts", "Northeast"),
    "US-MI": ("26", "Michigan", "Midwest"),
    "US-MN": ("27", "Minnesota", "Midwest"),
    "US-MS": ("28", "Mississippi", "South"),
    "US-MO": ("29", "Missouri", "Midwest"),
    "US-MT": ("30", "Montana", "West"),
    "US-NE": ("31", "Nebraska", "Midwest"),
    "US-NV": ("32", "Nevada", "West"),
    "US-NH": ("33", "New Hampshire", "Northeast"),
    "US-NJ": ("34", "New Jersey", "Northeast"),
    "US-NM": ("35", "New Mexico", "West"),
    "US-NY": ("36", "New York", "Northeast"),
    "US-NC": ("37", "North Carolina", "South"),
    "US-ND": ("38", "North Dakota", "Midwest"),
    "US-OH": ("39", "Ohio", "Midwest"),
    "US-OK": ("40", "Oklahoma", "South"),
    "US-OR": ("41", "Oregon", "West"),
    "US-PA": ("42", "Pennsylvania", "Northeast"),
    "US-RI": ("44", "Rhode Island", "Northeast"),
    "US-SC": ("45", "South Carolina", "South"),
    "US-SD": ("46", "South Dakota", "Midwest"),
    "US-TN": ("47", "Tennessee", "South"),
    "US-TX": ("48", "Texas", "South"),
    "US-UT": ("49", "Utah", "West"),
    "US-VT": ("50", "Vermont", "Northeast"),
    "US-VA": ("51", "Virginia", "South"),
    "US-WA": ("53", "Washington", "West"),
    "US-WV": ("54", "West Virginia", "South"),
    "US-WI": ("55", "Wisconsin", "Midwest"),
    "US-WY": ("56", "Wyoming", "West"),
}

ARTIFACT_CATALOG = [
    {"id": "explanation_or_answer", "label": "Explanation / Answer", "group": "Learning"},
    {"id": "advice_or_recommendation", "label": "Advice / Recommendation", "group": "Strategy"},
    {"id": "code_fix_or_debug", "label": "Code Fix / Debug", "group": "Code & Tech"},
    {"id": "document_or_report", "label": "Document / Report", "group": "Writing"},
    {"id": "analysis_or_summary", "label": "Analysis / Summary", "group": "Analysis"},
    {"id": "script_or_snippet", "label": "Script / Snippet", "group": "Code & Tech"},
    {"id": "creative_writing", "label": "Creative Writing", "group": "Creative"},
    {"id": "app_or_website", "label": "App / Website", "group": "Code & Tech"},
    {"id": "plan_or_strategy", "label": "Plan / Strategy", "group": "Strategy"},
    {"id": "email_or_message", "label": "Email / Message", "group": "Writing"},
    {"id": "educational_material", "label": "Educational Material", "group": "Learning"},
    {"id": "translation", "label": "Translation", "group": "Writing"},
    {"id": "academic_paper_or_thesis", "label": "Academic Paper", "group": "Learning"},
    {"id": "math_or_calculation", "label": "Math / Calculation", "group": "Analysis"},
    {"id": "marketing_or_social_content", "label": "Marketing / Social", "group": "Writing"},
    {"id": "data_or_spreadsheet", "label": "Data / Spreadsheet", "group": "Analysis"},
    {"id": "config_or_infra", "label": "Config / Infra", "group": "Code & Tech"},
    {"id": "blog_or_article", "label": "Blog / Article", "group": "Writing"},
    {"id": "resume_or_job_application", "label": "Resume / Job App", "group": "Writing"},
    {"id": "idea_or_brainstorm", "label": "Idea / Brainstorm", "group": "Creative"},
]
TRACKED_ARTIFACTS = {a["id"] for a in ARTIFACT_CATALOG}

METRIC_MAP = {
    "usage_per_capita_index": "aui",
    "usage_pct": "usage_pct",
    "use_case_work_pct": "work",
    "use_case_personal_pct": "personal",
    "use_case_coursework_pct": "coursework",
    "collaboration_bucket_automation_pct": "auto",
    "collaboration_bucket_augmentation_pct": "aug",
    "collaboration_directive_pct": "directive",
    "collaboration_feedback_loop_pct": "feedback",
    "collaboration_task_iteration_pct": "iteration",
    "collaboration_learning_pct": "learning",
    "collaboration_validation_pct": "validation",
    "collaboration_none_pct": "collab_none",
    "ai_autonomy_mean": "autonomy",
    "ai_education_years_mean": "ai_edu",
    "human_education_years_mean": "human_edu",
    "human_only_time_mean": "human_hrs",
    "human_with_ai_time_mean": "ai_mins",
    "multitasking_pct": "multitasking",
    "human_only_ability_pct": "human_only",
}


def pack_metrics(raw_dict):
    out = {}
    artifacts = {}
    for k, v in raw_dict.items():
        if k in METRIC_MAP:
            out[METRIC_MAP[k]] = round(v, 2)
        elif k.startswith("artifact_") and k.endswith("_pct"):
            aid = k[len("artifact_"):-len("_pct")]
            if aid in TRACKED_ARTIFACTS:
                artifacts[aid] = round(v, 2)
    # Derived metrics
    if "human_hrs" in out and "ai_mins" in out and out["ai_mins"] > 0:
        out["speedup"] = round((out["human_hrs"] * 60.0) / out["ai_mins"], 2)
    if "ai_edu" in out and "human_edu" in out:
        out["edu_gap"] = round(out["ai_edu"] - out["human_edu"], 2)
    out["artifacts"] = artifacts
    return out


def compute_deltas(m_apr, m_may):
    keys = ["aui", "usage_pct", "work", "personal", "coursework", "auto", "aug", "autonomy", "speedup", "ai_edu", "human_edu", "edu_gap", "human_hrs", "ai_mins", "human_only"]
    delta = {}
    for k in keys:
        if k in m_apr and k in m_may:
            delta[k] = round(m_may[k] - m_apr[k], 2)
    return delta


# Reliability tiers on each geography's share of ALL sampled conversations (global %).
# The release publishes no raw counts, so usage share is the sample-size signal.
SAMPLE_TIERS = [(0.5, "robust"), (0.1, "moderate"), (0.0, "thin")]


def sample_tier(share):
    if share is None:
        return None
    for floor, name in SAMPLE_TIERS:
        if share >= floor:
            return name
    return "thin"


def build_sample(share_apr, share_may, nodes_apr, nodes_may):
    """Sample-size block: global share of sampled conversations per month (%),
    the May reliability tier, and the published fine-grained request categories."""
    r = lambda v: None if v is None else round(v, 4)
    return {
        "m2026_04": r(share_apr),
        "m2026_05": r(share_may),
        "tier": sample_tier(share_may),
        "detail_nodes": {"m2026_04": nodes_apr, "m2026_05": nodes_may},
    }


def main():
    with open(WORLD_TOPO, encoding="utf-8") as f:
        world_topo = json.load(f)
    world_ids = {str(g.get("id", "")).zfill(3) for g in world_topo["objects"]["countries"]["geometries"] if g.get("id") is not None}

    overall = defaultdict(dict)       # (month, level, geo_id) -> metric_id -> val
    cats = defaultdict(list)          # (level, geo_id, cat_name, hlevel) -> [(node, val)]
    # Sample-depth proxy: how many fine-grained request categories (hierarchy level 0)
    # cleared Anthropic's privacy/sample floor for each geography & month.
    detail_nodes = defaultdict(int)   # (month, level, geo_id) -> count
    sample_targets = {
        ("AUS", "usage_per_capita_index"),
        ("SGP", "usage_per_capita_index"),
        ("USA", "collaboration_bucket_automation_pct"),
        ("US-MD", "usage_per_capita_index"),
        ("NOR", "use_case_coursework_pct"),
        ("ZWE", "human_only_time_mean"),
    }
    seen_samples = set()
    sample_rows = []
    raw_row_count = 0

    with open(RAW_CSV, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            raw_row_count += 1
            key = (row["geo_id"], row["metric_id"])
            if key in sample_targets and key not in seen_samples and row["category_name"] == "overall" and row["date_start"] == "2026-05-01":
                seen_samples.add(key)
                sample_rows.append(dict(row))

            month = row["date_start"][:7]
            gl = row["geo_level"]
            gid = row["geo_id"]

            if gl == "subregion" and gid not in US_STATE_META:
                continue

            if row["category_name"] == "request" and row["hierarchy_level"] == "0" and row["metric_id"] == "pct":
                detail_nodes[(month, gl, gid)] += 1

            if row["category_name"] == "overall":
                overall[(month, gl, gid)][row["metric_id"]] = float(row["value"])
            elif row["metric_id"] == "pct" and month == "2026-05":
                cat = row["category_name"]
                hl = row["hierarchy_level"]
                if (cat == "soc_occupation" and hl in ("0", "1")) or (cat == "request" and hl == "2") or (cat == "onet" and hl == "3"):
                    cats[(gl, gid, cat, hl)].append((row["node_name"], round(float(row["value"]), 2)))

    def top_list(gl, gid, cat, hl, limit=8):
        items = cats.get((gl, gid, cat, hl), [])
        items.sort(key=lambda x: -x[1])
        return [{"name": n, "pct": p} for n, p in items[:limit]]

    # Build Global summary
    global_obj = {
        "m2026_04": pack_metrics(overall[("2026-04", "global", "GLOBAL")]),
        "m2026_05": pack_metrics(overall[("2026-05", "global", "GLOBAL")]),
        "soc": top_list("global", "GLOBAL", "soc_occupation", "1", 10),
        "soc_detailed": top_list("global", "GLOBAL", "soc_occupation", "0", 8),
        "requests": top_list("global", "GLOBAL", "request", "2", 10),
        "onet": top_list("global", "GLOBAL", "onet", "3", 8),
    }
    global_obj["delta"] = compute_deltas(global_obj["m2026_04"], global_obj["m2026_05"])

    # Build Countries
    countries = []
    missing_poly = []
    for iso3 in sorted(COUNTRY_META.keys()):
        if ("2026-05", "country", iso3) not in overall:
            continue
        num_id, name, region, coords = COUNTRY_META[iso3]
        in_topo = num_id in world_ids
        if not in_topo:
            missing_poly.append((iso3, name))
        m_apr = pack_metrics(overall[("2026-04", "country", iso3)])
        m_may = pack_metrics(overall[("2026-05", "country", iso3)])
        sample = build_sample(
            overall[("2026-04", "country", iso3)].get("usage_pct"),
            overall[("2026-05", "country", iso3)].get("usage_pct"),
            detail_nodes[("2026-04", "country", iso3)],
            detail_nodes[("2026-05", "country", iso3)],
        )
        countries.append({
            "id": iso3,
            "numId": num_id,
            "name": name,
            "region": region,
            "coords": coords,
            "isMicrostate": (not in_topo) or iso3 in ("LUX", "CYP", "TTO", "JAM", "PSE", "LBN", "QAT", "KWT"),
            "hasPolygon": in_topo,
            "m2026_04": m_apr,
            "m2026_05": m_may,
            "delta": compute_deltas(m_apr, m_may),
            "sample": sample,
            "soc": top_list("country", iso3, "soc_occupation", "1", 8),
            "soc_detailed": top_list("country", iso3, "soc_occupation", "0", 6),
            "requests": top_list("country", iso3, "request", "2", 8),
            "onet": top_list("country", iso3, "onet", "3", 6),
        })

    # Build US States (50 states + DC). State usage_pct is a share of US usage,
    # so scale by the USA's global share to put states on the same sample basis.
    usa_share = {
        m: overall[(m, "country", "USA")].get("usage_pct")
        for m in ("2026-04", "2026-05")
    }

    def state_global_share(month, code):
        v = overall[(month, "subregion", code)].get("usage_pct")
        if v is None or usa_share[month] is None:
            return None
        return v * usa_share[month] / 100.0

    states = []
    for code in sorted(US_STATE_META.keys()):
        if ("2026-05", "subregion", code) not in overall:
            continue
        fips, name, region = US_STATE_META[code]
        m_apr = pack_metrics(overall[("2026-04", "subregion", code)])
        m_may = pack_metrics(overall[("2026-05", "subregion", code)])
        sample = build_sample(
            state_global_share("2026-04", code),
            state_global_share("2026-05", code),
            detail_nodes[("2026-04", "subregion", code)],
            detail_nodes[("2026-05", "subregion", code)],
        )
        states.append({
            "id": code,
            "abbr": code.split("-")[1],
            "fips": fips,
            "name": name,
            "region": region,
            "m2026_04": m_apr,
            "m2026_05": m_may,
            "delta": compute_deltas(m_apr, m_may),
            "sample": sample,
            "soc": top_list("subregion", code, "soc_occupation", "1", 8),
            "soc_detailed": top_list("subregion", code, "soc_occupation", "0", 6),
            "requests": top_list("subregion", code, "request", "2", 8),
            "onet": top_list("subregion", code, "onet", "3", 6),
        })

    # US national baseline (from USA country row)
    us_baseline = next(c for c in countries if c["id"] == "USA")

    payload = {
        "metadata": {
            "source": "Anthropic Economic Index — June 2026 Release ('Cadences')",
            "url": "https://www.anthropic.com/economic-index",
            "dataset_url": "https://huggingface.co/datasets/Anthropic/EconomicIndex",
            "license": "CC-BY",
            "raw_file": "release_2026_06_26/data/aei_claude_ai_2026-06-26.csv",
            "raw_row_count": raw_row_count,
            "periods": ["2026-04", "2026-05"],
            "country_count": len(countries),
            "us_state_count": len(states),
            "derived_metrics": {
                "speedup": "(human_only_time_mean * 60) / human_with_ai_time_mean",
                "edu_gap": "ai_education_years_mean - human_education_years_mean",
                "delta": "value(May 2026) - value(April 2026)",
            },
            "sample_raw_rows": sample_rows,
            "sample_size": {
                "basis": "Share of all sampled Claude.ai conversations (global %), from usage_pct; US states = state share of US usage x USA share of global usage.",
                "tiers": {"robust": ">= 0.5%", "moderate": "0.1% to 0.5%", "thin": "< 0.1%"},
                "detail_nodes": "Count of fine-grained request categories (request, hierarchy level 0) published for the geography; categories below the privacy floor are suppressed.",
                "global_detail_nodes": {
                    "m2026_04": detail_nodes[("2026-04", "global", "GLOBAL")],
                    "m2026_05": detail_nodes[("2026-05", "global", "GLOBAL")],
                },
            },
        },
        "artifact_catalog": ARTIFACT_CATALOG,
        "global": global_obj,
        "us_baseline": {
            "m2026_04": us_baseline["m2026_04"],
            "m2026_05": us_baseline["m2026_05"],
            "delta": us_baseline["delta"],
            "soc": us_baseline["soc"],
            "requests": us_baseline["requests"],
        },
        "countries": countries,
        "states": states,
    }

    os.makedirs(os.path.dirname(OUT_JSON), exist_ok=True)
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(payload, f, separators=(",", ":"))

    size_kb = os.path.getsize(OUT_JSON) / 1024.0
    print(f"Wrote {OUT_JSON} ({size_kb:.1f} KB)")
    print(f"Raw rows: {raw_row_count:,} | Countries: {len(countries)} | US States+DC: {len(states)}")
    print(f"Countries rendered as microstate markers (no 110m poly): {missing_poly}")


if __name__ == "__main__":
    main()
