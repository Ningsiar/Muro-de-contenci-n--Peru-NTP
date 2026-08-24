import React, { useState } from 'react';
import { FullWallAnalysis, GeometryData } from '../../types';
import { optimizeWallGeometry, analyzeRetainingWall } from '../../services/engine/ntpCalculations';
import { Cpu, CheckCircle2, ArrowRight, Sparkles, TrendingDown, DollarSign, X } from 'lucide-react';

interface OptimizationModalProps {
  analysis: FullWallAnalysis;
  onApply: (newGeometry: GeometryData) => void;
  onClose: () => void;
}

export const OptimizationModal: React.FC<OptimizationModalProps> = ({
  analysis,
  onApply,
  onClose,
}) => {
  const [running, setRunning] = useState<boolean>(false);
  const [optimizedResult, setOptimizedResult] = useState<{
    geometry: GeometryData;
    analysis: FullWallAnalysis;
    volumeReductionPercent: number;
    costSavingsPENPerM: number;
  } | null>(null);

  const handleRunOptimizer = () => {
    setRunning(true);
    setTimeout(() => {
      const optGeometry = optimizeWallGeometry(analysis);
      const optAnalysis = analyzeRetainingWall(
        analysis.project,
        optGeometry,
        analysis.soil,
        analysis.surcharge,
        analysis.seismic,
        analysis.materials
      );

      const oldVol = analysis.quantities.concreteVolumeM3PerM;
      const newVol = optAnalysis.quantities.concreteVolumeM3PerM;
      const volDiff = Math.max(0, oldVol - newVol);
      const percent = oldVol > 0 ? (volDiff / oldVol) * 100 : 0;
      const savings = Math.max(0, analysis.quantities.costPerMeterPEN - optAnalysis.quantities.costPerMeterPEN);

      setOptimizedResult({
        geometry: optGeometry,
        analysis: optAnalysis,
        volumeReductionPercent: percent,
        costSavingsPENPerM: savings,
      });
      setRunning(false);
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl text-slate-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-950/60 border border-amber-800/80 rounded-xl text-amber-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                Optimizador Geométrico Inteligente NTP
              </h2>
              <p className="text-[11px] text-slate-400">
                Iteración algorítmica para minimizar volumen de concreto cumpliendo todos los Factores de Seguridad
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs">
          {!optimizedResult ? (
            <div className="space-y-4 text-center py-4">
              <div className="max-w-md mx-auto space-y-2 text-slate-300">
                <p>
                  El optimizador evalúa cientos de combinaciones de <strong>Ancho de Base B</strong>, <strong>Puntera b₁</strong>, <strong>Peralte hz</strong> y <strong>Espesor de Pantalla bb</strong>.
                </p>
                <p className="text-[11px] text-slate-400">
                  Garantiza el estricto cumplimiento de los límites del RNE: FS_v ≥ 1.75, FS_d ≥ 1.50, Excentricidad en tercio central (e ≤ B/6) y q_max ≤ q_adm.
                </p>
              </div>

              <button
                onClick={handleRunOptimizer}
                disabled={running}
                className="px-6 py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-bold rounded-xl shadow-lg transition flex items-center gap-2 mx-auto disabled:opacity-50"
              >
                <Cpu className={`w-4 h-4 ${running ? 'animate-spin' : ''}`} />
                <span>{running ? 'Calculando combinaciones óptimas...' : 'Ejecutar Optimización Ahora'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Savings Highlights */}
              <div className="grid grid-cols-2 gap-3 font-mono">
                <div className="p-3 bg-emerald-950/40 border border-emerald-800/80 rounded-xl">
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-sans font-semibold">
                    <TrendingDown className="w-3.5 h-3.5" /> Reducción de Concreto
                  </span>
                  <div className="text-xl font-black text-emerald-300 mt-1">
                    {optimizedResult.volumeReductionPercent.toFixed(1)}%
                  </div>
                  <span className="text-[10px] text-slate-400">
                    De {analysis.quantities.concreteVolumeM3PerM} m³/m a {optimizedResult.analysis.quantities.concreteVolumeM3PerM} m³/m
                  </span>
                </div>

                <div className="p-3 bg-amber-950/40 border border-amber-800/80 rounded-xl">
                  <span className="text-[10px] text-amber-400 flex items-center gap-1 font-sans font-semibold">
                    <DollarSign className="w-3.5 h-3.5" /> Ahorro Estimado por Metro
                  </span>
                  <div className="text-xl font-black text-amber-300 mt-1">
                    S/. {optimizedResult.costSavingsPENPerM.toFixed(2)}
                  </div>
                  <span className="text-[10px] text-slate-400">
                    Costo optimizado: S/. {optimizedResult.analysis.quantities.costPerMeterPEN.toFixed(2)} / m
                  </span>
                </div>
              </div>

              {/* Comparison Table */}
              <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
                <table className="w-full text-left font-mono text-[11px] divide-y divide-slate-800">
                  <thead className="bg-slate-900 text-slate-400 uppercase text-[10px]">
                    <tr>
                      <th className="p-2.5">Parámetro</th>
                      <th className="p-2.5 text-center">Actual</th>
                      <th className="p-2.5 text-center"></th>
                      <th className="p-2.5 text-center text-amber-400">Optimizado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-300">
                    <tr>
                      <td className="p-2 font-medium">Ancho de Base (B)</td>
                      <td className="p-2 text-center">{analysis.geometry.B.toFixed(2)} m</td>
                      <td className="p-2 text-center text-slate-500"><ArrowRight className="w-3.5 h-3.5 mx-auto" /></td>
                      <td className="p-2 text-center font-bold text-amber-400">{optimizedResult.geometry.B.toFixed(2)} m</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-medium">Puntera (b₁)</td>
                      <td className="p-2 text-center">{analysis.geometry.b_1.toFixed(2)} m</td>
                      <td className="p-2 text-center text-slate-500"><ArrowRight className="w-3.5 h-3.5 mx-auto" /></td>
                      <td className="p-2 text-center font-bold text-amber-400">{optimizedResult.geometry.b_1.toFixed(2)} m</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-medium">Peralte Zapata (hz)</td>
                      <td className="p-2 text-center">{analysis.geometry.h_z.toFixed(2)} m</td>
                      <td className="p-2 text-center text-slate-500"><ArrowRight className="w-3.5 h-3.5 mx-auto" /></td>
                      <td className="p-2 text-center font-bold text-amber-400">{optimizedResult.geometry.h_z.toFixed(2)} m</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-medium">FS Volteo</td>
                      <td className="p-2 text-center">{analysis.stabilityStatic.FS_overturning.toFixed(2)}</td>
                      <td className="p-2 text-center text-slate-500"><ArrowRight className="w-3.5 h-3.5 mx-auto" /></td>
                      <td className="p-2 text-center font-bold text-emerald-400">{optimizedResult.analysis.stabilityStatic.FS_overturning.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-medium">FS Deslizamiento</td>
                      <td className="p-2 text-center">{analysis.stabilityStatic.FS_sliding.toFixed(2)}</td>
                      <td className="p-2 text-center text-slate-500"><ArrowRight className="w-3.5 h-3.5 mx-auto" /></td>
                      <td className="p-2 text-center font-bold text-emerald-400">{optimizedResult.analysis.stabilityStatic.FS_sliding.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2 hover:bg-slate-800 text-slate-300 rounded-lg text-xs transition"
          >
            Cerrar
          </button>
          {optimizedResult && (
            <button
              onClick={() => {
                onApply(optimizedResult.geometry);
                onClose();
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs shadow-md transition flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Aplicar Dimensiones Optimizadas</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
