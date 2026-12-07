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
  const [nodes] = useState(INITIAL_NODES);
  const [activeNodeId, setActiveNodeId] = useState('node-01');

  const [selectedCrop, setSelectedCrop] = useState('Rice');
  const [selectedGenotypeId, setSelectedGenotypeId] = useState('swarna-sub1');
  const [growthStage, setGrowthStage] = useState('Vegetative');

  const [soilMoisture, setSoilMoistureState] = useState(76);

  const [controlMode, setControlModeState] = useState('Auto');
  const [pumpOn, setPumpOnState] = useState(false);
  const [valveOpen, setValveOpenState] = useState(false);

  const hysteresisPct = 2;

  // Notification settings (Page: Alert & Event Logs)
  const [twilioSmsEnabled, setTwilioSmsEnabled] = useState(false);
  const [twilioPhoneNumber, setTwilioPhoneNumber] = useState('+91 98765 43210');

  const [eventLogs, setEventLogs] = useState(INITIAL_EVENT_LOGS);
  const [telemetryHistory, setTelemetryHistory] = useState(() =>
    generateInitialHistory(76)
  );

  const activeNode = useMemo(
    () => nodes.find((n) => n.id === activeNodeId) || nodes[0],
    [nodes, activeNodeId]
  );

  const activeGenotype = useMemo(
    () => genotypes.find((g) => g.id === selectedGenotypeId) || genotypes[0],
    [genotypes, selectedGenotypeId]
  );

  const risk = useMemo(
    () =>
      evaluateBiologicalRisk({
        soilMoisture,
        genotype: activeGenotype,
      }),
    [soilMoisture, activeGenotype]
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

  // Closed-loop Auto mode evaluation whenever moisture, genotype, or mode changes
  useEffect(() => {
    let nextPump = pumpOn;
    let nextValve = valveOpen;

    if (controlMode === 'Auto') {
      const computed = computeAutoActuators({
        soilMoisture,
        genotype: activeGenotype,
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
          detail: `${activeGenotype.cultivar} (${growthStage}): Soil moisture ${soilMoisture}% returned inside physiological comfort band.`,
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
          ? `Triggered by soil moisture ${soilMoisture}% exceeding ${activeGenotype.maxMoisturePct}% ceiling.`
          : `Drainage complete. Soil moisture (${soilMoisture}%) within safe thresholds.`,
      });
    }

    prevRef.current = {
      riskLevel: risk.level,
      pumpOn: nextPump,
      valveOpen: nextValve,
    };
  }, [
    soilMoisture,
    activeGenotype,
    growthStage,
    controlMode,
    hysteresisPct,
    risk.level,
    risk.headline,
    pumpOn,
    valveOpen,
    appendEvent,
  ]);

  // Append telemetry history point smoothly when slider moves
  const lastHistoryPushRef = useRef(0);
  const recordTelemetryPoint = useCallback((nextMoisture) => {
    const now = Date.now();
    const label = formatNowTime();
    setTelemetryHistory((prev) => {
      const point = {
        time: label,
        soilMoisture: Math.round(nextMoisture),
      };
      if (now - lastHistoryPushRef.current < 450 && prev.length > 0) {
        return [...prev.slice(0, -1), point];
      }
      lastHistoryPushRef.current = now;
      return [...prev.slice(-23), point];
    });
  }, []);

  const setSoilMoisture = useCallback(
    (val) => {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(val))));
      setSoilMoistureState(clamped);
      recordTelemetryPoint(clamped);
    },
    [recordTelemetryPoint]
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
          detail: `Moisture threshold band updated to ${firstOfCrop.minMoisturePct}%–${firstOfCrop.maxMoisturePct}%.`,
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
        detail: `Active moisture comfort band: ${found.minMoisturePct}%–${found.maxMoisturePct}%.`,
      });
    },
    [genotypes, appendEvent]
  );

  const handleGrowthStageChange = useCallback(
    (stage) => {
      setGrowthStage(stage);
      appendEvent({
        category: 'GENOTYPE',
        severity: 'INFO',
        title: `Growth Stage Updated → ${stage}`,
        detail: `Monitoring ${activeGenotype.cultivar} during ${stage} phase.`,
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
          detail: `Viewing stream for ${target.plotLabel}.`,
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
            ? 'Closed-loop moisture automation re-engaged for Water Pump and Solenoid Drain Valve.'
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
        detail: `Marker: ${newGenotype.geneticMarker}, Moisture: ${newGenotype.minMoisturePct}%–${newGenotype.maxMoisturePct}%.`,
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
        setSoilMoistureState(midMoisture);
        recordTelemetryPoint(midMoisture);
      } else if (preset === 'drought') {
        const dryMoisture = Math.max(10, activeGenotype.minMoisturePct - 12);
        setSoilMoistureState(dryMoisture);
        recordTelemetryPoint(dryMoisture);
      } else if (preset === 'saturation') {
        const wetMoisture = Math.min(100, activeGenotype.maxMoisturePct + 6);
        setSoilMoistureState(wetMoisture);
        recordTelemetryPoint(wetMoisture);
      }
    },
    [activeGenotype, recordTelemetryPoint]
  );

  const value = {
    genotypes,
    addGenotype,
    nodes,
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
    hysteresisPct,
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
