import React from 'react';
import { SeismicE030Data } from '../../types';
import { Activity, MapPin, Info, CheckCircle2 } from 'lucide-react';
import { calculateZFactor, calculateSoilSFactor, calculateUFactor } from '../../services/engine/ntpCalculations';

interface SeismicPanelProps {
  seismic: SeismicE030Data;
  onChange: (newSeismic: SeismicE030Data) => void;
}

export const SeismicPanel: React.FC<SeismicPanelProps> = ({ seismic, onChange }) => {
  const update = (fields: Partial<SeismicE030Data>) => {
    onChange({ ...seismic, ...fields });
  };

  const zones: { zone: 1 | 2 | 3 | 4; Z: number; name: string; departments: string }[] = [
    {
      zone: 4,
      Z: 0.45,
      name: 'Zona 4 - Costa Muy Alta Sismicidad',
      departments: 'Lima, Callao, Ica, Piura, Lambayeque, La Libertad, Ancash costa, Arequipa costa, Moquegua, Tacna',
    },
    {
      zone: 3,
      Z: 0.35,
      name: 'Zona 3 - Sierra Alta Sismicidad',
      departments: 'Cusco, Cajamarca, Junín, Huánuco, Pasco, Ayacucho, Apurímac, Puno, San Martín, Arequipa sierra',
    },
    {
      zone: 2,
      Z: 0.25,
      name: 'Zona 2 - Selva Alta / Media Sismicidad',
      departments: 'Ucayali, Madre de Dios, Amazonas, Loreto oeste',
    },
    {
      zone: 1,
      Z: 0.10,
      name: 'Zona 1 - Selva Baja / Baja Sismicidad',
      departments: 'Iquitos, Loreto este',
    },
  ];

  const soilProfiles: { id: 'S0' | 'S1' | 'S2' | 'S3'; name: string; desc: string }[] = [
    { id: 'S0', name: 'Perfil S0: Roca Dura', desc: 'Vs > 1500 m/s' },
    { id: 'S1', name: 'Perfil S1: Roca o Suelo Muy Rígido', desc: 'Vs > 500 m/s, Grava densa, Suelo firme' },
    { id: 'S2', name: 'Perfil S2: Suelos Intermedios', desc: 'Vs: 180 a 500 m/s, Arena densa o arcilla medianamente compacta' },
    { id: 'S3', name: 'Perfil S3: Suelos Blandos', desc: 'Vs < 180 m/s, Arcillas blandas o arenas sueltas' },
  ];

  const categories: { id: 'A' | 'B' | 'C'; U: number; name: string; desc: string }[] = [
    { id: 'A', U: 1.5, name: 'Categoría A: Edificaciones Esenciales / Muros Viales Críticos', desc: 'Puentes, hospitales, carreteras estratégicas' },
    { id: 'B', U: 1.3, name: 'Categoría B: Edificaciones Importantes', desc: 'Escuelas, centros comerciales, muros de contención principales' },
    { id: 'C', U: 1.0, name: 'Categoría C: Edificaciones Comunes', desc: 'Viviendas, muros perimétricos y urbanos estándar' },
  ];

  const currentZ = calculateZFactor(seismic.zone);
  const currentS = calculateSoilSFactor(seismic.zone, seismic.soilProfile);
  const currentU = calculateUFactor(seismic.useCategory);
  const autoKh = Math.min(0.50, Math.max(0.05, 0.5 * (currentZ * currentU * currentS / (seismic.R_factor || 1.25))));
  const autoKv = 0.5 * autoKh;

  return (
    <div className="p-4 space-y-5 text-slate-200 text-xs overflow-y-auto max-h-full">
      {/* Title & Enable Switch */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-pink-400" />
            Análisis Pseudostático Sísmico (NTP E.030 / M-O)
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Cálculo de empuje dinámico por el método de Mononobe-Okabe y Seed-Whitman
          </p>
        </div>

        <label className="flex items-center gap-2 cursor-pointer bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
          <input
            type="checkbox"
            checked={seismic.enabled}
            onChange={e => update({ enabled: e.target.checked })}
            className="w-4 h-4 rounded border-slate-700 text-pink-600 focus:ring-0 bg-slate-950"
          />
          <span className="font-semibold text-slate-200">
            {seismic.enabled ? 'Sismo Activado' : 'Sin Sismo (Solo Estático)'}
          </span>
        </label>
      </div>

      {seismic.enabled && (
        <>
          {/* Seismic Zone Selection */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-pink-400" />
              Zonificación Sísmica del Perú (NTP E.030 - Artículo 10)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {zones.map(z => (
                <button
                  key={z.zone}
                  onClick={() => update({ zone: z.zone })}
                  className={`p-2.5 rounded-lg border text-left transition ${
                    seismic.zone === z.zone
                      ? 'border-pink-500 bg-pink-950/30 text-slate-100 shadow-sm'
                      : 'border-slate-800 bg-slate-900 hover:bg-slate-850 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{z.name}</span>
                    <span className="font-mono font-bold text-pink-400 px-1.5 py-0.5 bg-pink-950 rounded border border-pink-800/80">
                      Z = {z.Z.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                    {z.departments}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Soil Profile Selection */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-300">Perfil del Suelo de Cimentación (Factor S)</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {soilProfiles.map(s => (
                <button
                  key={s.id}
                  onClick={() => update({ soilProfile: s.id })}
                  className={`p-2 rounded-lg border text-left transition ${
                    seismic.soilProfile === s.id
                      ? 'border-pink-500 bg-pink-950/30 text-slate-100'
                      : 'border-slate-800 bg-slate-900 hover:bg-slate-850 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{s.name}</span>
                    <span className="font-mono text-[10px] text-pink-400">
                      S = {calculateSoilSFactor(seismic.zone, s.id).toFixed(2)}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{s.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Use Category Selection */}
          <div className="space-y-2">
            <label className="font-semibold text-slate-300">Categoría y Factor de Uso (Factor U)</label>
            <div className="grid grid-cols-1 gap-2">
              {categories.map(c => (
                <button
                  key={c.id}
                  onClick={() => update({ useCategory: c.id })}
                  className={`p-2 rounded-lg border text-left transition ${
                    seismic.useCategory === c.id
                      ? 'border-pink-500 bg-pink-950/30 text-slate-100'
                      : 'border-slate-800 bg-slate-900 hover:bg-slate-850 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{c.name}</span>
                    <span className="font-mono text-pink-400 font-bold">U = {c.U.toFixed(2)}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{c.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Coefficients Calculation Mode */}
          <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-3 font-mono">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-200 text-xs">
                Coeficientes Sísmicos Mononobe-Okabe
              </span>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={seismic.autoCoefficients}
                  onChange={e => update({ autoCoefficients: e.target.checked })}
                  className="rounded border-slate-700 text-pink-600 bg-slate-950"
                />
                <span>Cálculo Automático NTP</span>
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-[10px] text-slate-400">Factor Z</div>
                <div className="text-sm font-bold text-pink-400">{currentZ.toFixed(2)}</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-[10px] text-slate-400">Factor S</div>
                <div className="text-sm font-bold text-pink-400">{currentS.toFixed(2)}</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-[10px] text-slate-400">Factor U</div>
                <div className="text-sm font-bold text-pink-400">{currentU.toFixed(2)}</div>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800">
                <div className="text-[10px] text-slate-400">Reducción R</div>
                <div className="text-sm font-bold text-pink-400">{seismic.R_factor || 1.25}</div>
              </div>
            </div>

            {seismic.autoCoefficients ? (
              <div className="p-2.5 bg-slate-950/80 rounded border border-slate-800/80 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">kh (Aceleración Horizontal):</span>
                  <span className="text-emerald-400 font-bold">{autoKh.toFixed(3)} g</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">kv (Aceleración Vertical = 0.5 kh):</span>
                  <span className="text-emerald-400 font-bold">{autoKv.toFixed(3)} g</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-1">
                  Fórmula: kh = 0.5 · (Z · U · S / R) según recomendaciones RNE E.030 / E.050
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-300">kh Manual</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="0.60"
                    value={seismic.k_h}
                    onChange={e => update({ k_h: parseFloat(e.target.value) || 0.15 })}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-mono text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-300">kv Manual</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.0"
                    max="0.30"
                    value={seismic.k_v}
                    onChange={e => update({ k_v: parseFloat(e.target.value) || 0.0 })}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-mono text-xs"
                  />
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
