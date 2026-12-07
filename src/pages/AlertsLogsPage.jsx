import React, { useState, useMemo } from 'react';
import {
  BellRing,
  Smartphone,
  Search,
  AlertTriangle,
  ShieldAlert,
  Dna,
  CheckCircle2,
} from 'lucide-react';
import { useAgriFlood } from '../context/AgriFloodContext';

const CATEGORY_FILTERS = [
  { id: 'ALL', label: 'All Events' },
  { id: 'RISK', label: 'Risk Transitions' },
  { id: 'ACTUATOR', label: 'Actuators' },
  { id: 'EQUILIBRIUM', label: 'Equilibrium' },
  { id: 'GENOTYPE', label: 'Genotypes' },
  { id: 'SYSTEM', label: 'System' },
];

export default function AlertsLogsPage() {
  const {
    eventLogs,
    twilioSmsEnabled,
    setTwilioSmsEnabled,
    twilioPhoneNumber,
    setTwilioPhoneNumber,
    activeNode,
  } = useAgriFlood();

  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLogs = useMemo(() => {
    return eventLogs.filter((evt) => {
      const matchesCat =
        categoryFilter === 'ALL' || evt.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        evt.title.toLowerCase().includes(q) ||
        evt.detail.toLowerCase().includes(q) ||
        evt.nodeName.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [eventLogs, categoryFilter, searchQuery]);

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'DANGER':
        return {
          cls: 'bg-red-500/15 text-red-300 border-red-500/35',
          icon: ShieldAlert,
        };
      case 'WARNING':
        return {
          cls: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
          icon: AlertTriangle,
        };
      case 'SAFE':
        return {
          cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
          icon: CheckCircle2,
        };
      default:
        return {
          cls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
          icon: Dna,
        };
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Left Column: Filterable Event & Actuator Timeline */}
      <section className="xl:col-span-8 glass-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Event & Actuator Audit Timeline
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live log of biological risk shifts, genotype swaps, pump activations & drain valve events
            </p>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-300 self-start">
            {filteredLogs.length} entries
          </span>
        </div>

        {/* Filter Chips & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_FILTERS.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                      : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-56 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search logs..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/50"
            />
          </div>
        </div>

        {/* Timeline Feed */}
        <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
          {filteredLogs.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No events match the current filter. Adjust the Demo Simulation slider to generate live transitions.
            </div>
          ) : (
            filteredLogs.map((evt) => {
              const sev = getSeverityBadge(evt.severity);
              const SevIcon = sev.icon;
              return (
                <div
                  key={evt.id}
                  className="rounded-2xl bg-white/[0.025] border border-white/[0.07] hover:border-white/[0.14] p-4 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${sev.cls}`}
                      >
                        <SevIcon className="w-3 h-3" />
                        {evt.severity}
                      </span>
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-white/[0.05] text-slate-300 border border-white/[0.06]">
                        {evt.category}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {evt.nodeName}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-slate-400">
                      {evt.timestamp}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-white">
                    {evt.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {evt.detail}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Right Column: SMS Alert Dispatch Controls */}
      <aside className="xl:col-span-4 space-y-5">
        <div className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-white/[0.08]">
            <BellRing className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">
              Notification Channels
            </h3>
          </div>

          {/* Twilio SMS Alerts */}
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                  Twilio SMS Alerts
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Dispatches farmer SMS warnings on moisture saturation or drought breach
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={twilioSmsEnabled}
                onClick={() => setTwilioSmsEnabled((v) => !v)}
                className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                  twilioSmsEnabled ? 'bg-cyan-500' : 'bg-white/[0.15]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                    twilioSmsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Recipient Phone Number (Preview)
              </label>
              <input
                type="tel"
                value={twilioPhoneNumber}
                onChange={(e) => setTwilioPhoneNumber(e.target.value)}
                className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-400/50"
              />
              <div className="mt-2 rounded-lg bg-[#070A10] border border-white/[0.06] p-2.5 text-[11px] font-mono text-slate-300">
                <span className="text-slate-500">SMS Preview: </span>
                [AgriFlood] {twilioSmsEnabled ? 'ARMED' : 'PAUSED'} →{' '}
                {twilioPhoneNumber} · {activeNode.shortName}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
