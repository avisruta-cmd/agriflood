import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dna,
  Plus,
  ArrowRight,
  Droplets,
  Waves,
  Clock,
  CheckCircle2,
  X,
  BadgeCheck,
} from 'lucide-react';
import { useAgriFlood } from '../context/AgriFloodContext';
import { ToleranceBadge } from '../components/StatusBadges';

export default function GenotypeAtlasPage() {
  const navigate = useNavigate();
  const {
    genotypes,
    selectedGenotypeId,
    selectGenotypeById,
    addGenotype,
  } = useAgriFlood();

  const [activeCropFilter, setActiveCropFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [formState, setFormState] = useState({
    crop: 'Rice',
    cultivar: '',
    scientificName: 'Oryza sativa',
    geneticMarker: '',
    toleranceTier: 'Tolerant',
    maxSubmergenceDuration: '10 Days',
    vegetativeMaxDepthCm: 18,
    reproductiveMaxDepthCm: 13,
    minMoisturePct: 60,
    maxMoisturePct: 88,
    mechanismSummary:
      'Custom cultivar profile calibrated for localized floodplain hydrology and root-zone hypoxia tolerance.',
  });
  const [formError, setFormError] = useState('');

  const cropCounts = useMemo(() => {
    const counts = { All: genotypes.length };
    genotypes.forEach((g) => {
      counts[g.crop] = (counts[g.crop] || 0) + 1;
    });
    return counts;
  }, [genotypes]);

  const filterTabs = useMemo(() => Object.keys(cropCounts), [cropCounts]);

  const visibleGenotypes = useMemo(() => {
    if (activeCropFilter === 'All') return genotypes;
    return genotypes.filter((g) => g.crop === activeCropFilter);
  }, [genotypes, activeCropFilter]);

  const handleLoadGenotype = (id) => {
    selectGenotypeById(id);
    navigate('/');
  };

  const handleVegDepthChange = (val) => {
    const veg = Number(val);
    setFormState((prev) => ({
      ...prev,
      vegetativeMaxDepthCm: veg,
      reproductiveMaxDepthCm: Math.max(1, Math.round(veg * 0.7)),
    }));
  };

  const handleSubmitNewGenotype = (e) => {
    e.preventDefault();
    if (!formState.cultivar.trim() || !formState.geneticMarker.trim()) {
      setFormError('Cultivar name and genetic marker are required.');
      return;
    }
    if (Number(formState.minMoisturePct) >= Number(formState.maxMoisturePct)) {
      setFormError('Minimum moisture must be lower than maximum moisture.');
      return;
    }

    const newId = `${formState.cultivar
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

    addGenotype({
      id: newId,
      crop: formState.crop.trim() || 'Rice',
      cultivar: formState.cultivar.trim(),
      scientificName: formState.scientificName.trim() || 'Custom Cultivar',
      geneticMarker: formState.geneticMarker.trim(),
      ncbiAccession: 'LOCAL-DB',
      toleranceTier: formState.toleranceTier,
      maxSubmergenceDuration: formState.maxSubmergenceDuration.trim() || '5 Days',
      vegetativeMaxDepthCm: Number(formState.vegetativeMaxDepthCm),
      reproductiveMaxDepthCm: Number(formState.reproductiveMaxDepthCm),
      minMoisturePct: Number(formState.minMoisturePct),
      maxMoisturePct: Number(formState.maxMoisturePct),
      mechanismSummary: formState.mechanismSummary.trim(),
    });

    setFormError('');
    setModalOpen(false);
    setFormState((prev) => ({ ...prev, cultivar: '', geneticMarker: '' }));
  };

  return (
    <div className="space-y-6">
      {/* Header Controls & Crop Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const active = activeCropFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveCropFilter(tab)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40 shadow-[0_0_20px_-6px_rgba(16,185,129,0.45)]'
                    : 'bg-white/[0.04] text-slate-400 border-white/[0.08] hover:text-slate-100 hover:bg-white/[0.07]'
                }`}
              >
                {tab} ({cropCounts[tab]})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs sm:text-sm font-semibold transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add New Genotype
        </button>
      </div>

      {/* Genotype Profile Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {visibleGenotypes.map((genotype) => {
          const isCurrent = genotype.id === selectedGenotypeId;
          return (
            <div
              key={genotype.id}
              className={`glass-card rounded-2xl p-5 flex flex-col justify-between transition-all ${
                isCurrent
                  ? 'border-emerald-400/50 bg-emerald-500/[0.05] shadow-[0_0_28px_-8px_rgba(16,185,129,0.35)]'
                  : 'hover:border-white/[0.16]'
              }`}
            >
              <div>
                {/* Top Meta Row */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                      {genotype.crop} · {genotype.scientificName}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-0.5 flex items-center gap-2">
                      {genotype.cultivar}
                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">
                          <CheckCircle2 className="w-3 h-3" />
                          ACTIVE
                        </span>
                      )}
                    </h3>
                  </div>
                  <ToleranceBadge tier={genotype.toleranceTier} />
                </div>

                {/* Genetic Marker & NCBI Pill */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/12 border border-cyan-500/25 text-cyan-200 text-xs font-mono">
                    <Dna className="w-3.5 h-3.5 text-cyan-400" />
                    {genotype.geneticMarker}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-300 text-[11px] font-mono">
                    <BadgeCheck className="w-3 h-3 text-cyan-400" />
                    {genotype.ncbiAccession || 'NCBI'}
                  </span>
                </div>

                {/* Biological Threshold Metrics */}
                <div className="grid grid-cols-2 gap-2.5 mb-4">
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3">
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-1">
                      <Waves className="w-3.5 h-3.5 text-cyan-400" />
                      Veg / Repro Depth
                    </div>
                    <div className="font-mono text-sm font-bold text-white">
                      {genotype.vegetativeMaxDepthCm} cm{' '}
                      <span className="text-slate-500">/</span>{' '}
                      <span className="text-amber-300">
                        {genotype.reproductiveMaxDepthCm} cm
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3">
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-1">
                      <Droplets className="w-3.5 h-3.5 text-emerald-400" />
                      Moisture Range
                    </div>
                    <div className="font-mono text-sm font-bold text-emerald-300">
                      {genotype.minMoisturePct}% – {genotype.maxMoisturePct}%
                    </div>
                  </div>

                  <div className="col-span-2 rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      Max Submergence Duration
                    </span>
                    <span className="font-mono text-xs font-bold text-amber-200">
                      {genotype.maxSubmergenceDuration}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed mb-5">
                  {genotype.mechanismSummary}
                </p>
              </div>

              {/* Load Action Button */}
              <button
                type="button"
                onClick={() => handleLoadGenotype(genotype.id)}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border-emerald-400/40'
                    : 'bg-white/[0.05] hover:bg-emerald-500/15 text-slate-100 hover:text-emerald-200 border-white/[0.1] hover:border-emerald-400/35'
                }`}
              >
                <span>Load into Live Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Add New Genotype Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#111827] border border-white/[0.12] shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div>
                <h3 className="text-base font-bold text-white">
                  Add Custom Crop Genotype
                </h3>
                <p className="text-xs text-slate-400">
                  Extend biological threshold matrix without hardware firmware changes
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitNewGenotype} className="space-y-4 mt-4">
              {formError && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/35 text-xs text-red-200">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Crop Species
                  </label>
                  <input
                    type="text"
                    value={formState.crop}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, crop: e.target.value }))
                    }
                    placeholder="e.g., Rice, Barley"
                    className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400/50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Cultivar Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.cultivar}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, cultivar: e.target.value }))
                    }
                    placeholder="e.g., Samba-Sub1"
                    className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Genetic Marker *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.geneticMarker}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        geneticMarker: e.target.value,
                      }))
                    }
                    placeholder="e.g., Sub1A + qDTY"
                    className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400/50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Tolerance Tier
                  </label>
                  <select
                    value={formState.toleranceTier}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        toleranceTier: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-400/50"
                  >
                    <option value="Tolerant" className="bg-[#111827]">
                      Tolerant
                    </option>
                    <option value="Moderate" className="bg-[#111827]">
                      Moderate
                    </option>
                    <option value="Sensitive" className="bg-[#111827]">
                      Sensitive
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Veg Max Depth (cm)
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={30}
                    value={formState.vegetativeMaxDepthCm}
                    onChange={(e) => handleVegDepthChange(e.target.value)}
                    className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm font-mono text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Repro Depth (cm)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={formState.reproductiveMaxDepthCm}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        reproductiveMaxDepthCm: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm font-mono text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Max Submergence
                  </label>
                  <input
                    type="text"
                    value={formState.maxSubmergenceDuration}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        maxSubmergenceDuration: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm font-mono text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Min Moisture (%)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={90}
                    value={formState.minMoisturePct}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        minMoisturePct: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm font-mono text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Max Moisture (%)
                  </label>
                  <input
                    type="number"
                    min={20}
                    max={100}
                    value={formState.maxMoisturePct}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        maxMoisturePct: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl bg-white/[0.05] border border-white/[0.1] px-3 py-2 text-sm font-mono text-white focus:outline-none"
                  />
                </div>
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
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500/25 hover:bg-emerald-500/35 text-emerald-200 border border-emerald-400/40 cursor-pointer"
                >
                  Save to Genotype Atlas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
