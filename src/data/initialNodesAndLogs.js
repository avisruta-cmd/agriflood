export const INITIAL_NODES = [
  {
    id: 'node-01',
    name: 'Node 01 — Smart Tub Demo',
    shortName: 'Node 01',
    plotLabel: 'Benchtop Closed-Loop Smart Tub',
    mcu: 'ESP32-WROOM-32D',
    firmware: 'v2.4.1',
    ipAddress: '192.168.4.101',
  },
  {
    id: 'node-02',
    name: 'Node 02 — Plot A Lowland',
    shortName: 'Node 02',
    plotLabel: 'Plot A — East Floodplain',
    mcu: 'ESP32-S3 LoRaWAN',
    firmware: 'v2.4.1',
    ipAddress: '10.12.0.14',
  },
  {
    id: 'node-03',
    name: 'Node 03 — Plot B Canal',
    shortName: 'Node 03',
    plotLabel: 'Plot B — Canal Intake',
    mcu: 'Arduino Nano ESP32',
    firmware: 'v2.3.8',
    ipAddress: '10.12.0.22',
  },
];

export const INITIAL_EVENT_LOGS = [
  {
    id: 'evt-1006',
    timestamp: '18:10:42',
    nodeName: 'Node 01 — Smart Tub Demo',
    category: 'EQUILIBRIUM',
    severity: 'SAFE',
    title: 'Equilibrium Restored — Comfort Band Locked',
    detail: 'Soil moisture stabilized at 76% for Rice / Swarna-Sub1 (Vegetative). Drain valve sealed.',
  },
  {
    id: 'evt-1005',
    timestamp: '18:06:19',
    nodeName: 'Node 01 — Smart Tub Demo',
    category: 'ACTUATOR',
    severity: 'WARNING',
    title: 'Solenoid Drain Valve OPENED (Auto Mode)',
    detail: 'Soil moisture peaked at 94% (> 92% maxMoisturePct). Relay CH-2 energized normally-closed brass solenoid.',
  },
  {
    id: 'evt-1004',
    timestamp: '18:04:51',
    nodeName: 'Node 01 — Smart Tub Demo',
    category: 'RISK',
    severity: 'DANGER',
    title: 'Risk Transition: WARNING → DANGER',
    detail: 'Simulated saturation surge pushed root-zone moisture above 92% ceiling. Red LED + 90dB piezo buzzer triggered.',
  },
  {
    id: 'evt-1003',
    timestamp: '17:52:08',
    nodeName: 'Node 02 — Plot A Lowland',
    category: 'GENOTYPE',
    severity: 'INFO',
    title: 'Genotype Profile Switched → Swarna-Sub1 (Sub1A Gene)',
    detail: 'Moisture comfort band dynamically set to 65%–92% for Rice / Swarna-Sub1.',
  },
  {
    id: 'evt-1002',
    timestamp: '17:39:14',
    nodeName: 'Node 03 — Plot B Canal',
    category: 'ACTUATOR',
    severity: 'WARNING',
    title: 'Water Pump ACTIVATED (Auto Mode)',
    detail: 'Soil moisture dropped to 47% (< 50% floor for Maize / DKC-9144). Relay CH-1 started 12V submersible pump.',
  },
  {
    id: 'evt-1001',
    timestamp: '17:15:00',
    nodeName: 'Node 01 — Smart Tub Demo',
    category: 'RISK',
    severity: 'SAFE',
    title: 'Risk Transition: WARNING → SAFE',
    detail: 'Post-irrigation check confirmed moisture recovery inside prescribed comfort window. Green status LED active.',
  },
];

export function generateInitialHistory(soilMoisture = 76) {
  const now = new Date();
  const points = [];
  const offsets = [-6, -4, -2, 5, 11, 14, 7, 3, 1, 0];

  for (let i = 0; i < offsets.length; i++) {
    const t = new Date(now.getTime() - (offsets.length - 1 - i) * 30000);
    const label = t.toTimeString().slice(0, 8);
    points.push({
      time: label,
      soilMoisture: Math.round(Math.max(0, Math.min(100, soilMoisture + offsets[i]))),
    });
  }
  return points;
}
