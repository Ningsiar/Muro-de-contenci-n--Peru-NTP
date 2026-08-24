import React from 'react';
import { GeometryData, WallType } from '../../types';
import { Compass, HelpCircle, Sparkles, Wand2 } from 'lucide-react';

interface GeometryPanelProps {
  geometry: GeometryData;
  onChange: (newGeo: GeometryData) => void;
  onApplyPreDimensioning: () => void;
}

export const GeometryPanel: React.FC<GeometryPanelProps> = ({
  geometry,
  onChange,
  onApplyPreDimensioning,
}) => {
  const update = (fields: Partial<GeometryData>) => {
    onChange({ ...geometry, ...fields });
  };

  const wallTypes: { id: WallType; label: string; desc: string }[] = [
    { id: 'cantilever', label: 'Voladizo Concreto Armado', desc: 'Muro en cantiléver estándar (Pantalla + Zapata)' },
    { id: 'gravity', label: 'Gravedad Ciclópeo', desc: 'Muro masivo de concreto ciclópeo f\'c=140 kg/cm² + 30% PG' },
    { id: 'cantilever_key', label: 'Con Dentellón (Key)', desc: 'Con llave de cortante inferior para alta resistencia al deslizamiento' },
    { id: 'l_shaped', label: 'Muro en L (Lindero)', desc: 'Sin talón posterior; toda la zapata se proyecta hacia la puntera' },
    { id: 'counterfort', label: 'Con Contrafuertes', desc: 'Para alturas H > 6.00m con nervaduras estructurales' },
  ];

  return (
    <div className="p-4 space-y-5 text-slate-200 text-xs overflow-y-auto max-h-full">
      {/* Top Header & Pre-dimensioning button */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-sky-400" />
            Geometría y Dimensionamiento
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Definición dimensional según recomendaciones del RNE y MTC
          </p>
        </div>

        <button
          onClick={onApplyPreDimensioning}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-sky-950/60 hover:bg-sky-900 border border-sky-600/50 rounded-lg text-sky-300 transition text-xs font-medium"
          title="Ajustar dimensiones sugeridas por predimensionamiento empírico (B = 0.5H a 0.7H, hz = H/10, etc.)"
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>Predimensionar</span>
        </button>
      </div>

      {/* Wall Type Selection */}
      <div className="space-y-1.5">
        <label className="font-semibold text-slate-300">Tipo de Muro de Contención</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {wallTypes.map(t => (
            <button
              key={t.id}
              onClick={() => {
                const hasKey = t.id === 'cantilever_key';
                update({ wallType: t.id, hasKey });
              }}
              className={`p-2.5 rounded-lg border text-left transition ${
                geometry.wallType === t.id
                  ? 'border-sky-500 bg-sky-950/40 text-slate-100 shadow-sm'
                  : 'border-slate-800 bg-slate-900 hover:bg-slate-850 text-slate-400'
              }`}
            >
              <div className="font-semibold text-slate-200">{t.label}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{t.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Dimension Inputs Grid */}
      <div className="space-y-3">
        <h4 className="font-semibold text-slate-300 text-xs border-b border-slate-800/80 pb-1">
          Dimensiones Principales (Metros)
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Height H */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Altura Total (H)</label>
              <span className="text-[10px] text-sky-400 font-mono">m</span>
            </div>
            <input
              type="number"
              step="0.10"
              min="1.0"
              max="15.0"
              value={geometry.H}
              onChange={e => update({ H: parseFloat(e.target.value) || 1.0 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-sky-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Desde la base de la zapata hasta la corona</span>
          </div>

          {/* Base Width B */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Ancho de Base (B)</label>
              <span className="text-[10px] text-sky-400 font-mono">m</span>
            </div>
            <input
              type="number"
              step="0.05"
              min="0.8"
              max="12.0"
              value={geometry.B}
              onChange={e => update({ B: parseFloat(e.target.value) || 0.8 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-sky-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Recomendado: {(0.5 * geometry.H).toFixed(2)}m a {(0.7 * geometry.H).toFixed(2)}m</span>
          </div>

          {/* Toe Width b1 */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Puntera / Pie (b₁)</label>
              <span className="text-[10px] text-sky-400 font-mono">m</span>
            </div>
            <input
              type="number"
              step="0.05"
              min="0.0"
              max={geometry.B}
              value={geometry.b_1}
              onChange={e => update({ b_1: parseFloat(e.target.value) || 0.0 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-sky-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Típico: {(geometry.B / 3).toFixed(2)}m (B/3)</span>
          </div>

          {/* Footing Slab Thickness hz */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Peralte Zapata (hz)</label>
              <span className="text-[10px] text-sky-400 font-mono">m</span>
            </div>
            <input
              type="number"
              step="0.05"
              min="0.25"
              max="2.0"
              value={geometry.h_z}
              onChange={e => update({ h_z: parseFloat(e.target.value) || 0.25 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-sky-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Típico: {(geometry.H / 10).toFixed(2)}m (H/10)</span>
          </div>

          {/* Crown Width bc */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Espesor Corona (bc)</label>
              <span className="text-[10px] text-sky-400 font-mono">m</span>
            </div>
            <input
              type="number"
              step="0.05"
              min="0.20"
              max="1.5"
              value={geometry.b_c}
              onChange={e => update({ b_c: parseFloat(e.target.value) || 0.20 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-sky-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Mínimo constructivo: 0.25m - 0.30m</span>
          </div>

          {/* Stem Base Width bb */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Espesor Base Pantalla (bb)</label>
              <span className="text-[10px] text-sky-400 font-mono">m</span>
            </div>
            <input
              type="number"
              step="0.05"
              min="0.25"
              max="2.5"
              value={geometry.b_b}
              onChange={e => update({ b_b: parseFloat(e.target.value) || 0.25 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-sky-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Típico: {(0.08 * (geometry.H - geometry.h_z)).toFixed(2)}m a {(0.10 * (geometry.H - geometry.h_z)).toFixed(2)}m</span>
          </div>

          {/* Embedment Depth Df */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Profundidad Desplante (Df)</label>
              <span className="text-[10px] text-sky-400 font-mono">m</span>
            </div>
            <input
              type="number"
              step="0.05"
              min="0.50"
              max="4.0"
              value={geometry.D_f}
              onChange={e => update({ D_f: parseFloat(e.target.value) || 0.50 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-sky-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Mínimo NTP E.050: 0.80m a 1.00m</span>
          </div>

          {/* Slope Angle beta */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-300">Inclinación del Relleno (β)</label>
              <span className="text-[10px] text-sky-400 font-mono">Grados (°)</span>
            </div>
            <input
              type="number"
              step="1"
              min="0"
              max="35"
              value={geometry.beta}
              onChange={e => update({ beta: parseFloat(e.target.value) || 0 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-sky-500 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500">Talud sobre el muro (β ≤ φ)</span>
          </div>
        </div>
      </div>

      {/* Key / Dentellón Parameters (if enabled) */}
      <div className="space-y-3 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-200">
            <input
              type="checkbox"
              checked={geometry.hasKey}
              onChange={e => update({ hasKey: e.target.checked })}
              className="w-4 h-4 rounded border-slate-700 text-sky-600 focus:ring-0 bg-slate-950"
            />
            <span>Incluir Dentellón (Llave de Cortante)</span>
          </label>
          <span className="text-[10px] text-slate-400">Aumenta FS al deslizamiento</span>
        </div>

        {geometry.hasKey && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-300">Profundidad (hk)</label>
              <input
                type="number"
                step="0.05"
                min="0.2"
                max="1.5"
                value={geometry.h_k}
                onChange={e => update({ h_k: parseFloat(e.target.value) || 0.2 })}
                className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-300">Ancho (bk)</label>
              <input
                type="number"
                step="0.05"
                min="0.2"
                max="1.5"
                value={geometry.b_k}
                onChange={e => update({ b_k: parseFloat(e.target.value) || 0.2 })}
                className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-300">Distancia desde Pie (xk)</label>
              <input
                type="number"
                step="0.05"
                min="0.0"
                max={geometry.B}
                value={geometry.x_k}
                onChange={e => update({ x_k: parseFloat(e.target.value) || 0.0 })}
                className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-mono text-xs"
              />
            </div>
          </div>
        )}
      </div>

      {/* Calculated Heel dimension indicator */}
      <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 flex items-center justify-between text-slate-300 font-mono">
        <span>Ancho de Talón resultante (b₂ = B - b₁ - bb):</span>
        <span className="font-bold text-sky-400">
          {(geometry.B - geometry.b_1 - geometry.b_b).toFixed(2)} m
        </span>
      </div>
    </div>
  );
};
