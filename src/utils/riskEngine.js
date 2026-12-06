/**
 * Biological Risk & Closed-Loop Actuator Evaluation Engine
 * Evaluates real-time water level (cm) and soil moisture (%) against
 * the active crop genotype and growth stage thresholds.
 */

export function getCriticalDepthCm(genotype, growthStage) {
  if (!genotype) return 15;
  return growthStage === 'Reproductive'
    ? genotype.reproductiveMaxDepthCm
    : genotype.vegetativeMaxDepthCm;
}

/**
 * Evaluates biological risk state:
 * - SAFE: waterLevel < 75% of criticalDepth AND soilMoisture in [minMoisturePct, maxMoisturePct] (outside 5% warning buffer)
 * - WARNING: waterLevel in [75%, 100%] of criticalDepth OR soilMoisture within 5% of min/max bounds
 * - DANGER: waterLevel > criticalDepth OR soilMoisture < minMoisturePct OR soilMoisture > maxMoisturePct
 */
export function evaluateBiologicalRisk({ waterLevel, soilMoisture, genotype, growthStage }) {
  const criticalDepth = getCriticalDepthCm(genotype, growthStage);
  const { minMoisturePct, maxMoisturePct } = genotype;

  const warningDepthStart = Number((criticalDepth * 0.75).toFixed(1));
  const moistureLowWarning = minMoisturePct + 5;
  const moistureHighWarning = maxMoisturePct - 5;

  const depthBreached = waterLevel > criticalDepth;
  const droughtBreached = soilMoisture < minMoisturePct;
  const submergenceBreached = soilMoisture > maxMoisturePct;

  if (depthBreached || droughtBreached || submergenceBreached) {
    let headline = 'DANGER: Biological Tolerance Exceeded — Yield Loss Risk';
    let hardwareBadge = 'Red LED + 90dB Buzzer Active';
    let stressType = 'SUBMERGENCE';

    if (depthBreached && submergenceBreached) {
      headline = 'DANGER: Submergence Tolerance Exceeded — Permanent Yield Loss Risk';
    } else if (depthBreached) {
      headline = `DANGER: Standing Water (${waterLevel.toFixed(1)} cm) Exceeds ${criticalDepth} cm Genotype Limit`;
    } else if (submergenceBreached) {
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
      criticalDepth,
      warningDepthStart,
    };
  }

  const depthWarning = waterLevel >= warningDepthStart;
  const moistureLowNear = soilMoisture <= moistureLowWarning;
  const moistureHighNear = soilMoisture >= moistureHighWarning;

  if (depthWarning || moistureLowNear || moistureHighNear) {
    let reason = 'Approaching genotype physiological boundary';
    if (depthWarning) {
      reason = `Water depth at ${Math.round((waterLevel / criticalDepth) * 100)}% of ${criticalDepth} cm limit`;
    } else if (moistureLowNear) {
      reason = `Soil moisture within 5% of ${minMoisturePct}% drought floor`;
    } else if (moistureHighNear) {
      reason = `Soil moisture within 5% of ${maxMoisturePct}% saturation ceiling`;
    }

    return {
      level: 'WARNING',
      headline: `WARNING: Pre-Stress Threshold Reached — ${reason}`,
      hardwareBadge: 'Yellow LED Active',
      stressType: 'CAUTION',
      criticalDepth,
      warningDepthStart,
    };
  }

  return {
    level: 'SAFE',
    headline: 'SAFE: Water & Soil Moisture Within Genotype Comfort Band',
    hardwareBadge: 'Green LED Active',
    stressType: 'OPTIMAL',
    criticalDepth,
    warningDepthStart,
  };
}

/**
 * Closed-loop Auto mode actuator evaluator with optional hysteresis buffer (%).
 * - Water Pump: switches ON when soilMoisture < minMoisturePct; stays ON until soilMoisture >= minMoisturePct + hysteresis.
 * - Solenoid Drain Valve: switches OPEN when soilMoisture > maxMoisturePct OR waterLevel > criticalDepth;
 *   stays OPEN until soilMoisture <= maxMoisturePct - hysteresis AND waterLevel <= criticalDepth - depthHysteresis.
 */
export function computeAutoActuators({
  waterLevel,
  soilMoisture,
  genotype,
  growthStage,
  prevPumpOn,
  prevValveOpen,
  hysteresisPct = 2,
}) {
  const criticalDepth = getCriticalDepthCm(genotype, growthStage);
  const { minMoisturePct, maxMoisturePct } = genotype;
  const depthHysteresis = Math.min(1.5, criticalDepth * (hysteresisPct / 100));

  let nextPumpOn = prevPumpOn;
  if (soilMoisture < minMoisturePct) {
    nextPumpOn = true;
  } else if (soilMoisture >= Math.min(maxMoisturePct - 1, minMoisturePct + hysteresisPct)) {
    nextPumpOn = false;
  }

  let nextValveOpen = prevValveOpen;
  if (soilMoisture > maxMoisturePct || waterLevel > criticalDepth) {
    nextValveOpen = true;
  } else if (
    soilMoisture <= Math.max(minMoisturePct + 1, maxMoisturePct - hysteresisPct) &&
    waterLevel <= Math.max(0, criticalDepth - depthHysteresis)
  ) {
    nextValveOpen = false;
  }

  // Safety interlock: if drain valve needs to open for flood/excess, pump should not simultaneously irrigate
  if (nextValveOpen && soilMoisture >= minMoisturePct) {
    nextPumpOn = false;
  }

  return {
    pumpOn: nextPumpOn,
    valveOpen: nextValveOpen,
  };
}
