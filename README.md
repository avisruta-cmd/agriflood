# AgriFlood — Crop-Specific Moisture Risk & Regulation Platform

**AgriFlood** is a multi-page IoT + Bioinformatics web dashboard built with **React**, **Tailwind CSS v4**, **React Router**, and **Recharts**. It evaluates real-time root-zone soil moisture (`0–100%`) against crop- and cultivar-specific physiological thresholds, automatically driving closed-loop irrigation and drainage actuators.

---

## Key Capabilities

- **Obsidian Glassmorphic Telemetry UI:** Deep `#0B0F17` canvas with translucent cards (`backdrop-blur`), `Plus Jakarta Sans` / `Inter` typography, and `JetBrains Mono` sensor readouts.
- **Persistent Global State & Demo Simulation Bar:** Shared React Context stores the active field plot, crop, cultivar genotype, growth stage (`Vegetative` / `Reproductive`), live simulated soil moisture, `Auto` / `Manual` control mode, pump/valve actuator states, and event timeline across all routes. Includes an interactive Soil Moisture slider and `Optimal`, `Drought`, and `Waterlogged` quick presets on every page.
- **9-Genotype Bioinformatics Matrix:** Built-in threshold database covering 3 crops × 3 cultivars each (**Rice**, **Maize**, **Wheat**) with genetic markers, saturation tolerance windows, and moisture comfort bands—plus an **Add New Genotype** modal for runtime extensibility.
- **Closed-Loop Risk & Actuator Automation (`Auto` Mode):**
  - **SAFE (Emerald):** Soil moisture inside comfort band (outside the 5% pre-stress buffer).
  - **WARNING (Amber):** Soil moisture within `5%` of `minMoisturePct` or `maxMoisturePct` bounds.
  - **DANGER (Crimson):** Soil moisture `< minMoisturePct` (drought stress) or `> maxMoisturePct` (excess saturation / hypoxia).
  - **Water Pump (`RELAY_CH1`):** Switches `ON — IRRIGATING` below `minMoisturePct` until moisture recovers inside the prescribed range (with `±2%` hysteresis).
  - **Solenoid Drain Valve (`RELAY_CH2`):** Switches `OPEN — DRAINING` above `maxMoisturePct` until moisture returns inside safe bounds.

---

## Pages & Routes

| Route | Page | Highlights |
| :--- | :--- | :--- |
| `/` | **Live Telemetry Dashboard** | Hero biological verdict banner, indicator mirror pill, 3-step Crop → Genotype → Stage selector, 3-zone moisture target band gauge, Auto/Manual actuator controls, and live Recharts area chart with dynamic dashed threshold lines. |
| `/genotypes` | **Bioinformatics Genotype Atlas** | Filter tabs (`All`, `Rice`, `Maize`, `Wheat`), 9 cultivar cards with one-click **Load into Live Dashboard**, and **Add New Genotype** modal. |
| `/alerts` | **Alert & Event Logs** | Filterable & searchable audit timeline of risk transitions, genotype swaps, and actuator actions, plus Twilio SMS preview settings. |

---

## Built-in Genotype Threshold Matrix

| Crop | Cultivar | Genetic Marker | Tolerance | Max Saturation | Moisture Band |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Rice** | `Swarna-Sub1` | `Sub1A Gene` | Tolerant | 14+ Days | 65%–92% |
| **Rice** | `IR64` | `Partial SUB1 QTL` | Moderate | 7 Days | 60%–88% |
| **Rice** | `Basmati-370` | `SNORKEL-Deficient` | Sensitive | 3 Days | 55%–82% |
| **Maize** | `DKC-9144` | `Aerenchyma Formation` | Tolerant | 5 Days | 50%–78% |
| **Maize** | `Pioneer-3396` | `ADH1-Moderate` | Moderate | 3 Days | 48%–74% |
| **Maize** | `DHM-117` | `Low Root Cortical Porosity` | Sensitive | <36 Hours | 45%–70% |
| **Wheat** | `KRL-210` | `Waterlogging-Tolerant` | Tolerant | 4 Days | 45%–75% |
| **Wheat** | `HD-3086` | `Moderate Root Aerenchyma` | Moderate | 48 Hours | 45%–72% |
| **Wheat** | `HD-2967` | `Low Hypoxia Tolerance` | Sensitive | <24 Hours | 45%–70% |

---

## Tech Stack

- **Frontend:** React 19, Vite 6, React Router (`react-router-dom` v7)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Charts & Icons:** Recharts, Lucide React

---

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── components/
    │   ├── ShellLayout.jsx
    │   └── StatusBadges.jsx
    ├── context/
    │   └── AgriFloodContext.jsx
    ├── data/
    │   ├── genotypes.json
    │   └── initialNodesAndLogs.js
    ├── pages/
    │   ├── LiveTelemetryPage.jsx
    │   ├── GenotypeAtlasPage.jsx
    │   └── AlertsLogsPage.jsx
    └── utils/
        └── riskEngine.js
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build production bundle
npm run build
```
