import React, { createContext, useContext, useState, useEffect, useRef, useMemo, useCallback } from 'react';
import initialGenotypes from '../data/genotypes.json';
import {
  INITIAL_NODES,
  INITIAL_EVENT_LOGS,
  generateInitialHistory,
} from '../data/initialNodesAndLogs';
import {
  evaluateBiologicalRisk,
  computeAutoActuators,
  getCriticalDepthCm,
} from '../utils/riskEngine';

const AgriFloodContext = createContext(null);

function formatNowTime() {
  return new Date().toTimeString().slice(0, 8);
}

function makeEventId() {
  return `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function AgriFloodProvider({ children }) {
  const [genotypes, setGenotypes] = useState(initialGenotypes);
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [activeNodeId, setActiveNodeId] = useState('node-01');

  const [selectedCrop, setSelectedCrop] = useState('Rice');
  const [selectedGenotypeId, setSelectedGenotypeId] = useState('swarna-sub1');
  const [growthStage, setGrowthStage] = useState('Vegetative');

  const [waterLevel, setWaterLevelState] = useState(8.5);
  const [soilMoisture, setSoilMoistureState] = useState(76);

  const [controlMode, setControlModeState] = useState('Auto');
  const [pumpOn, setPumpOnState] = useState(false);
  const [valveOpen, setValveOpenState] = useState(false);

  // Calibration & hardware settings (Page 3)
  const [samplingRateMin, setSamplingRateMin] = useState(5);
  const [soilDensityBaseline, setSoilDensityBaseline] = useState(1.32);
  const [hysteresisPct, setHysteresisPct] = useState(2);
  const [movingAverageFilter, setMovingAverageFilter] = useState(true);

  // Notification & fallback settings (Page 4)
  const [websocketAlertsEnabled, setWebsocketAlertsEnabled] = useState(true);
  const [twilioSmsEnabled, setTwilioSmsEnabled] = useState(false);
  const [twilioPhoneNumber, setTwilioPhoneNumber] = useState('+91 98765 43210');

  const [eventLogs, setEventLogs] = useState(INITIAL_EVENT_LOGS);
  const [telemetryHistory, setTelemetryHistory] = useState(() =>
    generateInitialHistory(8.5, 76)
  );

  const activeNode = useMemo(
    () => nodes.find((n) => n.id === activeNodeId) || nodes[0],
    [nodes, activeNodeId]
  );

  const activeGenotype = useMemo(
    () => genotypes.find((g) => g.id === selectedGenotypeId) || genotypes[0],
    [genotypes, selectedGenotypeId]
  );

  const criticalDepthCm = useMemo(
    () => getCriticalDepthCm(activeGenotype, growthStage),
    [activeGenotype, growthStage]
  );

  const risk = useMemo(
    () =>
      evaluateBiologicalRisk({
        waterLevel,
        soilMoisture,
        genotype: activeGenotype,
        growthStage,
      }),
    [waterLevel, soilMoisture, activeGenotype, growthStage]
  );

  const appendEvent = useCallback(
    (entry) => {
      setEventLogs((prev) => [
        {
          id: makeEventId(),
          timestamp: formatNowTime(),
          nodeName: activeNode?.name || 'Node 01 — Smart Tub Demo',
          ...entry,
        },
        ...prev.slice(0, 99),
      ]);
    },
    [activeNode]
  );

  // Track previous state to generate authentic state transition & actuator logs
  const prevRef = useRef({
    riskLevel: risk.level,
    pumpOn: false,
    valveOpen: false,
  });

  // Closed-loop Auto Mode evaluation whenever telemetry, genotype, growth stage, mode, or hysteresis changes
  useEffect(() => {
    let nextPump = pumpOn;
    let nextValve = valveOpen;

    if (controlMode === 'Auto') {
      const computed = computeAutoActuators({
        waterLevel,
        soilMoisture,
        genotype: activeGenotype,
        growthStage,
        prevPumpOn: pumpOn,
        prevValveOpen: valveOpen,
        hysteresisPct,
      });
      nextPump = computed.pumpOn;
      nextValve = computed.valveOpen;

      if (nextPump !== pumpOn) {
        setPumpOnState(nextPump);
      }
      if (nextValve !== valveOpen) {
        setValveOpenState(nextValve);
      }
    }

    const prev = prevRef.current;

    if (prev.riskLevel !== risk.level) {
      if (risk.level === 'SAFE' && prev.riskLevel !== 'SAFE') {
        appendEvent({
          category: 'EQUILIBRIUM',
          severity: 'SAFE',
          title: `Equilibrium Restored (${prev.riskLevel} → SAFE)`,
          detail: `${activeGenotype.cultivar} (${growthStage}): Water ${waterLevel.toFixed(1)} cm / Moisture ${soilMoisture}% returned inside physiological comfort band.`,
        });
      } else {
        appendEvent({
          category: 'RISK',
          severity: risk.level,
          title: `Risk Transition: ${prev.riskLevel} → ${risk.level}`,
          detail: risk.headline,
        });
      }
    }

    if (prev.pumpOn !== nextPump) {
      appendEvent({
        category: 'ACTUATOR',
        severity: nextPump ? 'WARNING' : 'SAFE',
        title: nextPump
          ? `Water Pump ACTIVATED (${controlMode} Mode)`
          : `Water Pump STANDBY (${controlMode} Mode)`,
        detail: nextPump
          ? `Moisture ${soilMoisture}% dropped below ${activeGenotype.minMoisturePct}% floor. Irrigating root zone.`
          : `Irrigation cycle complete. Soil moisture stabilized at ${soilMoisture}%.`,
      });
    }

    if (prev.valveOpen !== nextValve) {
      appendEvent({
        category: 'ACTUATOR',
        severity: nextValve ? 'DANGER' : 'SAFE',
        title: nextValve
          ? `Solenoid Drain Valve OPENED (${controlMode} Mode)`
          : `Solenoid Drain Valve CLOSED (${controlMode} Mode)`,
        detail: nextValve
          ? `Triggered by depth ${waterLevel.toFixed(1)} cm (limit ${criticalDepthCm} cm) or moisture ${soilMoisture}% (max ${activeGenotype.maxMoisturePct}%).`
          : `Drainage complete. Water level (${waterLevel.toFixed(1)} cm) and moisture (${soilMoisture}%) within safe thresholds.`,
      });
    }

    prevRef.current = {
      riskLevel: risk.level,
      pumpOn: nextPump,
      valveOpen: nextValve,
    };
  }, [
    waterLevel,
    soilMoisture,
    activeGenotype,
    growthStage,
    controlMode,
    hysteresisPct,
    risk.level,
    risk.headline,
    criticalDepthCm,
    pumpOn,
    valveOpen,
    appendEvent,
  ]);

  // Append telemetry history point smoothly when sliders move
  const lastHistoryPushRef = useRef(0);
  const recordTelemetryPoint = useCallback((nextWater, nextMoisture) => {
    const now = Date.now();
    const label = formatNowTime();
    setTelemetryHistory((prev) => {
      const point = {
        time: label,
        waterLevel: Number(nextWater.toFixed(1)),
        soilMoisture: Math.round(nextMoisture),
      };
      if (now - lastHistoryPushRef.current < 450 && prev.length > 0) {
        return [...prev.slice(0, -1), point];
      }
      lastHistoryPushRef.current = now;
      return [...prev.slice(-23), point];
    });
  }, []);

  const setWaterLevel = useCallback(
    (val) => {
      const clamped = Math.max(0, Math.min(30, Number(val)));
      setWaterLevelState(clamped);
      recordTelemetryPoint(clamped, soilMoisture);
    },
    [soilMoisture, recordTelemetryPoint]
  );

  const setSoilMoisture = useCallback(
    (val) => {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(val))));
      setSoilMoistureState(clamped);
      recordTelemetryPoint(waterLevel, clamped);
    },
    [waterLevel, recordTelemetryPoint]
  );

  const handleCropChange = useCallback(
    (cropName) => {
      setSelectedCrop(cropName);
      const firstOfCrop = genotypes.find((g) => g.crop === cropName);
      if (firstOfCrop) {
        setSelectedGenotypeId(firstOfCrop.id);
        appendEvent({
          category: 'GENOTYPE',
          severity: 'INFO',
          title: `Crop Profile Switched → ${cropName} / ${firstOfCrop.cultivar}`,
          detail: `Threshold bounds updated: ${firstOfCrop.vegetativeMaxDepthCm} cm veg / ${firstOfCrop.reproductiveMaxDepthCm} cm repro, ${firstOfCrop.minMoisturePct}%–${firstOfCrop.maxMoisturePct}% moisture.`,
        });
      }
    },
    [genotypes, appendEvent]
  );

  const selectGenotypeById = useCallback(
    (genotypeId) => {
      const found = genotypes.find((g) => g.id === genotypeId);
      if (!found) return;
      setSelectedCrop(found.crop);
      setSelectedGenotypeId(found.id);
      appendEvent({
        category: 'GENOTYPE',
        severity: 'INFO',
        title: `Genotype Loaded → ${found.cultivar} (${found.geneticMarker})`,
        detail: `Active limits: ${found.vegetativeMaxDepthCm} cm Veg / ${found.reproductiveMaxDepthCm} cm Repro, moisture band ${found.minMoisturePct}%–${found.maxMoisturePct}%.`,
      });
    },
    [genotypes, appendEvent]
  );

  const handleGrowthStageChange = useCallback(
    (stage) => {
      setGrowthStage(stage);
      const nextDepth = getCriticalDepthCm(activeGenotype, stage);
      appendEvent({
        category: 'GENOTYPE',
        severity: 'INFO',
        title: `Growth Stage Updated → ${stage}`,
        detail: `Critical flood ceiling for ${activeGenotype.cultivar} adjusted to ${nextDepth} cm.`,
      });
    },
    [activeGenotype, appendEvent]
  );

  const handleNodeChange = useCallback(
    (nodeId) => {
      const target = nodes.find((n) => n.id === nodeId);
      if (!target) return;
      setActiveNodeId(nodeId);
      setEventLogs((prev) => [
        {
          id: makeEventId(),
          timestamp: formatNowTime(),
          nodeName: target.name,
          category: 'SYSTEM',
          severity: 'INFO',
          title: `Switched Telemetry Focus → ${target.name}`,
          detail: `Connected to ${target.mcu} (${target.firmware}) at ${target.plotLabel}.`,
        },
        ...prev.slice(0, 99),
      ]);
    },
    [nodes]
  );

  const setControlMode = useCallback(
    (mode) => {
      setControlModeState(mode);
      appendEvent({
        category: 'SYSTEM',
        severity: 'INFO',
        title: `Control Mode Switched → ${mode.toUpperCase()}`,
        detail:
          mode === 'Auto'
            ? 'Closed-loop sensor automation re-engaged for Water Pump and Solenoid Drain Valve.'
            : 'Manual override enabled. Operator assumes direct control of relay actuators.',
      });
    },
    [appendEvent]
  );

  const toggleManualPump = useCallback(() => {
    if (controlMode !== 'Manual') return;
    setPumpOnState((prev) => !prev);
  }, [controlMode]);

  const toggleManualValve = useCallback(() => {
    if (controlMode !== 'Manual') return;
    setValveOpenState((prev) => !prev);
  }, [controlMode]);

  const addGenotype = useCallback(
    (newGenotype) => {
      setGenotypes((prev) => [...prev, newGenotype]);
      appendEvent({
        category: 'GENOTYPE',
        severity: 'INFO',
        title: `New Genotype Registered → ${newGenotype.cultivar} (${newGenotype.crop})`,
        detail: `Marker: ${newGenotype.geneticMarker}, Veg/Repro: ${newGenotype.vegetativeMaxDepthCm}/${newGenotype.reproductiveMaxDepthCm} cm, Moisture: ${newGenotype.minMoisturePct}%–${newGenotype.maxMoisturePct}%.`,
      });
    },
    [appendEvent]
  );

  const addNode = useCallback(
    (newNode) => {
      setNodes((prev) => [...prev, newNode]);
      appendEvent({
        category: 'SYSTEM',
        severity: 'INFO',
        title: `Hardware Node Registered → ${newNode.name}`,
        detail: `${newNode.mcu} provisioned at ${newNode.plotLabel}. Local 90dB buzzer & 50m LED fail-safe armed.`,
      });
    },
    [appendEvent]
  );

  const applySimulationPreset = useCallback(
    (preset) => {
      if (preset === 'optimal') {
        const midMoisture = Math.round(
          (activeGenotype.minMoisturePct + activeGenotype.maxMoisturePct) / 2
        );
        const safeDepth = Number((criticalDepthCm * 0.35).toFixed(1));
        setWaterLevelState(safeDepth);
        setSoilMoistureState(midMoisture);
        recordTelemetryPoint(safeDepth, midMoisture);
      } else if (preset === 'drought') {
        const dryMoisture = Math.max(10, activeGenotype.minMoisturePct - 12);
        setWaterLevelState(0.5);
        setSoilMoistureState(dryMoisture);
        recordTelemetryPoint(0.5, dryMoisture);
      } else if (preset === 'flash-flood') {
        const floodDepth = Math.min(30, Number((criticalDepthCm + 4.5).toFixed(1)));
        const wetMoisture = Math.min(100, activeGenotype.maxMoisturePct + 6);
        setWaterLevelState(floodDepth);
        setSoilMoistureState(wetMoisture);
        recordTelemetryPoint(floodDepth, wetMoisture);
      }
    },
    [activeGenotype, criticalDepthCm, recordTelemetryPoint]
  );

  const value = {
    genotypes,
    addGenotype,
    nodes,
    addNode,
    activeNodeId,
    activeNode,
    handleNodeChange,
    selectedCrop,
    handleCropChange,
    selectedGenotypeId,
    activeGenotype,
    selectGenotypeById,
    growthStage,
    handleGrowthStageChange,
    criticalDepthCm,
    waterLevel,
    setWaterLevel,
    soilMoisture,
    setSoilMoisture,
    controlMode,
    setControlMode,
    pumpOn,
    toggleManualPump,
    valveOpen,
    toggleManualValve,
    risk,
    telemetryHistory,
    eventLogs,
    samplingRateMin,
    setSamplingRateMin,
    soilDensityBaseline,
    setSoilDensityBaseline,
    hysteresisPct,
    setHysteresisPct,
    movingAverageFilter,
    setMovingAverageFilter,
    websocketAlertsEnabled,
    setWebsocketAlertsEnabled,
    twilioSmsEnabled,
    setTwilioSmsEnabled,
    twilioPhoneNumber,
    setTwilioPhoneNumber,
    applySimulationPreset,
  };

  return (
    <AgriFloodContext.Provider value={value}>
      {children}
    </AgriFloodContext.Provider>
  );
}

export function useAgriFlood() {
  const ctx = useContext(AgriFloodContext);
  if (!ctx) {
    throw new Error('useAgriFlood must be used inside AgriFloodProvider');
  }
  return ctx;
}
