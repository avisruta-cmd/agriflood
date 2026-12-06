import React, { useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Dna,
  BadgeCheck,
  Droplets,
  Waves,
  Power,
  Lock,
  Unlock,
  Sprout,
  Clock,
  Volume2,
  Cpu,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { useAgriFlood } from '../context/AgriFloodContext';
import { getRiskStyles, ToleranceBadge } from '../components/StatusBadges';

export default function LiveTelemetryPage() {
  const {
    genotypes,
    selectedCrop,
    handleCropChange,
    selectedGenotypeId,
    activeGenotype,
    selectGenotypeById,
    growthStage,
    handleGrowthStageChange,
    criticalDepthCm,
    waterLevel,
    soilMoisture,
    controlMode,
    setControlMode,
    pumpOn,
    toggleManualPump,
    valveOpen,
    toggleManualValve,
    risk,
    telemetryHistory,
    hysteresisPct,
    activeNode,
  } = useAgriFlood();

  const cropOptions = useMemo(
    () => Array.from(new Set(genotypes.map((g) => g.crop))),
    [genotypes]
  );

  const filteredGenotypes = useMemo(
    () => genotypes.filter((g) => g.crop === selectedCrop),
    [genotypes, selectedCrop]
  );

  const riskStyle = getRiskStyles(risk.level);

  const waterFillPct = Math.min(100, Math.max(0, (waterLevel / 30) * 100));
  const criticalLinePct = Math.min(100, Math.max(0, (criticalDepthCm / 30) * 100));
  const warningLinePct = Math.min(100, Math.max(0, (risk.warningDepthStart / 30) * 100));

  const moistureZoneStatus =
    soilMoisture < activeGenotype.minMoisturePct
      ? { label: 'Dry Zone · Pump Triggered', color: 'text-cyan-300' }
      : soilMoisture > activeGenotype.maxMoisturePct
      ? { label: 'Excess Zone · Drain Triggered', color: 'text-red-400' }
      : { label: 'Prescribed Optimal Band', color: 'text-emerald-300' };

  return (
    <div className="space-y-6">
      {/* 1. Hero Biological Verdict Banner */}
      <section
        className={`glass-card rounded-2xl p-5 sm:p-6 transition-all duration-300 ${
          risk.level === 'DANGER'
            ? 'animate-danger-pulse bg-red-500/[0.08] border-red-500/45'
            : risk.level === 'WARNING'
            ? 'bg-amber-500/[0.07] border-amber-500/35 shadow-[0_0_32px_-8px_rgba(245,158,11,0.3)]'
            : 'bg-emerald-500/[0.06] border-emerald-500/30 shadow-[0_0_32px_-8px_rgba(16,185,129,0.25)]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={`p-3 rounded-2xl border shrink-0 ${riskStyle.bg} ${riskStyle.border} ${riskStyle.text}`}
            >
              {risk.level === 'DANGER' ? (
                <ShieldAlert className="w-7 h-7" />
              ) : risk.level === 'WARNING' ? (
                <AlertTriangle className="w-7 h-7" />
              ) : (
                <ShieldCheck className="w-7 h-7" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className={`text-[11px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${riskStyle.bg} ${riskStyle.text} ${riskStyle.border}`}
                >
                  Biological Verdict · {risk.level}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  {activeNode.name} · {activeGenotype.cultivar} ({growthStage})
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {risk.headline}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300/90 mt-1">
                Evaluating live depth{' '}
                <span className="font-mono font-semibold text-white">
                  {waterLevel.toFixed(1)} cm
                </span>{' '}
                against{' '}
                <span className="font-mono font-semibold text-white">
                  {criticalDepthCm} cm
                </span>{' '}
                ceiling and moisture{' '}
                <span className="font-mono font-semibold text-white">
                  {soilMoisture}%
                </span>{' '}
                against{' '}
                <span className="font-mono font-semibold text-white">
                  {activeGenotype.minMoisturePct}%–{activeGenotype.maxMoisturePct}%
                </span>{' '}
                comfort band.
              </p>
            </div>
          </div>

          {/* Mirrored ESP32 Hardware Indicator Pill */}
          <div className="shrink-0 flex flex-col sm:items-end gap-2">
            <div
              className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border font-mono text-xs font-semibold ${riskStyle.bg} ${riskStyle.border} ${riskStyle.text}`}
            >
              <span className="relative flex h-3 w-3">
                {risk.level === 'DANGER' && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-3 w-3 ${riskStyle.dot}`}
                />
              </span>
              {risk.level === 'DANGER' ? (
                <Volume2 className="w-4 h-4 shrink-0" />
              ) : (
                <Cpu className="w-4 h-4 shrink-0" />
              )}
              <span>{risk.hardwareBadge}</span>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              ESP32 Edge Pinout Mirror · 50m LED Beacon
            </span>
          </div>
        </div>
      </section>

      {/* 2. 3-Step Biological Profile Selector & Active Genotype Summary Card */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* 3-Step Cascading Selector */}
        <div className="xl:col-span-5 glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sprout className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-white tracking-tight">
                  3-Step Biological Profile Selector
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Crop → Genotype → Stage
              </span>
            </div>

            <div className="space-y-3.5">
              {/* Step 1: Crop */}
              <div>
                <label
                  htmlFor="crop-select"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  1. Select Crop Species
                </label>
                <select
                  id="crop-select"
                  value={selectedCrop}
                  onChange={(e) => handleCropChange(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3.5 py-2.5 text-sm font-medium text-white focus:outline-none focus:border-emerald-400/50 cursor-pointer"
                >
                  {cropOptions.map((crop) => (
                    <option
                      key={crop}
                      value={crop}
                      className="bg-[#111827] text-slate-100"
                    >
                      {crop}
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 2: Genotype */}
              <div>
                <label
                  htmlFor="genotype-select"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  2. Select Cultivar Genotype
                </label>
                <select
                  id="genotype-select"
                  value={selectedGenotypeId}
                  onChange={(e) => selectGenotypeById(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3.5 py-2.5 text-sm font-medium text-white focus:outline-none focus:border-emerald-400/50 cursor-pointer"
                >
                  {filteredGenotypes.map((g) => (
                    <option
                      key={g.id}
                      value={g.id}
                      className="bg-[#111827] text-slate-100"
                    >
                      {g.cultivar} — {g.toleranceTier} ({g.geneticMarker})
                    </option>
                  ))}
                </select>
              </div>

              {/* Step 3: Growth Stage */}
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  3. Phenological Growth Stage
                </span>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                  {['Vegetative', 'Reproductive'].map((stage) => {
                    const active = growthStage === stage;
                    return (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => handleGrowthStageChange(stage)}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 shadow-[0_0_16px_-4px_rgba(16,185,129,0.4)]'
                            : 'text-slate-400 hover:text-slate-200 border border-transparent'
                        }`}
                      >
                        <div>{stage}</div>
                        <div className="font-mono text-[10px] opacity-80">
                          {stage === 'Vegetative'
                            ? `${activeGenotype.vegetativeMaxDepthCm} cm max`
                            : `${activeGenotype.reproductiveMaxDepthCm} cm max (-30%)`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Active Genotype Bioinformatics Summary Card */}
        <div className="xl:col-span-7 glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/[0.08]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                    {activeGenotype.crop} · {activeGenotype.scientificName}
                  </span>
                  <ToleranceBadge tier={activeGenotype.toleranceTier} />
                </div>
                <h3 className="text-xl font-bold text-white mt-1 flex items-center gap-2">
                  {activeGenotype.cultivar}
                </h3>
              </div>

              {/* NCBI Verified Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/12 border border-cyan-400/30 text-cyan-200 text-xs font-mono font-semibold">
                <BadgeCheck className="w-4 h-4 text-cyan-400" />
                <span>NCBI Verified</span>
                <span className="text-cyan-400/80 text-[11px]">
                  · {activeGenotype.ncbiAccession || 'REFSEQ'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                  <Dna className="w-3.5 h-3.5 text-cyan-400" />
                  Genetic Marker
                </div>
                <div className="font-mono text-xs sm:text-sm font-semibold text-cyan-200">
                  {activeGenotype.geneticMarker}
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                  <Waves className="w-3.5 h-3.5 text-red-400" />
                  Critical Depth
                </div>
                <div className="font-mono text-sm sm:text-base font-bold text-white">
                  {criticalDepthCm} cm
                </div>
                <div className="text-[10px] font-mono text-slate-500">
                  {growthStage} Limit
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                  <Droplets className="w-3.5 h-3.5 text-emerald-400" />
                  Moisture Band
                </div>
                <div className="font-mono text-sm sm:text-base font-bold text-emerald-300">
                  {activeGenotype.minMoisturePct}%–{activeGenotype.maxMoisturePct}%
                </div>
                <div className="text-[10px] font-mono text-slate-500">
                  Target Comfort
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Max Submergence
                </div>
                <div className="font-mono text-sm sm:text-base font-bold text-amber-200">
                  {activeGenotype.maxSubmergenceDuration}
                </div>
                <div className="text-[10px] font-mono text-slate-500">
                  Survival Window
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-white/[0.06] text-xs text-slate-300/90 leading-relaxed">
            <span className="font-semibold text-slate-200">Physiological Basis: </span>
            {activeGenotype.mechanismSummary}
          </p>
        </div>
      </section>

      {/* 3. Live Telemetry KPI Cards (Side-by-Side) */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Water Level Card with Animated Vertical Liquid-Level Tube Gauge */}
        <div className="glass-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Waves className="w-4 h-4 text-cyan-400" />
                Water Level Sensor
              </div>
              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="font-mono text-4xl sm:text-5xl font-bold tracking-tight text-white">
                  {waterLevel.toFixed(1)}
                </span>
                <span className="font-mono text-lg text-slate-400">cm</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-mono">
                <span
                  className={`px-2 py-0.5 rounded-md border ${
                    waterLevel > criticalDepthCm
                      ? 'bg-red-500/15 text-red-300 border-red-500/35'
                      : waterLevel >= risk.warningDepthStart
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  {Math.round((waterLevel / criticalDepthCm) * 100)}% of{' '}
                  {criticalDepthCm} cm Limit
                </span>
                <span className="text-slate-400">
                  75% Warn: {risk.warningDepthStart} cm
                </span>
              </div>
            </div>

            {/* Vertical Liquid-Level Tube Gauge */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex flex-col justify-between h-44 text-[10px] font-mono text-slate-500 text-right py-1">
                <span>30 cm</span>
                <span>20 cm</span>
                <span>10 cm</span>
                <span>0 cm</span>
              </div>
              <div className="relative w-16 h-44 rounded-2xl bg-[#070A10] border border-white/[0.12] overflow-hidden shadow-inner">
                {/* Water Fill */}
                <div
                  className={`absolute bottom-0 left-0 right-0 transition-all duration-300 ease-out ${
                    waterLevel > criticalDepthCm
                      ? 'bg-gradient-to-t from-red-600/80 via-red-500/65 to-red-400/75'
                      : waterLevel >= risk.warningDepthStart
                      ? 'bg-gradient-to-t from-amber-600/75 via-amber-500/60 to-amber-300/70'
                      : 'bg-gradient-to-t from-cyan-600/75 via-cyan-500/55 to-teal-300/70'
                  }`}
                  style={{ height: `${waterFillPct}%` }}
                >
                  {/* Animated liquid meniscus wave */}
                  <div className="w-[140%] h-2 -mt-1 rounded-full bg-white/30 blur-[1px] animate-liquid-wave" />
                </div>

                {/* 75% Warning Reference Line */}
                <div
                  className="absolute left-0 right-0 border-t border-dashed border-amber-400/70 pointer-events-none transition-all duration-300"
                  style={{ bottom: `${warningLinePct}%` }}
                />

                {/* Dynamic Red Critical Depth Threshold Line */}
                <div
                  className="absolute left-0 right-0 border-t-2 border-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)] pointer-events-none transition-all duration-300"
                  style={{ bottom: `${criticalLinePct}%` }}
                >
                  <span className="absolute right-1 -top-4 text-[9px] font-mono font-bold text-red-300 bg-[#0B0F17]/90 px-1 rounded">
                    {criticalDepthCm}cm
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400">
            <span>Hydrostatic Ultrasonic / Smart Tub Column</span>
            <span className="font-mono text-slate-300">Range: 0.0 – 30.0 cm</span>
          </div>
        </div>

        {/* Soil Moisture Card with 3-Zone Target Band Gauge */}
        <div className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Droplets className="w-4 h-4 text-emerald-400" />
                  Capacitive Soil Moisture
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono text-4xl sm:text-5xl font-bold tracking-tight text-white">
                    {soilMoisture}
                  </span>
                  <span className="font-mono text-lg text-slate-400">%</span>
                </div>
              </div>
              <span
                className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] ${moistureZoneStatus.color}`}
              >
                {moistureZoneStatus.label}
              </span>
            </div>

            {/* 3-Zone Target Band Gauge */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
                <span>0%</span>
                <span className="text-cyan-300">
                  Min: {activeGenotype.minMoisturePct}%
                </span>
                <span className="text-amber-300">
                  Max: {activeGenotype.maxMoisturePct}%
                </span>
                <span>100%</span>
              </div>

              <div className="relative h-8 rounded-xl overflow-hidden bg-[#070A10] border border-white/[0.1] flex">
                {/* Zone 1: Dry Zone [Pump ON] */}
                <div
                  className="h-full bg-cyan-500/20 border-r border-cyan-400/50 flex items-center justify-center overflow-hidden transition-all duration-300"
                  style={{ width: `${activeGenotype.minMoisturePct}%` }}
                >
                  {activeGenotype.minMoisturePct >= 20 && (
                    <span className="text-[10px] font-mono font-semibold text-cyan-200/90 whitespace-nowrap px-1">
                      Dry [Pump ON]
                    </span>
                  )}
                </div>

                {/* Zone 2: Prescribed Optimal Band [Idle] */}
                <div
                  className="h-full bg-emerald-500/25 border-r border-amber-400/50 flex items-center justify-center overflow-hidden transition-all duration-300"
                  style={{
                    width: `${
                      activeGenotype.maxMoisturePct - activeGenotype.minMoisturePct
                    }%`,
                  }}
                >
                  {activeGenotype.maxMoisturePct - activeGenotype.minMoisturePct >= 18 && (
                    <span className="text-[10px] font-mono font-semibold text-emerald-200 whitespace-nowrap px-1">
                      Optimal [Idle]
                    </span>
                  )}
                </div>

                {/* Zone 3: Excess Zone [Drain Valve OPEN] */}
                <div
                  className="h-full bg-red-500/20 flex items-center justify-center overflow-hidden flex-1"
                >
                  <span className="text-[10px] font-mono font-semibold text-red-200/90 whitespace-nowrap px-1">
                    {100 - activeGenotype.maxMoisturePct >= 16
                      ? 'Excess [Drain]'
                      : 'Drain'}
                  </span>
                </div>

                {/* Current Moisture Marker Needle */}
                <div
                  className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_12px_rgba(255,255,255,0.95)] transition-all duration-200"
                  style={{ left: `calc(${soilMoisture}% - 2px)` }}
                />
              </div>

              {/* Zone Legend */}
              <div className="mt-3 grid grid-cols-3 gap-2 text-[10px] font-mono">
                <div className="text-cyan-300/90">
                  &lt; {activeGenotype.minMoisturePct}% · Drought Risk
                </div>
                <div className="text-center text-emerald-300/90">
                  {activeGenotype.minMoisturePct}%–{activeGenotype.maxMoisturePct}% · Comfort
                </div>
                <div className="text-right text-red-300/90">
                  &gt; {activeGenotype.maxMoisturePct}% · Hypoxia Risk
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400">
            <span>Root-Zone Volumetric Water Content</span>
            <span className="font-mono text-slate-300">
              Warn Buffer: ±5%
            </span>
          </div>
        </div>
      </section>

      {/* 4. Closed-Loop Actuator Control Panel */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Closed-Loop Actuator Control Panel
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated irrigation & flood drainage driven by genotype thresholds (or manual override)
            </p>
          </div>

          {/* Auto / Manual Mode Toggle */}
          <div className="inline-flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/[0.1] self-start">
            {['Auto', 'Manual'].map((mode) => {
              const active = controlMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setControlMode(mode)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? mode === 'Auto'
                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                        : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {mode} Mode
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {/* Water Pump Card */}
          <div
            className={`rounded-2xl p-4 sm:p-5 border transition-all duration-300 ${
              pumpOn
                ? 'bg-cyan-500/[0.1] border-cyan-400/45 shadow-[0_0_28px_-6px_rgba(6,182,212,0.45)]'
                : 'bg-white/[0.025] border-white/[0.08]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Relay CH-1 · Submersible Water Pump
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      pumpOn ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'
                    }`}
                  />
                  <span
                    className={`font-mono text-base font-bold ${
                      pumpOn ? 'text-cyan-300' : 'text-slate-300'
                    }`}
                  >
                    {pumpOn ? 'ON — IRRIGATING' : 'OFF — STANDBY'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={controlMode !== 'Manual'}
                onClick={toggleManualPump}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  controlMode === 'Manual'
                    ? pumpOn
                      ? 'bg-cyan-500/25 hover:bg-cyan-500/35 text-cyan-200 border-cyan-400/50 cursor-pointer'
                      : 'bg-white/[0.06] hover:bg-white/[0.12] text-white border-white/[0.15] cursor-pointer'
                    : 'bg-white/[0.03] text-slate-500 border-white/[0.06] cursor-not-allowed'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {controlMode === 'Manual'
                  ? pumpOn
                    ? 'Stop Pump'
                    : 'Start Pump'
                  : 'Auto-Locked'}
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-400">Trigger Rule:</span>
              <span className="font-mono text-cyan-200/90">
                Activates &lt; {activeGenotype.minMoisturePct}% moisture (Hysteresis +{hysteresisPct}%)
              </span>
            </div>
          </div>

          {/* Solenoid Drain Valve Card */}
          <div
            className={`rounded-2xl p-4 sm:p-5 border transition-all duration-300 ${
              valveOpen
                ? 'bg-amber-500/[0.1] border-amber-400/45 shadow-[0_0_28px_-6px_rgba(245,158,11,0.45)]'
                : 'bg-white/[0.025] border-white/[0.08]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Relay CH-2 · Solenoid Drain Valve
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      valveOpen ? 'bg-amber-400 animate-pulse' : 'bg-slate-600'
                    }`}
                  />
                  <span
                    className={`font-mono text-base font-bold ${
                      valveOpen ? 'text-amber-300' : 'text-slate-300'
                    }`}
                  >
                    {valveOpen ? 'OPEN — DRAINING' : 'CLOSED — SEALED'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={controlMode !== 'Manual'}
                onClick={toggleManualValve}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  controlMode === 'Manual'
                    ? valveOpen
                      ? 'bg-amber-500/25 hover:bg-amber-500/35 text-amber-200 border-amber-400/50 cursor-pointer'
                      : 'bg-white/[0.06] hover:bg-white/[0.12] text-white border-white/[0.15] cursor-pointer'
                    : 'bg-white/[0.03] text-slate-500 border-white/[0.06] cursor-not-allowed'
                }`}
              >
                {valveOpen ? (
                  <Unlock className="w-3.5 h-3.5" />
                ) : (
                  <Lock className="w-3.5 h-3.5" />
                )}
                {controlMode === 'Manual'
                  ? valveOpen
                    ? 'Close Valve'
                    : 'Open Valve'
                  : 'Auto-Locked'}
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-400">Trigger Rule:</span>
              <span className="font-mono text-amber-200/90">
                Opens &gt; {activeGenotype.maxMoisturePct}% moisture or &gt; {criticalDepthCm} cm depth
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Live Telemetry Trend Chart (Recharts Dual-Line Area Chart) */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Live Telemetry Trend & Dynamic Genotype Thresholds
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Dashed reference lines shift automatically when switching crop, genotype, or growth stage
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-cyan-300">
              <span className="w-3 h-0.5 bg-cyan-400 inline-block" />
              Water Level (cm)
            </span>
            <span className="flex items-center gap-1.5 text-emerald-300">
              <span className="w-3 h-0.5 bg-emerald-400 inline-block" />
              Soil Moisture (%)
            </span>
            <span className="flex items-center gap-1.5 text-red-400">
              <span className="w-3 border-t border-dashed border-red-400 inline-block" />
              Max Depth ({criticalDepthCm} cm)
            </span>
            <span className="flex items-center gap-1.5 text-amber-300">
              <span className="w-3 border-t border-dashed border-amber-400 inline-block" />
              Moisture ({activeGenotype.minMoisturePct}%–{activeGenotype.maxMoisturePct}%)
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={telemetryHistory}
              margin={{ top: 10, right: 16, left: -8, bottom: 0 }}
            >
              <defs>
                <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="moistureGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.06)"
                vertical={false}
              />
              <XAxis
                dataKey="time"
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                tickLine={false}
              />
              <YAxis
                yAxisId="water"
                domain={[0, 30]}
                stroke="#06B6D4"
                tick={{ fill: '#67E8F9', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                tickLine={false}
                unit="cm"
              />
              <YAxis
                yAxisId="moisture"
                orientation="right"
                domain={[0, 100]}
                stroke="#10B981"
                tick={{ fill: '#6EE7B7', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                tickLine={false}
                unit="%"
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '12px',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '12px',
                  color: '#F8FAFC',
                }}
              />

              {/* Dynamic Dashed Threshold Lines */}
              <ReferenceLine
                yAxisId="water"
                y={criticalDepthCm}
                stroke="#EF4444"
                strokeDasharray="5 5"
                strokeWidth={1.5}
                label={{
                  value: `Max Depth ${criticalDepthCm}cm`,
                  position: 'insideTopLeft',
                  fill: '#FCA5A5',
                  fontSize: 10,
                  fontFamily: 'JetBrains Mono',
                }}
              />
              <ReferenceLine
                yAxisId="moisture"
                y={activeGenotype.maxMoisturePct}
                stroke="#F59E0B"
                strokeDasharray="4 4"
                strokeWidth={1.25}
                label={{
                  value: `Max Moisture ${activeGenotype.maxMoisturePct}%`,
                  position: 'insideTopRight',
                  fill: '#FCD34D',
                  fontSize: 10,
                  fontFamily: 'JetBrains Mono',
                }}
              />
              <ReferenceLine
                yAxisId="moisture"
                y={activeGenotype.minMoisturePct}
                stroke="#F59E0B"
                strokeDasharray="4 4"
                strokeWidth={1.25}
                label={{
                  value: `Min Moisture ${activeGenotype.minMoisturePct}%`,
                  position: 'insideBottomRight',
                  fill: '#FCD34D',
                  fontSize: 10,
                  fontFamily: 'JetBrains Mono',
                }}
              />

              <Area
                yAxisId="water"
                type="monotone"
                dataKey="waterLevel"
                name="Water Level (cm)"
                stroke="#06B6D4"
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#waterGrad)"
                isAnimationActive={false}
              />
              <Area
                yAxisId="moisture"
                type="monotone"
                dataKey="soilMoisture"
                name="Soil Moisture (%)"
                stroke="#10B981"
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#moistureGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
