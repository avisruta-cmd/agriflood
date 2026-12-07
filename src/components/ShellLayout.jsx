import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  Dna,
  BellRing,
  SlidersHorizontal,
  Droplets,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  Zap,
  Radio,
} from 'lucide-react';
import { useAgriFlood } from '../context/AgriFloodContext';
import { getRiskStyles } from './StatusBadges';

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Live Telemetry',
    sublabel: 'Moisture & Actuators',
    icon: Activity,
  },
  {
    to: '/genotypes',
    label: 'Genotype Atlas',
    sublabel: '9-Cultivar Matrix',
    icon: Dna,
  },
  {
    to: '/alerts',
    label: 'Alert & Event Logs',
    sublabel: 'Timeline & SMS Alerts',
    icon: BellRing,
  },
];

const PAGE_TITLES = {
  '/': {
    title: 'Live Telemetry Dashboard',
    subtitle: 'Real-time biological moisture risk & closed-loop regulation',
  },
  '/genotypes': {
    title: 'Bioinformatics Genotype Atlas',
    subtitle: 'Crop-specific root-zone moisture tolerance database',
  },
  '/alerts': {
    title: 'Alert & Event Logs',
    subtitle: 'Audit timeline & SMS alert channel settings',
  },
};

export default function ShellLayout({ children }) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [simBarExpanded, setSimBarExpanded] = useState(true);

  const {
    nodes,
    activeNodeId,
    activeNode,
    handleNodeChange,
    activeGenotype,
    growthStage,
    soilMoisture,
    setSoilMoisture,
    controlMode,
    pumpOn,
    valveOpen,
    risk,
    eventLogs,
    applySimulationPreset,
  } = useAgriFlood();

  const pageMeta = PAGE_TITLES[location.pathname] || PAGE_TITLES['/'];
  const riskStyle = getRiskStyles(risk.level);

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex">
      {/* Subtle ambient background gradients */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-emerald-500/[0.04] blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-[480px] h-[480px] rounded-full bg-cyan-500/[0.04] blur-3xl" />
      </div>

      {/* Mobile backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Persistent Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 shrink-0 border-r border-white/[0.08] bg-[#0D121C]/95 backdrop-blur-xl flex flex-col transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="px-5 pt-5 pb-4 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/25 via-cyan-500/20 to-teal-500/10 border border-emerald-400/30 flex items-center justify-center shadow-[0_0_20px_-4px_rgba(16,185,129,0.45)]">
              <Droplets className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold tracking-tight text-white">
                  AgriFlood
                </span>
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                  v2.4
                </span>
              </div>
              <p className="text-[11px] text-slate-400 tracking-wide">
                Bio-Moisture OS
              </p>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06]"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Crop / Genotype Summary Pill */}
        <div className="px-4 pt-4">
          <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-3.5 backdrop-blur-md">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Active Genotype Profile
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${riskStyle.bg} ${riskStyle.text} ${riskStyle.border}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${riskStyle.dot}`} />
                {risk.level}
              </span>
            </div>
            <div className="text-sm font-semibold text-white flex items-center justify-between">
              <span>
                {activeGenotype.crop} · {activeGenotype.cultivar}
              </span>
            </div>
            <div className="mt-1 text-[11px] text-cyan-300/90 font-mono">
              {activeGenotype.geneticMarker}
            </div>
            <div className="mt-2.5 pt-2 border-t border-white/[0.06] grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-slate-400 block">Growth Stage</span>
                <span className="font-mono font-semibold text-slate-100">
                  {growthStage}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Moisture Band</span>
                <span className="font-mono font-semibold text-slate-100">
                  {activeGenotype.minMoisturePct}%–{activeGenotype.maxMoisturePct}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Primary Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Platform Modules
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3 px-3.5 py-2.5 rounded-xl border transition-all duration-150 ${
                    isActive
                      ? 'bg-emerald-500/12 border-emerald-400/35 text-white shadow-[0_0_24px_-6px_rgba(16,185,129,0.45)]'
                      : 'border-transparent text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] hover:border-white/[0.06]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`p-2 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-white/[0.04] text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {item.sublabel}
                      </div>
                    </div>
                    {item.to === '/alerts' && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-white/[0.06] text-slate-300 border border-white/[0.08]">
                        {eventLogs.length}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Bottom Loop Snapshot */}
        <div className="p-4 border-t border-white/[0.08] space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              Loop Mode
            </span>
            <span
              className={`font-mono text-[11px] px-2 py-0.5 rounded border ${
                controlMode === 'Auto'
                  ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}
            >
              {controlMode.toUpperCase()}
            </span>
          </div>
          <div className="text-[10px] font-mono text-slate-500 truncate">
            {activeNode.name}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0B0F17]/85 backdrop-blur-xl">
          <div className="px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-300 hover:text-white"
                aria-label="Open navigation"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                  {pageMeta.title}
                </h1>
                <p className="text-xs text-slate-400 hidden sm:block truncate">
                  {pageMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center flex-wrap gap-2.5 sm:gap-3">
              {/* Active Plot Selector */}
              <div className="flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-1.5">
                <Radio className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <select
                  aria-label="Active Plot"
                  value={activeNodeId}
                  onChange={(e) => handleNodeChange(e.target.value)}
                  className="bg-transparent text-xs sm:text-sm font-medium text-slate-100 focus:outline-none cursor-pointer pr-1"
                >
                  {nodes.map((node) => (
                    <option
                      key={node.id}
                      value={node.id}
                      className="bg-[#111827] text-slate-100"
                    >
                      {node.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pulsing Emerald LIVE Status Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-semibold">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                LIVE
              </div>

              {/* Toggle Demo Simulation Bar */}
              <button
                type="button"
                onClick={() => setSimBarExpanded((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.1] text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Demo Sim</span>
                {simBarExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>
            </div>
          </div>

          {/* Global Demo Simulation Bar / Drawer (Accessible on Every Page) */}
          {simBarExpanded && (
            <div className="border-t border-white/[0.06] bg-white/[0.025] px-4 sm:px-6 lg:px-8 py-3">
              <div className="flex flex-col xl:flex-row xl:items-center gap-3 justify-between">
                <div className="flex items-center flex-wrap gap-2 shrink-0">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 px-2 py-0.5 rounded-md">
                    Demo Simulation Controls
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => applySimulationPreset('optimal')}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/25 transition-colors cursor-pointer"
                    >
                      Optimal
                    </button>
                    <button
                      type="button"
                      onClick={() => applySimulationPreset('drought')}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 transition-colors cursor-pointer"
                    >
                      Drought
                    </button>
                    <button
                      type="button"
                      onClick={() => applySimulationPreset('saturation')}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/25 transition-colors cursor-pointer"
                    >
                      Waterlogged
                    </button>
                  </div>
                </div>

                {/* Soil Moisture Slider */}
                <div className="flex-1 min-w-0 max-w-xl">
                  <div className="flex items-center gap-3 min-w-0 bg-white/[0.03] border border-white/[0.06] rounded-xl px-3 py-2">
                    <Droplets className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
                        <span className="text-slate-300 font-medium whitespace-nowrap">
                          Soil Moisture (0–100%)
                        </span>
                        <span className="font-mono font-bold text-emerald-300 whitespace-nowrap">
                          {soilMoisture}%{' '}
                          <span className="text-slate-500 font-normal">
                            ({activeGenotype.minMoisturePct}–
                            {activeGenotype.maxMoisturePct}%)
                          </span>
                        </span>
                      </div>
                      <input
                        type="range"
                        aria-label="Simulated Soil Moisture"
                        min={0}
                        max={100}
                        step={1}
                        value={soilMoisture}
                        onChange={(e) => setSoilMoisture(parseInt(e.target.value, 10))}
                        style={{
                          background: `linear-gradient(to right, ${
                            soilMoisture < activeGenotype.minMoisturePct ||
                            soilMoisture > activeGenotype.maxMoisturePct
                              ? '#EF4444'
                              : '#10B981'
                          } 0%, ${
                            soilMoisture < activeGenotype.minMoisturePct ||
                            soilMoisture > activeGenotype.maxMoisturePct
                              ? '#EF4444'
                              : '#10B981'
                          } ${soilMoisture}%, rgba(255,255,255,0.12) ${soilMoisture}%, rgba(255,255,255,0.12) 100%)`,
                        }}
                        className="agriflood-slider w-full rounded-full"
                      />
                      <div className="relative h-1.5 mt-0.5">
                        <div
                          className="absolute top-0 h-1 bg-emerald-400/40 rounded"
                          style={{
                            left: `${activeGenotype.minMoisturePct}%`,
                            width: `${
                              activeGenotype.maxMoisturePct -
                              activeGenotype.minMoisturePct
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Mini Actuator Readout */}
                <div className="flex items-center gap-2 shrink-0 text-[11px] font-mono">
                  <span
                    className={`px-2.5 py-1 rounded-lg border ${riskStyle.bg} ${riskStyle.text} ${riskStyle.border} font-semibold`}
                  >
                    {risk.level}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-lg border ${
                      pumpOn
                        ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
                        : 'bg-white/[0.04] text-slate-400 border-white/[0.08]'
                    }`}
                  >
                    PUMP: {pumpOn ? 'ON' : 'OFF'}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-lg border ${
                      valveOpen
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                        : 'bg-white/[0.04] text-slate-400 border-white/[0.08]'
                    }`}
                  >
                    VALVE: {valveOpen ? 'OPEN' : 'CLOSED'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
