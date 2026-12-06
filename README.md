# AgriFlood — Crop-Specific Flood Risk & Moisture Regulation Platform

**AgriFlood** is a multi-page IoT + Bioinformatics web dashboard built with **React**, **Tailwind CSS v4**, **React Router**, and **Recharts**. It evaluates real-time standing water depth (`0–30 cm`) and root-zone soil moisture (`0–100%`) against crop- and cultivar-specific physiological thresholds, automatically driving closed-loop irrigation and flood drainage actuators.

---

## Key Capabilities

- **Obsidian Glassmorphic Telemetry UI:** Deep `#0B0F17` canvas with translucent cards (`backdrop-blur`), `Plus Jakarta Sans` / `Inter` typography, and `JetBrains Mono` sensor readouts.
- **Persistent Global State & Demo Simulation Bar:** Shared React Context stores the active field node, crop, cultivar genotype, growth stage (`Vegetative` / `Reproductive`), live simulated water level & soil moisture, `Auto` / `Manual` control mode, pump/valve actuator states, and event timeline across all routes. Includes interactive simulation sliders and `Optimal`, `Drought`, and `Flash Flood` quick presets on every page.
- **9-Genotype Bioinformatics Matrix:** Built-in threshold database covering 3 crops × 3 cultivars each (**Rice**, **Maize**, **Wheat**) with genetic markers, submergence survival windows, stage-specific depth ceilings, and moisture comfort bands—plus an **Add New Genotype** modal for runtime extensibility.
- **Closed-Loop Risk & Actuator Automation (`Auto` Mode):**
  - **SAFE (Emerald):** Water depth `< 75%` of critical limit and soil moisture inside comfort band (outside the 5% pre-stress buffer).
  - **WARNING (Amber):** Water depth `75%–100%` of critical limit or soil moisture within `5%` of min/max bounds.
  - **DANGER (Crimson):** Water depth exceeds critical limit, moisture `< minMoisturePct` (drought stress), or moisture `> maxMoisturePct` (submergence hypoxia).
  - **Water Pump (`RELAY_CH1`):** Switches `ON — IRRIGATING` below `minMoisturePct` until moisture recovers inside the prescribed range (with configurable hysteresis).
  - **Solenoid Drain Valve (`RELAY_CH2`):** Switches `OPEN — DRAINING` above `maxMoisturePct` or critical depth until levels return inside safe bounds.

---

## Pages & Routes

| Route | Page | Highlights |
| :--- | :--- | :--- |
| `/` | **Live Telemetry Dashboard** | Hero biological verdict banner, ESP32 LED/buzzer mirror pill, 3-step Crop → Genotype → Stage selector, vertical liquid-level tube gauge, 3-zone moisture target band gauge, Auto/Manual actuator controls, and live Recharts area chart with dynamic dashed threshold lines. |
| `/genotypes` | **Bioinformatics Genotype Atlas** | Filter tabs (`All`, `Rice`, `Maize`, `Wheat`), 9 cultivar cards with one-click **Load into Live Dashboard**, and **Add New Genotype** modal. |
| `/nodes` | **Field Nodes & Hardware** | Multi-node ESP32/Arduino health cards (Solar + 18650 Li-ion battery, signal strength, `90dB Buzzer / 50m LED Range`), 3-component hardware topology, sampling/density/hysteresis/noise-filter calibration, and **Register New Node** modal. |
| `/alerts` | **Alert & Event Logs** | Filterable & searchable audit timeline of risk transitions, genotype swaps, and actuator actions, plus WebSocket UI alert toggle, Twilio SMS preview, and Offline Edge Fallback status card. |

---

## Built-in Genotype Threshold Matrix

| Crop | Cultivar | Genetic Marker | Tolerance | Max Submergence | Veg / Repro Depth | Moisture Band |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Rice** | `Swarna-Sub1` | `Sub1A Gene` | Tolerant | 14+ Days | 24 cm / 17 cm | 65%–92% |
| **Rice** | `IR64` | `Partial SUB1 QTL` | Moderate | 7 Days | 16 cm / 11 cm | 60%–88% |
| **Rice** | `Basmati-370` | `SNORKEL-Deficient` | Sensitive | 3 Days | 10 cm / 7 cm | 55%–82% |
| **Maize** | `DKC-9144` | `Aerenchyma Formation` | Tolerant | 5 Days | 15 cm / 10 cm | 50%–78% |
| **Maize** | `Pioneer-3396` | `ADH1-Moderate` | Moderate | 3 Days | 10 cm / 7 cm | 48%–74% |
| **Maize** | `DHM-117` | `Low Root Cortical Porosity` | Sensitive | <36 Hours | 6 cm / 4 cm | 45%–70% |
| **Wheat** | `KRL-210` | `Waterlogging-Tolerant` | Tolerant | 4 Days | 14 cm / 9 cm | 45%–75% |
| **Wheat** | `HD-3086` | `Moderate Root Aerenchyma` | Moderate | 48 Hours | 10 cm / 7 cm | 45%–72% |
| **Wheat** | `HD-2967` | `Low Hypoxia Tolerance` | Sensitive | <24 Hours | 8 cm / 5 cm | 45%–70% |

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
    │   ├── NodesHardwarePage.jsx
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
