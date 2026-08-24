import React from 'react';
import { SurchargeLoadsData } from '../../types';
import { Sliders, Truck, User, Car, Shield } from 'lucide-react';

interface LoadsPanelProps {
  surcharge: SurchargeLoadsData;
  onChange: (newLoads: SurchargeLoadsData) => void;
}

export const LoadsPanel: React.FC<LoadsPanelProps> = ({ surcharge, onChange }) => {
  const update = (fields: Partial<SurchargeLoadsData>) => {
    onChange({ ...surcharge, ...fields });
  };

  const trafficPresets = [
    {
      id: 'none',
      name: 'Sin Sobrecarga (Relleno Libre)',
      q: 0.0,
      icon: Shield,
      desc: 'Terreno natural sin tránsito ni construcciones',
    },
    {
      id: 'pedestrian',
      name: 'Peatonal / Vereda Urbana (q = 0.50 tn/m²)',
      q: 0.50,
      icon: User,
      desc: 'Paso peatonal y áreas verdes residenciales',
    },
    {
      id: 'light_traffic',
      name: 'Tráfico Liviano Urbano (q = 1.00 tn/m²)',
      q: 1.00,
      icon: Car,
      desc: 'Calles urbanas, estacionamientos y vías locales (NTP E.020)',
    },
    {
      id: 'heavy_traffic_mtc',
      name: 'Tráfico Pesado Carretera MTC / HL-93 (q = 1.50 tn/m²)',
      q: 1.50,
      icon: Truck,
      desc: 'Camiones pesados, buses y autopistas (Manual MTC)',
    },
  ];

  return (
    <div className="p-4 space-y-5 text-slate-200 text-xs overflow-y-auto max-h-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-amber-400" />
            Sobrecargas y Cargas Vivas (NTP E.020 / MTC)
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Sobrecarga uniforme, tráfico vehicular, cargas concentradas e impacto
          </p>
        </div>
      </div>

      {/* Traffic Presets */}
      <div className="space-y-2">
        <label className="font-semibold text-slate-300">Tipo de Tránsito / Sobrecarga Superior</label>
        <div className="grid grid-cols-1 gap-2">
          {trafficPresets.map(tp => {
            const Icon = tp.icon;
            const isSelected = surcharge.trafficType === tp.id || (tp.id !== 'custom' && surcharge.q_uniform === tp.q);
            return (
              <button
                key={tp.id}
                onClick={() => {
                  update({
                    trafficType: tp.id as any,
                    q_uniform: tp.q,
                  });
                }}
                className={`p-3 rounded-lg border text-left flex items-start gap-3 transition ${
                  isSelected
                    ? 'border-amber-500 bg-amber-950/30 text-slate-100'
                    : 'border-slate-800 bg-slate-900 hover:bg-slate-850 text-slate-400'
                }`}
              >
                <div className={`p-2 rounded-lg ${isSelected ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{tp.name}</span>
                    <span className="font-mono text-amber-400 font-bold">{tp.q.toFixed(2)} tn/m²</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{tp.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom uniform load input */}
      <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <label className="font-medium text-slate-300">Sobrecarga Uniforme Personalizada (q)</label>
          <span className="text-[10px] text-amber-400 font-mono">tn/m²</span>
        </div>
        <input
          type="number"
          step="0.10"
          min="0.0"
          max="10.0"
          value={surcharge.q_uniform}
          onChange={e => update({ q_uniform: parseFloat(e.target.value) || 0, trafficType: 'custom' })}
          className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs focus:border-amber-500 focus:outline-none"
        />
        <div className="text-[10px] text-slate-500">
          Equivalente de altura de suelo: heq = q / γ = {(surcharge.q_uniform / 1.85).toFixed(2)} m
        </div>
      </div>

      {/* Parapet / Barrier railing load */}
      <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <label className="font-medium text-slate-300">Carga de Baranda / Parapeto en Corona</label>
          <span className="text-[10px] text-amber-400 font-mono">tn/m</span>
        </div>
        <input
          type="number"
          step="0.05"
          min="0.0"
          max="3.0"
          value={surcharge.barrierLoad}
          onChange={e => update({ barrierLoad: parseFloat(e.target.value) || 0 })}
          className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs"
        />
        <div className="text-[10px] text-slate-500">
          Peso de murete de seguridad o baranda metálica superior
        </div>
      </div>
    </div>
  );
};
