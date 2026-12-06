import React, { useState } from 'react';
import {
  Cpu,
  BatteryCharging,
  Wifi,
  Volume2,
  Droplets,
  Power,
  Lock,
  Unlock,
  Plus,
  Sliders,
  Activity,
  X,
  CheckCircle2,
  Sun,
} from 'lucide-react';
import { useAgriFlood } from '../context/AgriFloodContext';

export default function NodesHardwarePage() {
  const {
    nodes,
    activeNodeId,
    handleNodeChange,
    addNode,
    soilMoisture,
    waterLevel,
    pumpOn,
    valveOpen,
    samplingRateMin,
    setSamplingRateMin,
    soilDensityBaseline,
    setSoilDensityBaseline,
    hysteresisPct,
    setHysteresisPct,
    movingAverageFilter,
    setMovingAverageFilter,
    activeGenotype,
  } = useAgriFlood();

  const [modalOpen, setModalOpen] = useState(false);
  const [newNodeName, setNewNodeName] = useState('');
  const [newPlotLabel, setNewPlotLabel] = useState('');
  const [newMcu, setNewMcu] = useState('ESP32-WROOM-32D');

  const handleRegisterNode = (e) => {
    e.preventDefault();
    if (!newNodeName.trim() || !newPlotLabel.trim()) return;
    const nextNum = nodes.length + 1;
    const id = `node-${String(nextNum).padStart(2, '0')}-${Date.now()
      .toString()
      .slice(-3)}`;

    addNode({
      id,
      name: newNodeName.trim(),
      shortName: `Node ${String(nextNum).padStart(2, '0')}`,
      plotLabel: newPlotLabel.trim(),
      mcu: newMcu,
      status: 'ONLINE',
      batteryPct: 92,
      solarCharging: true,
      signalDbm: -56,
      signalLabel: 'Strong (-56 dBm)',
      buzzerSpec: '90dB Buzzer / 50m LED Range',
      firmware: 'v2.4.1-edge',
      ipAddress: `10.12.0.${30 + nextNum}`,
      defaultGenotypeId: activeGenotype.id,
    });

    setNewNodeName('');
    setNewPlotLabel('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white tracking-tight">
            Registered ESP32 / Arduino Edge Field Nodes
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Solar + 18650 Li-ion power telemetry, LoRa/Wi-Fi signal strength & local audiovisual alarm specs
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs sm:text-sm font-semibold transition-all cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          Register New Node
        </button>
      </div>

      {/* Multi-Node Health Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {nodes.map((node) => {
          const isSelected = node.id === activeNodeId;
          const isOnline = node.status === 'ONLINE';
          return (
            <div
              key={node.id}
              onClick={() => handleNodeChange(node.id)}
              className={`glass-card rounded-2xl p-5 cursor-pointer transition-all ${
                isSelected
                  ? 'border-cyan-400/50 bg-cyan-500/[0.06] shadow-[0_0_28px_-8px_rgba(6,182,212,0.35)]'
                  : 'hover:border-white/[0.18]'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-cyan-400" />
                    <span className="font-mono text-xs text-slate-400">
                      {node.mcu}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1">
                    {node.name}
                  </h3>
                  <p className="text-xs text-slate-400">{node.plotLabel}</p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border ${
                    isOnline
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-red-500/15 text-red-300 border-red-500/30'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'
                    }`}
                  />
                  {node.status}
                </span>
              </div>

              {/* Battery + Signal Grid */}
              <div className="space-y-3">
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
                      Solar + 18650 Li-ion
                    </span>
                    <span className="font-mono font-bold text-emerald-300 flex items-center gap-1.5">
                      {node.solarCharging && (
                        <Sun className="w-3 h-3 text-amber-300" />
                      )}
                      {node.batteryPct}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        node.batteryPct > 70
                          ? 'bg-emerald-400'
                          : node.batteryPct > 40
                          ? 'bg-amber-400'
                          : 'bg-red-400'
                      }`}
                      style={{ width: `${node.batteryPct}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-0.5">
                      <Wifi className="w-3 h-3 text-cyan-400" />
                      Signal
                    </div>
                    <div className="font-mono font-semibold text-slate-200">
                      {node.signalLabel}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-0.5">
                      <Volume2 className="w-3 h-3 text-amber-400" />
                      Local Alert Spec
                    </div>
                    <div className="font-mono text-[10.5px] leading-snug font-semibold text-slate-200">
                      {node.buzzerSpec}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400">{node.ipAddress}</span>
                {isSelected ? (
                  <span className="text-cyan-300 flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Active Stream
                  </span>
                ) : (
                  <span className="text-slate-400 hover:text-white">
                    Click to Focus →
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* 3-Component Hardware Topology & Calibration Panel */}
      <section className="glass-card rounded-2xl p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">
                3-Component Hardware Topology & Calibration
              </h3>
              <p className="text-xs text-slate-400">
                Live pinout wiring status and closed-loop signal conditioning controls
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 px-3 py-1 rounded-lg self-start">
            Sampling: Every {samplingRateMin} min
          </span>
        </div>

        {/* 3 Wired Hardware Components */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Component 1: Capacitive Soil Moisture Sensor */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                <Droplets className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                ADC1_CH6 · GPIO 34
              </span>
            </div>
            <h4 className="text-sm font-bold text-white">
              Capacitive Soil Moisture Sensor
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Corrosion-resistant v1.2 probe + hydrostatic depth column
            </p>
            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between font-mono text-xs">
              <span className="text-slate-400">Live Reading</span>
              <span className="text-emerald-300 font-bold">
                {soilMoisture}% · {waterLevel.toFixed(1)} cm
              </span>
            </div>
          </div>

          {/* Component 2: Relay-Controlled Water Pump */}
          <div
            className={`rounded-2xl border p-4 transition-all ${
              pumpOn
                ? 'bg-cyan-500/[0.09] border-cyan-400/40'
                : 'bg-white/[0.03] border-white/[0.08]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">
                <Power className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                RELAY_CH1 · GPIO 26
              </span>
            </div>
            <h4 className="text-sm font-bold text-white">
              Relay-Controlled Water Pump
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              12V DC submersible irrigation intake via opto-isolated relay
            </p>
            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between font-mono text-xs">
              <span className="text-slate-400">Relay State</span>
              <span
                className={`font-bold ${
                  pumpOn ? 'text-cyan-300' : 'text-slate-300'
                }`}
              >
                {pumpOn ? 'ENERGIZED (ON)' : 'IDLE (OFF)'}
              </span>
            </div>
          </div>

          {/* Component 3: Solenoid Drain Valve */}
          <div
            className={`rounded-2xl border p-4 transition-all ${
              valveOpen
                ? 'bg-amber-500/[0.09] border-amber-400/40'
                : 'bg-white/[0.03] border-white/[0.08]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/25">
                {valveOpen ? (
                  <Unlock className="w-5 h-5" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                RELAY_CH2 · GPIO 27
              </span>
            </div>
            <h4 className="text-sm font-bold text-white">
              Solenoid Drain Valve
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              Normally-closed 12V brass discharge valve for flood relief
            </p>
            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between font-mono text-xs">
              <span className="text-slate-400">Valve State</span>
              <span
                className={`font-bold ${
                  valveOpen ? 'text-amber-300' : 'text-slate-300'
                }`}
              >
                {valveOpen ? 'OPEN (DRAINING)' : 'CLOSED (SEALED)'}
              </span>
            </div>
          </div>
        </div>

        {/* Calibration Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          {/* Data Sampling Rate */}
          <div className="rounded-2xl bg-white/[0.025] border border-white/[0.08] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-white">
                Data Sampling Rate
              </span>
              <span className="font-mono text-xs text-cyan-300">
                {samplingRateMin} min interval
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 1, label: '1 min (High)' },
                { val: 5, label: '5 min (Default)' },
                { val: 15, label: '15 min (Eco)' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setSamplingRateMin(opt.val)}
                  className={`py-2 px-3 rounded-xl text-xs font-mono font-semibold border transition-all cursor-pointer ${
                    samplingRateMin === opt.val
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45'
                      : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Moving-Average Noise Filter Toggle */}
          <div className="rounded-2xl bg-white/[0.025] border border-white/[0.08] p-4 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-semibold text-white">
                  Moving-Average Noise Filter
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                5-sample rolling window dampens ADC ripple & water surface splash spikes
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={movingAverageFilter}
              onClick={() => setMovingAverageFilter((v) => !v)}
              className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                movingAverageFilter ? 'bg-emerald-500' : 'bg-white/[0.15]'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                  movingAverageFilter ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Soil Density Baseline Slider */}
          <div className="rounded-2xl bg-white/[0.025] border border-white/[0.08] p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-white">
                Soil Density Baseline
              </span>
              <span className="font-mono text-xs font-bold text-emerald-300">
                {soilDensityBaseline.toFixed(2)} g/cm³
              </span>
            </div>
            <input
              type="range"
              aria-label="Soil Density Baseline"
              min={1.0}
              max={1.8}
              step={0.02}
              value={soilDensityBaseline}
              onChange={(e) => setSoilDensityBaseline(parseFloat(e.target.value))}
              style={{
                background: `linear-gradient(to right, #10B981 0%, #10B981 ${
                  ((soilDensityBaseline - 1.0) / 0.8) * 100
                }%, rgba(255,255,255,0.12) ${
                  ((soilDensityBaseline - 1.0) / 0.8) * 100
                }%, rgba(255,255,255,0.12) 100%)`,
              }}
              className="agriflood-slider w-full rounded-full"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1.5">
              <span>1.00 (Peat/Loam)</span>
              <span>1.32 (Alluvial Clay)</span>
              <span>1.80 (Compacted)</span>
            </div>
          </div>

          {/* Hysteresis Buffer (%) Slider */}
          <div className="rounded-2xl bg-white/[0.025] border border-white/[0.08] p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-white">
                Hysteresis Buffer (%)
              </span>
              <span className="font-mono text-xs font-bold text-amber-300">
                ±{hysteresisPct}% deadband
              </span>
            </div>
            <input
              type="range"
              aria-label="Hysteresis Buffer Percentage"
              min={0}
              max={5}
              step={0.5}
              value={hysteresisPct}
              onChange={(e) => setHysteresisPct(parseFloat(e.target.value))}
              style={{
                background: `linear-gradient(to right, #F59E0B 0%, #F59E0B ${
                  (hysteresisPct / 5) * 100
                }%, rgba(255,255,255,0.12) ${
                  (hysteresisPct / 5) * 100
                }%, rgba(255,255,255,0.12) 100%)`,
              }}
              className="agriflood-slider w-full rounded-full"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1.5">
              <span>0% (Strict)</span>
              <span>2% (Anti-Chatter)</span>
              <span>5% (Wide Latch)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Register New Node Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#111827] border border-white/[0.12] shadow-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-base font-bold text-white">
                Register New Field Node
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterNode} className="space-y-4 mt-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Node Identifier / Display Name *
                </label>
                <input
                  type="text"
                  required
                  value={newNodeName}
                  onChange={(e) => setNewNodeName(e.target.value)}
                  placeholder="e.g., Node 04 — South Terrace"
                  className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400/50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Plot Location Name *
                </label>
                <input
                  type="text"
                  required
                  value={newPlotLabel}
                  onChange={(e) => setNewPlotLabel(e.target.value)}
                  placeholder="e.g., Plot C — Riverbank Bund"
                  className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400/50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Microcontroller Hardware
                </label>
                <select
                  value={newMcu}
                  onChange={(e) => setNewMcu(e.target.value)}
                  className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none"
                >
                  <option value="ESP32-WROOM-32D" className="bg-[#111827]">
                    ESP32-WROOM-32D
                  </option>
                  <option value="ESP32-S3 LoRaWAN" className="bg-[#111827]">
                    ESP32-S3 LoRaWAN
                  </option>
                  <option value="Arduino Nano ESP32" className="bg-[#111827]">
                    Arduino Nano ESP32
                  </option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/[0.06] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-500/25 hover:bg-cyan-500/35 text-cyan-200 border border-cyan-400/40 cursor-pointer"
                >
                  Provision Node
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
