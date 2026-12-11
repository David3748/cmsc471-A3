# The Geography of AI Work — Interactive Anthropic Economic Index Atlas

**CMSC471: Introduction to Information Visualization (Fall 2026) — Assignment 3**

David Lieman and Sevien Schulhoff (group #16)

An interactive explorable atlas analyzing how Claude is used across **121 countries** and **51 US states & Washington, D.C.** using the [Anthropic Economic Index (June 2026 "Cadences" release)](https://www.anthropic.com/economic-index).

## Concrete Visualization Problem

Headline rankings of AI adoption reduce global and regional AI usage to a single adoption score, obscuring *how* different economies actually integrate AI into real work. This interactive visualization helps students, researchers, and policymakers explore **where** Claude is adopted per capita alongside **how** usage patterns diverge across geographies—exposing three counterintuitive empirical findings directly in the data:

1. **The 90× Global & 13× US Adoption Divide**: Per-capita usage spans from Australia (`6.40×`), Singapore (`5.81×`), and Switzerland (`5.02×`) down to Tanzania (`0.07×`), and within the US from Washington, D.C. (`3.32×`) and California (`1.62×`) down to West Virginia (`0.25×`).
2. **The Automation Paradox (`r = −0.73` globally, `r = −0.57` across US states)**: Higher-adoption regions automate *less* and augment *more*—leaning into iterative collaboration—while lower-adoption regions delegate longer, higher-leverage tasks (`r = −0.81` with estimated speedup, up to `12.5×`).
3. **The Academic Calendar Pulse (April → May 2026)**: Between April and May 2026, semester-system US states plunged up to `−10.1 pp` in coursework share (Indiana, Alabama, Michigan), Pacific quarter-system states held steady (Washington `+0.07 pp`, Oregon `−0.09 pp`), and European/Australian exam schedules surged (Norway `+5.39 pp`, Australia `+3.05 pp`).

## Lead Story: The Automation Paradox

The page opens as a short scroll-driven visual essay ("The heaviest AI users automate the least"). One sticky graphic morphs from a world choropleth of usage, to a choropleth of automation share, into the adoption × automation scatter; it then resizes every dot by how much data backs it, sets thin samples aside and refits (the correlation holds: `r = −0.74` across 76 well-sampled countries), repeats the test across US states (`r = −0.72`, 32 states), and closes on the speedup that delegation buys. The essay is skippable (hero link and a floating "Skip to the atlas" pill), shared links with a URL hash jump straight to the atlas, and the closing step hands off to the explorer with the Automation Paradox story loaded, or starts the five-story auto-tour.

## Sample Size & Reliability

The release publishes shares, not counts, so each geography's share of all sampled conversations (`usage_pct`; US states rescaled by the USA's global share) is the sample-size signal. Places under 0.1% of conversations are flagged **thin** (45 of 121 countries, 19 of 51 states): hatched on the map (with a legend line and a toggle), hollow and dashed in the scatter and ternary (dot area = sample share), dashed in the Apr→May pulse, flagged in the top/bottom rankings, and explained in a dossier reliability note that also counts how many of ~1,000 fine-grained request categories cleared the privacy floor. The scatter shows the correlation with and without thin samples side by side.

## Interactive Views

- **Dual Choropleth Atlas (World ↔ US States)** with Natural Earth & Albers USA projections, microstate markers (Singapore, Malta, Bahrain, Mauritius), an East Coast small-state inset column (D.C., MD, DE, RI, etc.), 12 switchable metrics, April/May/Delta toggles, guided story pills, and a **1D brushable histogram legend**.
- **Region Dossier & Head-to-Head Comparator** with 5-mode Collaboration DNA, Use-Case Mix, and tabbed breakdowns across SOC Major Groups, Request Topics, 20 Concrete Artifacts, and O\*NET Generalized Work Activities.
- **The Automation Paradox** — customizable X/Y scatter plot with live OLS regression (`r`, `R²`) and **2D brushing** linked to the map and all views.
- **The Use-Case Triangle** — interactive ternary plot (Work × Personal × Coursework) with toggleable **April → May 2026 drift vectors**.
- **The Academic Calendar Pulse** — diverging April → May 2026 mover chart linked to the map.
- **What Each Place Actually Builds** — deterministic D3 force beeswarm across 20 concrete artifacts with one-click map coloring.
- **Time Compression & Education Lift** — interactive dumbbell explorer comparing human-only hours vs. human+AI minutes and human vs. AI education years.

## Dataset & Transformations

- **Source**: [Anthropic Economic Index](https://huggingface.co/datasets/Anthropic/EconomicIndex) (`release_2026_06_26/data/aei_claude_ai_2026-06-26.csv`, CC-BY license).
- **Raw Size**: `1,636,573` rows spanning `2026-04-01` through `2026-06-01` (April and May 2026 calendar months).
- **Transformation Pipeline**: [`scripts/build_data.py`](scripts/build_data.py) pivots the long-format CSV into a compact `640 KB` static JSON file ([`data/aei_atlas.json`](data/aei_atlas.json)) covering all `121` countries and `51` US states + D.C., computing:
  - `speedup = (human_only_time_mean * 60) / human_with_ai_time_mean`
  - `edu_gap = ai_education_years_mean - human_education_years_mean`
  - `delta = value(May 2026) - value(April 2026)`
  - Top SOC occupations, Request topics, O\*NET work activities, and 20 concrete artifact shares per geography.
  - `sample`: each geography's share of all sampled conversations per month (global %), its May reliability tier (`robust` ≥ 0.5%, `moderate` 0.1–0.5%, `thin` < 0.1%), and the count of fine-grained request categories published.

## Running Locally

No build step is required—the app is pure vanilla HTML, CSS, and JS with vendored D3 v7, TopoJSON client, and World/US TopoJSON geometries:

```bash
python3 -m http.server 8000
# Open http://localhost:8000
```

To regenerate `data/aei_atlas.json` from the raw Hugging Face CSV:

```bash
python3 scripts/build_data.py /path/to/aei_claude_ai_2026-06-26.csv
```

## Acknowledgements

- **Data**: Maxim Massenkoff, Eva Lyubich, Szymon Sacher, Zoe Hitzig, Shaoyi Zhang, Ryan Heller, and Peter McCrory, *"Anthropic Economic Index report: Cadences"* (June 26, 2026), released under CC-BY at [anthropic.com/economic-index](https://www.anthropic.com/economic-index) and [huggingface.co/datasets/Anthropic/EconomicIndex](https://huggingface.co/datasets/Anthropic/EconomicIndex).
- **Map Geometries**: [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth) and [us-atlas](https://github.com/topojson/us-atlas) (US Census Bureau).
- **Libraries**: [D3.js v7](https://d3js.org/) and [topojson-client](https://github.com/topojson/topojson-client).
- **Visualization Inspirations**: Interactive explorable essays discussed in CMSC471—Barry & Card's *Visualizing MBTA Data*, Harry Stevens' *Simulitis*, *The Pudding*, *New York Times Graphics*, and Anthropic's Economic Index visual reports.

## Live Demo

Published via GitHub Pages at: `https://david3748.github.io/cmsc471-A3/`
