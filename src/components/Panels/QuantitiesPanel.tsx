import React, { useState } from 'react';
import { FullWallAnalysis } from '../../types';
import { FileText, DollarSign, Download, Table, Calculator } from 'lucide-react';

interface QuantitiesPanelProps {
  analysis: FullWallAnalysis;
}

export const QuantitiesPanel: React.FC<QuantitiesPanelProps> = ({ analysis }) => {
  const { quantities, materials, geometry } = analysis;
  const [totalLengthM, setTotalLengthM] = useState<number>(30.0); // e.g. 30 meters of wall project

  // Editable Unit Prices in PEN (S/.)
  const [unitPriceConcrete, setUnitPriceConcrete] = useState<number>(380); // S/. per m3
  const [unitPriceFormwork, setUnitPriceFormwork] = useState<number>(65);   // S/. per m2
  const [unitPriceSteel, setUnitPriceSteel] = useState<number>(5.50);       // S/. per kg

  const totalCostConcrete = quantities.concreteVolumeM3PerM * unitPriceConcrete * totalLengthM;
  const totalCostFormwork = quantities.formworkAreaM2PerM * unitPriceFormwork * totalLengthM;
  const totalCostSteel = quantities.steelWeightKgPerM * unitPriceSteel * totalLengthM;
  const grandTotalCost = totalCostConcrete + totalCostFormwork + totalCostSteel;
  const costPerMeter = grandTotalCost / totalLengthM;

  // Export to CSV / Excel
  const handleExportCSV = () => {
    const lines: string[] = [];
    lines.push('METRADO Y COSTO ESTIMADO DE MURO DE CONTENCIÓN - NTP');
    lines.push(`Proyecto: ${analysis.project.name}`);
    lines.push(`Ubicación: ${analysis.project.location}`);
    lines.push(`Longitud de Tramo: ${totalLengthM} m`);
    lines.push('');
    lines.push('Partida,Unidad,Metrado por Metro,Metrado Total,P. Unitario (S/.),Subtotal (S/.)');
    lines.push(`Concreto f'c=${materials.fc} kg/cm²,m³,${quantities.concreteVolumeM3PerM},${(quantities.concreteVolumeM3PerM * totalLengthM).toFixed(2)},${unitPriceConcrete.toFixed(2)},${totalCostConcrete.toFixed(2)}`);
    lines.push(`Encofrado y Desencofrado,m²,${quantities.formworkAreaM2PerM},${(quantities.formworkAreaM2PerM * totalLengthM).toFixed(2)},${unitPriceFormwork.toFixed(2)},${totalCostFormwork.toFixed(2)}`);
    lines.push(`Acero Corrugado fy=4200,kg,${quantities.steelWeightKgPerM},${(quantities.steelWeightKgPerM * totalLengthM).toFixed(2)},${unitPriceSteel.toFixed(2)},${totalCostSteel.toFixed(2)}`);
    lines.push('');
    lines.push(`,,,,COSTO TOTAL ESTIMADO (S/.),${grandTotalCost.toFixed(2)}`);
    lines.push('');
    lines.push('DESPIECE DETALLADO DE ARMADURAS');
    lines.push('Elemento / Posición,Longitud Total (m/m),Peso Estimado (kg/m)');
    quantities.steelBreakdown.forEach(b => {
      lines.push(`"${b.barType}",${b.lengthM},${b.weightKg}`);
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Metrados_Muro_NTP_${analysis.project.code || '2026'}.csv`;
    link.click();
  };

  return (
    <div className="p-4 space-y-5 text-slate-200 text-xs overflow-y-auto max-h-full">
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-emerald-400" />
            Planilla de Metrados y Presupuesto Referencial
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Volúmenes de obra, planilla de despiece de acero y costos en Soles (PEN)
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-600/50 rounded-lg text-emerald-300 transition text-xs font-medium"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Exportar Excel (CSV)</span>
        </button>
      </div>

      {/* Project Total Length Input */}
      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
        <div>
          <label className="font-semibold text-slate-200 text-xs block">
            Longitud Total del Tramo de Muro
          </label>
          <span className="text-[10px] text-slate-400">
            Multiplica los metrados unitarios por la longitud de la obra
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            step="1"
            min="1"
            max="1000"
            value={totalLengthM}
            onChange={e => setTotalLengthM(parseFloat(e.target.value) || 1)}
            className="w-24 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 font-mono text-xs text-right"
          />
          <span className="font-mono text-slate-400">metros</span>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
        <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-sans">Volumen de Concreto</span>
          <div className="text-base font-bold text-sky-400 mt-0.5">
            {quantities.concreteVolumeM3PerM} <span className="text-xs font-normal">m³/m</span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">
            Total obra: {(quantities.concreteVolumeM3PerM * totalLengthM).toFixed(2)} m³
          </span>
        </div>

        <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-sans">Área de Encofrado</span>
          <div className="text-base font-bold text-amber-400 mt-0.5">
            {quantities.formworkAreaM2PerM} <span className="text-xs font-normal">m²/m</span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">
            Total obra: {(quantities.formworkAreaM2PerM * totalLengthM).toFixed(2)} m²
          </span>
        </div>

        <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-sans">Peso Total de Acero</span>
          <div className="text-base font-bold text-emerald-400 mt-0.5">
            {quantities.steelWeightKgPerM} <span className="text-xs font-normal">kg/m</span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">
            Total obra: {(quantities.steelWeightKgPerM * totalLengthM).toFixed(1)} kg
          </span>
        </div>
      </div>

      {/* Budget Table with Unit Prices */}
      <div className="space-y-2">
        <h4 className="font-semibold text-slate-300 text-xs border-b border-slate-800/80 pb-1">
          Presupuesto Estimado en Nuevos Soles (PEN S/.)
        </h4>

        <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-900/80">
          <table className="w-full text-left font-mono text-[11px] divide-y divide-slate-800">
            <thead className="bg-slate-950 text-slate-400 text-[10px] uppercase">
              <tr>
                <th className="px-3 py-2">Partida</th>
                <th className="px-3 py-2">Und</th>
                <th className="px-3 py-2 text-right">Cant. / m</th>
                <th className="px-3 py-2 text-right">Cant. Total</th>
                <th className="px-3 py-2 text-right">P. Unit. (S/.)</th>
                <th className="px-3 py-2 text-right">Subtotal (S/.)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              <tr>
                <td className="px-3 py-2 font-medium text-slate-200">
                  Concreto Armado f'c={materials.fc} kg/cm²
                </td>
                <td className="px-3 py-2 text-slate-400">m³</td>
                <td className="px-3 py-2 text-right">{quantities.concreteVolumeM3PerM}</td>
                <td className="px-3 py-2 text-right text-sky-400 font-bold">
                  {(quantities.concreteVolumeM3PerM * totalLengthM).toFixed(2)}
                </td>
                <td className="px-3 py-2 text-right">
                  <input
                    type="number"
                    value={unitPriceConcrete}
                    onChange={e => setUnitPriceConcrete(parseFloat(e.target.value) || 0)}
                    className="w-16 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-right text-slate-100"
                  />
                </td>
                <td className="px-3 py-2 text-right text-emerald-400 font-bold">
                  S/. {totalCostConcrete.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>

              <tr>
                <td className="px-3 py-2 font-medium text-slate-200">
                  Encofrado y Desencofrado en Muro
                </td>
                <td className="px-3 py-2 text-slate-400">m²</td>
                <td className="px-3 py-2 text-right">{quantities.formworkAreaM2PerM}</td>
                <td className="px-3 py-2 text-right text-amber-400 font-bold">
                  {(quantities.formworkAreaM2PerM * totalLengthM).toFixed(2)}
                </td>
                <td className="px-3 py-2 text-right">
                  <input
                    type="number"
                    value={unitPriceFormwork}
                    onChange={e => setUnitPriceFormwork(parseFloat(e.target.value) || 0)}
                    className="w-16 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-right text-slate-100"
                  />
                </td>
                <td className="px-3 py-2 text-right text-emerald-400 font-bold">
                  S/. {totalCostFormwork.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>

              <tr>
                <td className="px-3 py-2 font-medium text-slate-200">
                  Acero de Refuerzo Corrugado fy=4200
                </td>
                <td className="px-3 py-2 text-slate-400">kg</td>
                <td className="px-3 py-2 text-right">{quantities.steelWeightKgPerM}</td>
                <td className="px-3 py-2 text-right text-emerald-400 font-bold">
                  {(quantities.steelWeightKgPerM * totalLengthM).toFixed(1)}
                </td>
                <td className="px-3 py-2 text-right">
                  <input
                    type="number"
                    step="0.10"
                    value={unitPriceSteel}
                    onChange={e => setUnitPriceSteel(parseFloat(e.target.value) || 0)}
                    className="w-16 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-right text-slate-100"
                  />
                </td>
                <td className="px-3 py-2 text-right text-emerald-400 font-bold">
                  S/. {totalCostSteel.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
            </tbody>
            <tfoot className="bg-slate-950 font-bold text-slate-100 border-t-2 border-slate-700">
              <tr>
                <td colSpan={5} className="px-3 py-2 text-slate-400">
                  COSTO TOTAL ESTIMADO (L = {totalLengthM} m):
                </td>
                <td className="px-3 py-2 text-right text-emerald-400 text-sm">
                  S/. {grandTotalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
              <tr>
                <td colSpan={5} className="px-3 py-1.5 text-slate-500 font-normal text-[10px]">
                  Costo promedio por metro lineal de muro:
                </td>
                <td className="px-3 py-1.5 text-right text-sky-400 text-xs">
                  S/. {costPerMeter.toFixed(2)} / m
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Steel Breakdown List */}
      <div className="space-y-2">
        <h4 className="font-semibold text-slate-300 text-xs border-b border-slate-800/80 pb-1">
          Desglose de Fierro por Posición
        </h4>
        <div className="space-y-1.5 font-mono text-xs">
          {quantities.steelBreakdown.map((b, i) => (
            <div key={i} className="flex items-center justify-between p-2 bg-slate-900 rounded border border-slate-800">
              <span className="text-slate-300">{b.barType}</span>
              <div className="flex items-center gap-3">
                <span className="text-slate-400">{b.lengthM} m/m</span>
                <span className="text-emerald-400 font-bold">{b.weightKg} kg/m</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
