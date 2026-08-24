import React from 'react';
import { FullWallAnalysis } from '../../types';
import { Calculator, CheckCircle2, AlertTriangle, Scale, ShieldAlert, ArrowDown } from 'lucide-react';

interface StabilityResultsPanelProps {
  analysis: FullWallAnalysis;
}

export const StabilityResultsPanel: React.FC<StabilityResultsPanelProps> = ({ analysis }) => {
  const { stabilityStatic, stabilitySeismic, forcesTable, geometry, soil, earthPressures, seismic } = analysis;

  const checks = [
    {
      title: 'Factor de Seguridad al Volteo (FS_v)',
      value: stabilityStatic.FS_overturning.toFixed(2),
      required: `≥ ${stabilityStatic.FS_overturning_required.toFixed(2)}`,
      pass: stabilityStatic.overturningPass,
      formula: 'FS_v = Σ M_estabilizantes / Σ M_volcamiento',
      norma: 'NTP E.050 / RNE',
      seismicVal: stabilitySeismic ? stabilitySeismic.FS_overturning.toFixed(2) : undefined,
      seismicReq: '≥ 1.30',
      seismicPass: stabilitySeismic?.overturningPass,
    },
    {
      title: 'Factor de Seguridad al Deslizamiento (FS_d)',
      value: stabilityStatic.FS_sliding.toFixed(2),
      required: `≥ ${stabilityStatic.FS_sliding_required.toFixed(2)}`,
      pass: stabilityStatic.slidingPass,
      formula: 'FS_d = (N·tan(δ) + B·ca + Pp) / Σ H_actuantes',
      norma: 'NTP E.050 / RNE',
      seismicVal: stabilitySeismic ? stabilitySeismic.FS_sliding.toFixed(2) : undefined,
      seismicReq: '≥ 1.25',
      seismicPass: stabilitySeismic?.slidingPass,
    },
    {
      title: 'Posición de la Resultante y Excentricidad (e)',
      value: `${stabilityStatic.eccentricity.toFixed(2)} m`,
      required: `≤ B/6 = ${stabilityStatic.e_max_allowable.toFixed(2)} m`,
      pass: stabilityStatic.inMiddleThird,
      formula: 'e = B/2 - (Σ M_neto / Σ V) (Criterio del Tercio Central)',
      norma: 'NTP E.050 (Sin Tracción)',
      seismicVal: stabilitySeismic ? `${stabilitySeismic.eccentricity.toFixed(2)} m` : undefined,
      seismicReq: `≤ B/6 = ${stabilityStatic.e_max_allowable.toFixed(2)} m`,
      seismicPass: stabilitySeismic?.inMiddleThird,
    },
    {
      title: 'Presión Máxima de Contacto (q_max)',
      value: `${(stabilityStatic.q_max / 10).toFixed(2)} kg/cm²`,
      required: `≤ q_adm = ${soil.q_adm.toFixed(2)} kg/cm²`,
      pass: stabilityStatic.bearingPass,
      formula: 'q_max = (Σ V / B) · (1 + 6e/B) ≤ q_adm',
      norma: 'NTP E.050 (Capacidad Portante)',
      seismicVal: stabilitySeismic ? `${(stabilitySeismic.q_max / 10).toFixed(2)} kg/cm²` : undefined,
      seismicReq: `≤ ${(soil.q_adm * 1.30).toFixed(2)} kg/cm² (+30%)`,
      seismicPass: stabilitySeismic?.bearingPass,
    },
    {
      title: 'Asentamiento Elástico Inmediato (Se)',
      value: `${stabilityStatic.elasticSettlementCm.toFixed(2)} cm`,
      required: '≤ 2.54 cm (1 pulgada)',
      pass: stabilityStatic.settlementPass,
      formula: 'Se = q_prom · B · (1 - ν²) / Es · Is',
      norma: 'Criterio Bowles / Schmertmann',
    },
  ];

  return (
    <div className="p-4 space-y-5 text-slate-200 text-xs overflow-y-auto max-h-full">
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-sky-400" />
            Verificación de Estabilidad Geotécnica (NTP E.050 / E.030)
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Resumen de Factores de Seguridad, presiones en la base y tabla de momentos
          </p>
        </div>
      </div>

      {/* Verification Cards */}
      <div className="space-y-2.5">
        {checks.map((chk, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl border transition ${
              chk.pass
                ? 'bg-slate-900/90 border-slate-800'
                : 'bg-rose-950/20 border-rose-800/80 shadow-md'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                {chk.pass ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <div>
                  <div className="font-semibold text-slate-100 text-xs">{chk.title}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">{chk.formula}</div>
                </div>
              </div>

              <span className="text-[10px] text-slate-400 px-1.5 py-0.5 bg-slate-950 rounded border border-slate-800">
                {chk.norma}
              </span>
            </div>

            {/* Values Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-800/80 font-mono text-xs">
              {/* Static condition */}
              <div className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-slate-400 text-[10px]">Condición Estática:</span>
                <div className="flex items-center gap-1.5">
                  <span className={`font-bold ${chk.pass ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {chk.value}
                  </span>
                  <span className="text-[10px] text-slate-500 font-normal">{chk.required}</span>
                </div>
              </div>

              {/* Seismic condition if enabled */}
              {seismic.enabled && chk.seismicVal && (
                <div className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800">
                  <span className="text-slate-400 text-[10px]">Condición Sísmica:</span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-bold ${
                        chk.seismicPass ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {chk.seismicVal}
                    </span>
                    <span className="text-[10px] text-slate-500 font-normal">{chk.seismicReq}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Forces and Moments Detailed Table */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <h4 className="font-semibold text-slate-300 text-xs flex items-center justify-between">
          <span>Tabla de Fuerzas y Momentos con Respecto al Pie (Punto A)</span>
          <span className="text-[10px] text-slate-400 font-mono font-normal">Base = 1.0 m</span>
        </h4>

        <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-900/80">
          <table className="w-full text-left font-mono text-[11px] divide-y divide-slate-800">
            <thead className="bg-slate-950 text-slate-400 text-[10px] uppercase">
              <tr>
                <th className="px-2.5 py-2">Fuerza</th>
                <th className="px-2.5 py-2">Descripción</th>
                <th className="px-2.5 py-2 text-right">V (tn/m)</th>
                <th className="px-2.5 py-2 text-right">H (tn/m)</th>
                <th className="px-2.5 py-2 text-right">Brazo X (m)</th>
                <th className="px-2.5 py-2 text-right">M_R (tn·m/m)</th>
                <th className="px-2.5 py-2 text-right">M_O (tn·m/m)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {forcesTable.map((f, i) => (
                <tr key={i} className="hover:bg-slate-800/40">
                  <td className="px-2.5 py-1.5 font-bold text-sky-400">{f.item}</td>
                  <td className="px-2.5 py-1.5 text-[10px] text-slate-300">{f.description}</td>
                  <td className="px-2.5 py-1.5 text-right font-medium">
                    {f.verticalForce > 0 ? f.verticalForce.toFixed(2) : '-'}
                  </td>
                  <td className="px-2.5 py-1.5 text-right font-medium text-orange-400">
                    {f.horizontalForce > 0 ? f.horizontalForce.toFixed(2) : '-'}
                  </td>
                  <td className="px-2.5 py-1.5 text-right text-slate-400">
                    {f.verticalForce > 0 ? f.leverArmX.toFixed(2) : f.leverArmY.toFixed(2)}
                  </td>
                  <td className="px-2.5 py-1.5 text-right text-emerald-400 font-bold">
                    {f.momentResisting > 0 ? f.momentResisting.toFixed(2) : '-'}
                  </td>
                  <td className="px-2.5 py-1.5 text-right text-rose-400 font-bold">
                    {f.momentOverturning > 0 ? f.momentOverturning.toFixed(2) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-950/90 font-bold text-slate-100 border-t-2 border-slate-700">
              <tr>
                <td colSpan={2} className="px-2.5 py-2 text-slate-400">TOTALES (Σ):</td>
                <td className="px-2.5 py-2 text-right text-sky-400">{stabilityStatic.sumVerticalForces.toFixed(2)}</td>
                <td className="px-2.5 py-2 text-right text-orange-400">{stabilityStatic.sumHorizontalForces.toFixed(2)}</td>
                <td className="px-2.5 py-2 text-right text-slate-500">-</td>
                <td className="px-2.5 py-2 text-right text-emerald-400">{stabilityStatic.sumResistingMoments.toFixed(2)}</td>
                <td className="px-2.5 py-2 text-right text-rose-400">{stabilityStatic.sumOverturningMoments.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
