import React from 'react';
import { ShieldCheck, HardHat, Check, AlertCircle, Database, Sparkles } from 'lucide-react';
import { FullWallAnalysis } from '../../types';

interface WindowsStatusBarProps {
  analysis: FullWallAnalysis;
  onOpenAboutDeveloper?: () => void;
}

export const WindowsStatusBar: React.FC<WindowsStatusBarProps> = ({
  analysis,
  onOpenAboutDeveloper,
}) => {
  const staticPass = analysis.stabilityStatic.overallStabilityPass;
  const seismicPass = !analysis.seismic.enabled || (analysis.stabilitySeismic?.overallStabilityPass ?? true);
  const pass = staticPass && seismicPass;

  return (
    <div className="h-7 bg-slate-900 border-t border-slate-800 flex items-center justify-between px-3 text-[11px] text-slate-400 select-none font-mono">
      {/* Left: Status & Engine info */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${pass ? 'bg-emerald-400' : 'bg-rose-400'}`} />
          <span className={pass ? 'text-emerald-300' : 'text-rose-300'}>
            {pass ? 'Listo - Cálculo Válido' : 'Atención: No cumple todos los FS'}
          </span>
        </div>

        <div className="h-3 w-px bg-slate-800" />

        <div className="flex items-center gap-1 text-slate-400">
          <HardHat className="w-3.5 h-3.5 text-sky-400" />
          <span>Norma: RNE NTP E.030, E.050, E.060</span>
        </div>

        <div className="h-3 w-px bg-slate-800" />

        <div className="flex items-center gap-1 text-slate-400 hidden lg:flex">
          <span>Zona Sísmica Z{analysis.seismic.zone} (Z={analysis.seismic.zone === 4 ? '0.45' : analysis.seismic.zone === 3 ? '0.35' : analysis.seismic.zone === 2 ? '0.25' : '0.10'})</span>
        </div>
      </div>

      {/* Center/Right: Developer Author Attribution */}
      <button
        onClick={onOpenAboutDeveloper}
        className="hidden md:flex items-center gap-1.5 text-[10px] text-slate-400 hover:text-sky-300 transition group cursor-pointer px-2.5 py-0.5 rounded-md bg-slate-950/60 border border-slate-800 hover:border-sky-600"
        title="CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L. — Msc. Ing. Ningsiar Lima Usnayo"
      >
        <span className="text-slate-500">Desarrollo:</span>
        <span className="font-bold text-slate-200 group-hover:text-sky-300">
          CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L.
        </span>
        <span className="text-slate-600">•</span>
        <span className="text-amber-300 font-medium">
          Msc. Ing. Ningsiar Lima U.
        </span>
      </button>

      {/* Right: Quantities summary and Project Code */}
      <div className="flex items-center gap-3">
        <div className="text-slate-400 hidden sm:block">
          Concreto: <span className="text-slate-200 font-semibold">{analysis.quantities.concreteVolumeM3PerM} m³/m</span>
        </div>
        <div className="text-slate-400 hidden sm:block">
          Acero: <span className="text-slate-200 font-semibold">{analysis.quantities.steelWeightKgPerM} kg/m</span>
        </div>
        <div className="text-slate-400">
          Costo Est.: <span className="text-emerald-400 font-semibold">S/. {analysis.quantities.costPerMeterPEN.toLocaleString()}/m</span>
        </div>

        <div className="h-3 w-px bg-slate-800" />

        <div className="text-slate-500">
          {analysis.project.code || 'MC-2026'}
        </div>
      </div>
    </div>
  );
};
