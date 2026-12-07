/**
 * Biological Risk & Closed-Loop Actuator Evaluation Engine
 * Evaluates real-time soil moisture (%) against
 * the active crop genotype and growth stage thresholds.
 */

/**
 * Evaluates biological risk state based on soil moisture (%):
 * - SAFE: soilMoisture is strictly inside [minMoisturePct, maxMoisturePct] outside the 5% warning buffer
 * - WARNING: soilMoisture is within 5% of minMoisturePct or maxMoisturePct bounds
 * - DANGER: soilMoisture < minMoisturePct (drought stress) OR soilMoisture > maxMoisturePct (saturation/submergence stress)
 */
export function evaluateBiologicalRisk({ soilMoisture, genotype }) {
  const { minMoisturePct, maxMoisturePct } = genotype;

  const moistureLowWarning = minMoisturePct + 5;
  const moistureHighWarning = maxMoisturePct - 5;

  const droughtBreached = soilMoisture < minMoisturePct;
  const saturationBreached = soilMoisture > maxMoisturePct;

  if (droughtBreached || saturationBreached) {
    let headline = 'DANGER: Biological Moisture Tolerance Exceeded — Yield Loss Risk';
    let hardwareBadge = 'Red LED + 90dB Buzzer Active';
    let stressType = 'SATURATION';

    if (saturationBreached) {
      headline = `DANGER: Root-Zone Saturation (${soilMoisture}%) Exceeds ${maxMoisturePct}% Hypoxia Ceiling`;
    } else if (droughtBreached) {
      stressType = 'DROUGHT';
      headline = `DANGER: Drought Stress — Soil Moisture (${soilMoisture}%) Below ${minMoisturePct}% Floor`;
    }

    return {
      level: 'DANGER',
      headline,
      hardwareBadge,
      stressType,
    };
  }

  const moistureLowNear = soilMoisture <= moistureLowWarning;
  const moistureHighNear = soilMoisture >= moistureHighWarning;

  if (moistureLowNear || moistureHighNear) {
    const reason = moistureLowNear
      ? `Soil moisture within 5% of ${minMoisturePct}% drought floor`
      : `Soil moisture within 5% of ${maxMoisturePct}% saturation ceiling`;

    return {
      level: 'WARNING',
      headline: `WARNING: Pre-Stress Threshold Reached — ${reason}`,
      hardwareBadge: 'Yellow LED Active',
      stressType: 'CAUTION',
    };
  }

  return {
    level: 'SAFE',
    headline: 'SAFE: Soil Moisture Within Genotype Comfort Band',
    hardwareBadge: 'Green LED Active',
    stressType: 'OPTIMAL',
  };
}

/**
 * Closed-loop Auto mode actuator evaluator with optional hysteresis buffer (%).
 * - Water Pump: switches ON when soilMoisture < minMoisturePct; stays ON until soilMoisture >= minMoisturePct + hysteresis.
 * - Solenoid Drain Valve: switches OPEN when soilMoisture > maxMoisturePct;
 *   stays OPEN until soilMoisture <= maxMoisturePct - hysteresis.
 */
export function computeAutoActuators({
  soilMoisture,
  genotype,
  prevPumpOn,
  prevValveOpen,
  hysteresisPct = 2,
}) {
  const { minMoisturePct, maxMoisturePct } = genotype;

  let nextPumpOn = prevPumpOn;
  if (soilMoisture < minMoisturePct) {
    nextPumpOn = true;
  } else if (soilMoisture >= Math.min(maxMoisturePct - 1, minMoisturePct + hysteresisPct)) {
    nextPumpOn = false;
  }

  let nextValveOpen = prevValveOpen;
  if (soilMoisture > maxMoisturePct) {
    nextValveOpen = true;
  } else if (soilMoisture <= Math.max(minMoisturePct + 1, maxMoisturePct - hysteresisPct)) {
    nextValveOpen = false;
  }

  // Safety interlock: if drain valve needs to open for excess moisture, pump should not simultaneously irrigate
  if (nextValveOpen && soilMoisture >= minMoisturePct) {
    nextPumpOn = false;
  }

  return {
    pumpOn: nextPumpOn,
    valveOpen: nextValveOpen,
  };
}
