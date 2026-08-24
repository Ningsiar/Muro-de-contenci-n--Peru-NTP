import React from 'react';
import { MaterialsE060Data, StructuralResults } from '../../types';
import { Boxes, CheckCircle2, AlertTriangle, ShieldCheck, FileSpreadsheet } from 'lucide-react';

interface StructuralPanelProps {
  materials: MaterialsE060Data;
  onChangeMaterials: (m: MaterialsE060Data) => void;
  structural: StructuralResults;
}

export const StructuralPanel: React.FC<StructuralPanelProps> = ({
  materials,
  onChangeMaterials,
  structural,
}) => {
  const update = (fields: Partial<MaterialsE060Data>) => {
    onChangeMaterials({ ...materials, ...fields });
  };

  const fcOptions = [
    { val: 175, label: 'f\'c = 175 kg/cm²', desc: 'Concreto simple / Muros bajos' },
    { val: 210, label: 'f\'c = 210 kg/cm²', desc: 'Estándar edificaciones urbanas' },
    { val: 280, label: 'f\'c = 280 kg/cm²', desc: 'Obras viales MTC / Alta durabilidad' },
    { val: 350, label: 'f\'c = 350 kg/cm²', desc: 'Muros de gran altura / Alta resistencia' },
  ];

  return (
    <div className="p-4 space-y-5 text-slate-200 text-xs overflow-y-auto max-h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
            <Boxes className="w-4 h-4 text-sky-400" />
            Diseño Estructural de Concreto Armado (NTP E.060)
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Cálculo de flexión, cortante, cuantías mínimas y despiece de armaduras
          </p>
        </div>
      </div>

      {/* Materials Parameters */}
      <div className="space-y-3">
        <h4 className="font-semibold text-slate-300 text-xs border-b border-slate-800/80 pb-1">
          1. Especificaciones de Materiales
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {fcOptions.map(opt => (
            <button
              key={opt.val}
              onClick={() => update({ fc: opt.val })}
              className={`p-2.5 rounded-lg border text-left transition ${
                materials.fc === opt.val
                  ? 'border-sky-500 bg-sky-950/40 text-slate-100'
                  : 'border-slate-800 bg-slate-900 hover:bg-slate-850 text-slate-400'
              }`}
            >
              <div className="font-semibold text-slate-200">{opt.label}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{opt.desc}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {/* Steel fy */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <label className="text-[11px] font-medium text-slate-300">Fluencia del Acero (fy)</label>
            <div className="font-mono text-slate-100 font-bold">4,200 kg/cm²</div>
            <span className="text-[10px] text-slate-500">Grado 60 (NTP 341.031)</span>
          </div>

          {/* Stem Cover */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-medium text-slate-300">Recubrimiento Pantalla</label>
              <span className="text-[10px] text-sky-400 font-mono">cm</span>
            </div>
            <input
              type="number"
              step="0.5"
              min="2.5"
              max="10.0"
              value={materials.cover_stem}
              onChange={e => update({ cover_stem: parseFloat(e.target.value) || 5.0 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-mono text-xs"
            />
            <span className="text-[10px] text-slate-500">Mínimo NTP: 5.0 cm en contacto</span>
          </div>

          {/* Footing Cover */}
          <div className="space-y-1 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-medium text-slate-300">Recubrimiento Zapata</label>
              <span className="text-[10px] text-sky-400 font-mono">cm</span>
            </div>
            <input
              type="number"
              step="0.5"
              min="5.0"
              max="12.0"
              value={materials.cover_footing}
              onChange={e => update({ cover_footing: parseFloat(e.target.value) || 7.5 })}
              className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 font-mono text-xs"
            />
            <span className="text-[10px] text-slate-500">Mínimo NTP: 7.5 cm sin solado</span>
          </div>
        </div>
      </div>

      {/* Structural Elements Reinforcement Table */}
      <div className="space-y-3">
        <h4 className="font-semibold text-slate-300 text-xs border-b border-slate-800/80 pb-1 flex items-center justify-between">
          <span>2. Cuadro de Armaduras de Refuerzo (NTP E.060)</span>
          <span className="text-[10px] text-slate-400 font-normal">Base de cálculo: b = 100 cm</span>
        </h4>

        <div className="space-y-2.5">
          {/* Stem Base */}
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2 font-mono">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 font-sans">
              <span className="font-semibold text-slate-200 text-xs">
                {structural.stemDesign.description}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800 font-mono">
                {structural.stemDesign.barSelected} @ {structural.stemDesign.spacingCm} cm
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] block">Mu Último:</span>
                <span className="text-slate-200 font-bold">{structural.stemBaseMoment_Mu.toFixed(2)} tn·m/m</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">As Requerido:</span>
                <span className="text-sky-400 font-bold">{structural.stemDesign.As_design.toFixed(2)} cm²/m</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">As Provisto:</span>
                <span className="text-emerald-400 font-bold">{structural.stemDesign.As_provided.toFixed(2)} cm²/m</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">Cortante ϕVc vs Vu:</span>
                <span className={`font-bold ${structural.stemDesign.shearPass ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {structural.stemDesign.phiVc.toFixed(1)} ≥ {structural.stemBaseShear_Vu.toFixed(1)} tn/m
                </span>
              </div>
            </div>
          </div>

          {/* Cutoff / Bastones */}
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2 font-mono">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 font-sans">
              <span className="font-semibold text-slate-200 text-xs">
                {structural.stemMidDesign.description}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800 font-mono">
                {structural.stemMidDesign.barSelected} @ {structural.stemMidDesign.spacingCm} cm
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] block">Altura de Corte Teórica:</span>
                <span className="text-slate-200 font-bold">{structural.cutoffHeightM.toFixed(2)} m (H/2)</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">Long. Desarrollo (Ld):</span>
                <span className="text-amber-400 font-bold">{structural.developmentLengthCm} cm</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">As Provisto Mitad:</span>
                <span className="text-emerald-400 font-bold">{structural.stemMidDesign.As_provided.toFixed(2)} cm²/m</span>
              </div>
            </div>
          </div>

          {/* Footing Toe */}
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2 font-mono">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 font-sans">
              <span className="font-semibold text-slate-200 text-xs">
                {structural.toeDesign.description}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800 font-mono">
                {structural.toeDesign.barSelected} @ {structural.toeDesign.spacingCm} cm
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] block">Mu Puntera:</span>
                <span className="text-slate-200 font-bold">{structural.toeMoment_Mu.toFixed(2)} tn·m/m</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">As Requerido:</span>
                <span className="text-sky-400 font-bold">{structural.toeDesign.As_design.toFixed(2)} cm²/m</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">As Provisto:</span>
                <span className="text-emerald-400 font-bold">{structural.toeDesign.As_provided.toFixed(2)} cm²/m</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">Cortante ϕVc vs Vu:</span>
                <span className={`font-bold ${structural.toeDesign.shearPass ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {structural.toeDesign.phiVc.toFixed(1)} ≥ {structural.toeShear_Vu.toFixed(1)} tn/m
                </span>
              </div>
            </div>
          </div>

          {/* Footing Heel */}
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2 font-mono">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 font-sans">
              <span className="font-semibold text-slate-200 text-xs">
                {structural.heelDesign.description}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono">
                {structural.heelDesign.barSelected} @ {structural.heelDesign.spacingCm} cm
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] block">Mu Talón:</span>
                <span className="text-slate-200 font-bold">{structural.heelMoment_Mu.toFixed(2)} tn·m/m</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">As Requerido:</span>
                <span className="text-sky-400 font-bold">{structural.heelDesign.As_design.toFixed(2)} cm²/m</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">As Provisto:</span>
                <span className="text-emerald-400 font-bold">{structural.heelDesign.As_provided.toFixed(2)} cm²/m</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">Cortante ϕVc vs Vu:</span>
                <span className={`font-bold ${structural.heelDesign.shearPass ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {structural.heelDesign.phiVc.toFixed(1)} ≥ {structural.heelShear_Vu.toFixed(1)} tn/m
                </span>
              </div>
            </div>
          </div>

          {/* Temperature & Distribution Steel */}
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
            <div className="font-semibold text-slate-200 text-xs border-b border-slate-800 pb-1 font-sans">
              Acero por Temperatura y Distribución Longitudinal (NTP E.060)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-xs">
              <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                <span className="text-slate-400 text-[10px] block">Temp. Horiz. Trasdós (2/3 Ast):</span>
                <span className="text-purple-400 font-bold">
                  {structural.stemTempHorizFaceEarth.barSelected} @ {structural.stemTempHorizFaceEarth.spacingCm} cm
                </span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                <span className="text-slate-400 text-[10px] block">Temp. Horiz. Intradós (1/3 Ast):</span>
                <span className="text-purple-400 font-bold">
                  {structural.stemTempHorizFaceExposed.barSelected} @ {structural.stemTempHorizFaceExposed.spacingCm} cm
                </span>
              </div>
              <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
                <span className="text-slate-400 text-[10px] block">Longitudinal en Zapata:</span>
                <span className="text-purple-400 font-bold">
                  {structural.footingDistributionSteel.barSelected} @ {structural.footingDistributionSteel.spacingCm} cm
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
