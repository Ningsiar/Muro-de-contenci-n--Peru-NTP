import React from 'react';
import { SoilData } from '../../types';
import { Layers, Droplets, Shield, Sparkles } from 'lucide-react';

interface SoilPanelProps {
  soil: SoilData;
  onChange: (newSoil: SoilData) => void;
}

export const SoilPanel: React.FC<SoilPanelProps> = ({ soil, onChange }) => {
  const update = (fields: Partial<SoilData>) => {
    onChange({ ...soil, ...fields });
  };

  const peruvianSoilPresets = [
    {
      name: 'Grava de Lima (Costa - Rígido)',
      gamma_s: 1.90,
      phi: 35,
      c: 0.0,
      q_adm: 4.0,
      Es: 4000,
      phi_f: 36,
      gamma_f: 2.00,
    },
    {
      name: 'Arena Limosa / Eólica (Costa - Lurin / Chimbote)',
      gamma_s: 1.75,
      phi: 29,
      c: 0.0,
      q_adm: 2.0,
      Es: 2000,
      phi_f: 30,
      gamma_f: 1.80,
    },
    {
      name: 'Suelo Cohesivo / Arcilla Media (Sierra - Cusco / Huancayo)',
      gamma_s: 1.80,
      phi: 24,
      c: 1.5,
      q_adm: 2.2,
      Es: 1800,
      phi_f: 25,
      gamma_f: 1.85,
    },
    {
      name: 'Roca Fracturada / Conglomerado Firme',
      gamma_s: 2.10,
      phi: 40,
      c: 2.0,
      q_adm: 6.0,
      Es: 7000,
      phi_f: 42,
      gamma_f: 2.20,
    },
  ];

  return (
    <div className="p-4 space-y-5 text-slate-200 text-xs overflow-y-auto max-h-full">
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-emerald-400" />
            Parámetros Geotécnicos (NTP / RNE E.050)
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Propiedades del suelo de relleno y terreno de fundación
          </p>
        </div>
      </div>

      {/* Preset soil selector */}
      <div className="space-y-1.5">
        <label className="font-semibold text-slate-300">Estratos Típicos en Perú</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {peruvianSoilPresets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => {
                update({
                  gamma_s: p.gamma_s,
                  phi: p.phi,
                  c: p.c,
                  delta_wall: Number((p.phi * (2 / 3)).toFixed(1)),
                  q_adm: p.q_adm,
                  Es: p.Es,
                  phi_f: p.phi_f,
                  gamma_f: p.gamma_f,
                  delta_base: Number((p.phi_f * (2 / 3)).toFixed(1)),
                });
              }}
              className="p-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/50 rounded-lg text-left transition group"
            >
              <div className="font-medium text-slate-200 group-hover:text-emerald-400">
                {p.name}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                γ={p.gamma_s} tn/m³ | φ={p.phi}° | q_adm={p.q_adm} kg/cm²
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Backfill Soil Parameters */}
      <div className="space-y-3">
        <h4 className="font-semibold text-slate-300 text-xs border-b border-slate-800/80 pb-1">
          1. Suelo de Relleno (Trasdós)
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Unit weight gamma_s */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Peso Específico Húmedo (γ)</label>
              <span className="text-[10px] text-emerald-400 font-mono">tn/m³</span>
            </div>
            <input
              type="number"
              step="0.05"
              min="1.2"
              max="2.5"
              value={soil.gamma_s}
              onChange={e => update({ gamma_s: parseFloat(e.target.value) || 1.8 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-emerald-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Típico: 1.70 a 1.95 tn/m³</span>
          </div>

          {/* Friction angle phi */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Ángulo de Fricción Interna (φ)</label>
              <span className="text-[10px] text-emerald-400 font-mono">Grados (°)</span>
            </div>
            <input
              type="number"
              step="0.5"
              min="15"
              max="45"
              value={soil.phi}
              onChange={e => {
                const phiVal = parseFloat(e.target.value) || 30;
                update({ phi: phiVal, delta_wall: Number((phiVal * (2 / 3)).toFixed(1)) });
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-emerald-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Típico grava/arena: 28° a 38°</span>
          </div>

          {/* Cohesion c */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Cohesión del Relleno (c)</label>
              <span className="text-[10px] text-emerald-400 font-mono">tn/m²</span>
            </div>
            <input
              type="number"
              step="0.1"
              min="0.0"
              max="10.0"
              value={soil.c}
              onChange={e => update({ c: parseFloat(e.target.value) || 0.0 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-emerald-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Normalmente c = 0 para rellenos granulares filtrantes</span>
          </div>

          {/* Wall-Soil Friction Angle delta */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Fricción Suelo-Muro (δ)</label>
              <span className="text-[10px] text-emerald-400 font-mono">Grados (°)</span>
            </div>
            <input
              type="number"
              step="0.5"
              min="0"
              max={soil.phi}
              value={soil.delta_wall}
              onChange={e => update({ delta_wall: parseFloat(e.target.value) || 0 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-emerald-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Típico: 2/3 φ = {(soil.phi * (2 / 3)).toFixed(1)}°</span>
          </div>
        </div>
      </div>

      {/* Foundation Soil Parameters */}
      <div className="space-y-3">
        <h4 className="font-semibold text-slate-300 text-xs border-b border-slate-800/80 pb-1">
          2. Suelo de Cimentación / Fundación (NTP E.050)
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Allowable bearing capacity q_adm */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Capacidad Admisible (q_adm)</label>
              <span className="text-[10px] text-emerald-400 font-mono">kg/cm²</span>
            </div>
            <input
              type="number"
              step="0.10"
              min="0.5"
              max="20.0"
              value={soil.q_adm}
              onChange={e => update({ q_adm: parseFloat(e.target.value) || 1.0 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-emerald-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">{(soil.q_adm * 10).toFixed(1)} tn/m² (Estudio de Mecánica de Suelos)</span>
          </div>

          {/* Friction angle of foundation phi_f */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Fricción Cimentación (φ_f)</label>
              <span className="text-[10px] text-emerald-400 font-mono">Grados (°)</span>
            </div>
            <input
              type="number"
              step="0.5"
              min="15"
              max="45"
              value={soil.phi_f}
              onChange={e => {
                const phif = parseFloat(e.target.value) || 30;
                update({ phi_f: phif, delta_base: Number((phif * (2 / 3)).toFixed(1)) });
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-emerald-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Coef. Fricción μ = tan(δ_base) = {Math.tan((soil.delta_base || soil.phi_f * 0.67) * (Math.PI / 180)).toFixed(3)}</span>
          </div>

          {/* Foundation modulus of elasticity Es */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Módulo de Elasticidad (Es)</label>
              <span className="text-[10px] text-emerald-400 font-mono">tn/m²</span>
            </div>
            <input
              type="number"
              step="100"
              min="500"
              max="50000"
              value={soil.Es}
              onChange={e => update({ Es: parseFloat(e.target.value) || 2000 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-emerald-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Para cálculo de asentamientos inmediatos</span>
          </div>

          {/* Cohesion / Adhesion at base */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Adhesión en Base (ca)</label>
              <span className="text-[10px] text-emerald-400 font-mono">tn/m²</span>
            </div>
            <input
              type="number"
              step="0.1"
              min="0.0"
              max="10.0"
              value={soil.adhesion}
              onChange={e => update({ adhesion: parseFloat(e.target.value) || 0.0 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-emerald-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">ca ≈ (0.5 a 0.75) * c_f</span>
          </div>
        </div>
      </div>

      {/* Water Table & Passive Pressure Options */}
      <div className="space-y-3 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-200">
            <input
              type="checkbox"
              checked={soil.hasWaterTable}
              onChange={e => update({ hasWaterTable: e.target.checked })}
              className="w-4 h-4 rounded border-slate-700 text-emerald-600 focus:ring-0 bg-slate-950"
            />
            <span className="flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-sky-400" />
              Nivel Freático en el Trasdós
            </span>
          </label>
        </div>

        {soil.hasWaterTable && (
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] text-slate-300">Altura del Nivel Freático (Hw desde la base)</label>
              <span className="text-[10px] text-sky-400 font-mono">m</span>
            </div>
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="10.0"
              value={soil.H_w}
              onChange={e => update({ H_w: parseFloat(e.target.value) || 0.5 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs"
            />
            <p className="text-[10px] text-amber-400/90">
              * Nota: En proyectos de ingeniería vial y urbana se recomienda instalar drenaje con barbacanas (Ø 2" @ 1.50m) y geotextil para eliminar el empuje hidrostático.
            </p>
          </div>
        )}

        {/* Passive Pressure */}
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-200">
            <input
              type="checkbox"
              checked={soil.considerPassive}
              onChange={e => update({ considerPassive: e.target.checked })}
              className="w-4 h-4 rounded border-slate-700 text-emerald-600 focus:ring-0 bg-slate-950"
            />
            <span>Considerar Empuje Pasivo Frontal (Reducción 50%)</span>
          </label>
        </div>
      </div>
    </div>
  );
};
