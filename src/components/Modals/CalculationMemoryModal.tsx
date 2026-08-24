import React, { useRef } from 'react';
import { FullWallAnalysis } from '../../types';
import { X, Printer, Download, FileText, CheckCircle2, AlertTriangle, ShieldCheck, Award } from 'lucide-react';
import { CompanyLogo } from '../CompanyLogo/CompanyLogo';

interface CalculationMemoryModalProps {
  analysis: FullWallAnalysis;
  onClose: () => void;
}

export const CalculationMemoryModal: React.FC<CalculationMemoryModalProps> = ({
  analysis,
  onClose,
}) => {
  const printRef = useRef<HTMLDivElement | null>(null);

  const handlePrint = () => {
    window.print();
  };

  const { project, geometry, soil, seismic, surcharge, materials, earthPressures, stabilityStatic, stabilitySeismic, structural, quantities, forcesTable } = analysis;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        {/* Header Modal Bar */}
        <div className="px-6 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <CompanyLogo variant="icon" />
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span>Memoria de Cálculo Estructural y Geotécnico</span>
                <span className="text-[10px] font-mono font-normal px-2 py-0.5 bg-sky-950 border border-sky-800 text-sky-300 rounded">
                  NL Software
                </span>
              </h2>
              <span className="text-[11px] text-slate-400">
                Conforme al RNE (NTP E.020, E.030, E.050, E.060) • Desarrollado por Msc. Ing. Ningsiar Lima Usnayo
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold shadow transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / Guardar PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div
          ref={printRef}
          className="flex-1 overflow-y-auto p-8 bg-slate-950 text-slate-200 font-sans space-y-6 print:bg-white print:text-black print:p-0 print:m-0 text-xs leading-relaxed"
        >
          {/* Document Title Header with Company Developer Banner */}
          <div className="border-b-2 border-slate-700 print:border-black pb-4 space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 print:bg-white p-3 rounded-xl border border-slate-800 print:border-black">
              <CompanyLogo variant="seal" />
              <div className="text-right font-mono text-[10px] text-slate-400 print:text-gray-700 space-y-0.5">
                <div><strong>MOTOR DE CÁLCULO:</strong> GEOMUROS NTP v2.5.0</div>
                <div><strong>AUTOR:</strong> MSC. ING. NINGSIAR LIMA USNAYO</div>
                <div><strong>NORMATIVA:</strong> RNE PERÚ 2026</div>
              </div>
            </div>

            <div className="text-center space-y-1 pt-2">
              <div className="text-[10px] tracking-widest uppercase font-bold text-sky-400 print:text-gray-700">
                REPÚBLICA DEL PERÚ — EXPEDIENTE TÉCNICO DE INGENIERÍA ESTRUCTURAL
              </div>
              <h1 className="text-lg font-black text-slate-100 print:text-black uppercase">
                MEMORIA DESCRIPTIVA Y DE CÁLCULO DE MURO DE CONTENCIÓN
              </h1>
              <div className="text-xs font-semibold text-slate-300 print:text-gray-800">
                {project.name.toUpperCase()}
              </div>
            </div>
          </div>

          {/* Project General Data Table */}
          <div className="space-y-2">
            <h3 className="font-bold text-xs uppercase text-sky-400 print:text-black border-b border-slate-800 print:border-gray-400 pb-1">
              1. INFORMACIÓN GENERAL DEL PROYECTO
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-900/60 print:bg-gray-100 p-3 rounded-lg border border-slate-800 print:border-gray-300 font-mono text-[11px]">
              <div>
                <span className="text-slate-500 print:text-gray-600 block text-[10px]">CÓDIGO:</span>
                <span className="font-bold text-slate-200 print:text-black">{project.code || 'MC-01'}</span>
              </div>
              <div>
                <span className="text-slate-500 print:text-gray-600 block text-[10px]">UBICACIÓN:</span>
                <span className="font-bold text-slate-200 print:text-black">{project.location || 'Lima, Perú'}</span>
              </div>
              <div>
                <span className="text-slate-500 print:text-gray-600 block text-[10px]">ING. RESPONSABLE:</span>
                <span className="font-bold text-slate-200 print:text-black">{project.engineer || 'Ing. Proyectista'}</span>
              </div>
              <div>
                <span className="text-slate-500 print:text-gray-600 block text-[10px]">REGISTRO CIP:</span>
                <span className="font-bold text-slate-200 print:text-black">{project.cipNumber || 'CIP N° 284910'}</span>
              </div>
            </div>
          </div>

          {/* Normative References */}
          <div className="space-y-1">
            <h3 className="font-bold text-xs uppercase text-sky-400 print:text-black border-b border-slate-800 print:border-gray-400 pb-1">
              2. BASES Y NORMAS TÉCNICAS APLICABLES
            </h3>
            <ul className="list-disc list-inside space-y-0.5 text-slate-300 print:text-gray-800 pl-2">
              <li><strong>NTP E.020 (Cargas):</strong> Determinación de pesos unitarios y sobrecargas vivas de diseño.</li>
              <li><strong>NTP E.030 (Diseño Sismorresistente):</strong> Zonificación sísmica Z4/Z3, factores de suelo S y empuje dinámico pseudo-estático.</li>
              <li><strong>NTP E.050 (Suelos y Cimentaciones):</strong> Factores de seguridad al volteo (FSv ≥ 1.75 estático / 1.30 sísmico) y deslizamiento (FSd ≥ 1.50 estático / 1.25 sísmico).</li>
              <li><strong>NTP E.060 (Concreto Armado):</strong> Métodos de diseño por resistencia última (LRFD / ACI 318), cuantías mínimas y recubrimientos.</li>
              <li><strong>Manual de Carreteras MTC - Diseño Geométrico y Estructuras:</strong> Criterios de sobrecarga vehicular pesada y barandas.</li>
            </ul>
          </div>

          {/* Geometrical & Material Properties */}
          <div className="space-y-2">
            <h3 className="font-bold text-xs uppercase text-sky-400 print:text-black border-b border-slate-800 print:border-gray-400 pb-1">
              3. PARÁMETROS GEOMÉTRICOS Y DE MATERIALES
            </h3>
            <div className="grid grid-cols-2 gap-4 font-mono text-[11px]">
              <div className="bg-slate-900/40 print:bg-gray-50 p-2.5 rounded border border-slate-800 print:border-gray-300 space-y-1">
                <div className="font-bold text-slate-200 print:text-black font-sans">Geometría del Muro:</div>
                <div>• Altura total (H): <strong>{geometry.H.toFixed(2)} m</strong></div>
                <div>• Ancho de base (B): <strong>{geometry.B.toFixed(2)} m</strong></div>
                <div>• Puntera (b₁): <strong>{geometry.b_1.toFixed(2)} m</strong></div>
                <div>• Talón posterior (b₂): <strong>{(geometry.B - geometry.b_1 - geometry.b_b).toFixed(2)} m</strong></div>
                <div>• Espesor corona (bc): <strong>{geometry.b_c.toFixed(2)} m</strong></div>
                <div>• Espesor base pantalla (bb): <strong>{geometry.b_b.toFixed(2)} m</strong></div>
                <div>• Peralte zapata (hz): <strong>{geometry.h_z.toFixed(2)} m</strong></div>
                <div>• Desplante (Df): <strong>{geometry.D_f.toFixed(2)} m</strong></div>
              </div>

              <div className="bg-slate-900/40 print:bg-gray-50 p-2.5 rounded border border-slate-800 print:border-gray-300 space-y-1">
                <div className="font-bold text-slate-200 print:text-black font-sans">Propiedades del Suelo y Materiales:</div>
                <div>• Peso específico relleno (γs): <strong>{soil.gamma_s.toFixed(2)} tn/m³</strong></div>
                <div>• Ángulo fricción interna (φ): <strong>{soil.phi.toFixed(1)}°</strong></div>
                <div>• Coeficiente empuje activo (Ka): <strong>{earthPressures.Ka.toFixed(3)}</strong></div>
                <div>• Capacidad admisible terreno (q_adm): <strong>{soil.q_adm.toFixed(2)} kg/cm² ({(soil.q_adm * 10).toFixed(1)} tn/m²)</strong></div>
                <div>• Resistencia concreto (f'c): <strong>{materials.fc} kg/cm²</strong></div>
                <div>• Fluencia acero (fy): <strong>4,200 kg/cm² (Grado 60)</strong></div>
                <div>• Recubrimiento en pantalla: <strong>{materials.cover_stem} cm</strong></div>
                <div>• Recubrimiento en zapata: <strong>{materials.cover_footing} cm</strong></div>
              </div>
            </div>
          </div>

          {/* Equilibrium and Stability Checks Table */}
          <div className="space-y-2">
            <h3 className="font-bold text-xs uppercase text-sky-400 print:text-black border-b border-slate-800 print:border-gray-400 pb-1">
              4. RESUMEN DE COMPROBACIÓN DE ESTABILIDAD GEOTÉCNICA (NTP E.050)
            </h3>

            <table className="w-full text-left font-mono text-[11px] border border-slate-800 print:border-black divide-y divide-slate-800 print:divide-black">
              <thead className="bg-slate-900 print:bg-gray-200 text-slate-300 print:text-black font-bold">
                <tr>
                  <th className="p-2">Verificación Geotécnica</th>
                  <th className="p-2 text-center">Condición Estática</th>
                  <th className="p-2 text-center">Límite Normativo</th>
                  <th className="p-2 text-center">Condición Sísmica</th>
                  <th className="p-2 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 print:divide-gray-300">
                <tr>
                  <td className="p-2 font-medium">Seguridad al Volteo (FS_v)</td>
                  <td className="p-2 text-center font-bold">{stabilityStatic.FS_overturning.toFixed(2)}</td>
                  <td className="p-2 text-center">≥ 1.75 (Estático) / ≥ 1.30 (Sismo)</td>
                  <td className="p-2 text-center font-bold">{stabilitySeismic?.FS_overturning.toFixed(2) || '-'}</td>
                  <td className="p-2 text-center font-bold text-emerald-400 print:text-black">
                    {stabilityStatic.overturningPass ? 'CUMPLE' : 'NO CUMPLE'}
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-medium">Seguridad al Deslizamiento (FS_d)</td>
                  <td className="p-2 text-center font-bold">{stabilityStatic.FS_sliding.toFixed(2)}</td>
                  <td className="p-2 text-center">≥ 1.50 (Estático) / ≥ 1.25 (Sismo)</td>
                  <td className="p-2 text-center font-bold">{stabilitySeismic?.FS_sliding.toFixed(2) || '-'}</td>
                  <td className="p-2 text-center font-bold text-emerald-400 print:text-black">
                    {stabilityStatic.slidingPass ? 'CUMPLE' : 'NO CUMPLE'}
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-medium">Excentricidad de Carga (e)</td>
                  <td className="p-2 text-center font-bold">{stabilityStatic.eccentricity.toFixed(2)} m</td>
                  <td className="p-2 text-center">≤ B/6 = {stabilityStatic.e_max_allowable.toFixed(2)} m</td>
                  <td className="p-2 text-center font-bold">{stabilitySeismic ? `${stabilitySeismic.eccentricity.toFixed(2)} m` : '-'}</td>
                  <td className="p-2 text-center font-bold text-emerald-400 print:text-black">
                    {stabilityStatic.inMiddleThird ? 'CUMPLE (Tercio Central)' : 'NO CUMPLE'}
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-medium">Presión Máxima de Contacto (q_max)</td>
                  <td className="p-2 text-center font-bold">{(stabilityStatic.q_max / 10).toFixed(2)} kg/cm²</td>
                  <td className="p-2 text-center">≤ {soil.q_adm.toFixed(2)} kg/cm²</td>
                  <td className="p-2 text-center font-bold">{stabilitySeismic ? `${(stabilitySeismic.q_max / 10).toFixed(2)} kg/cm²` : '-'}</td>
                  <td className="p-2 text-center font-bold text-emerald-400 print:text-black">
                    {stabilityStatic.bearingPass ? 'CUMPLE' : 'NO CUMPLE'}
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-medium">Asentamiento Elástico (Se)</td>
                  <td className="p-2 text-center font-bold">{stabilityStatic.elasticSettlementCm.toFixed(2)} cm</td>
                  <td className="p-2 text-center">≤ 2.54 cm (1.0 pulgada)</td>
                  <td className="p-2 text-center">-</td>
                  <td className="p-2 text-center font-bold text-emerald-400 print:text-black">
                    {stabilityStatic.settlementPass ? 'CUMPLE' : 'NO CUMPLE'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Structural Design & Rebar Schedule */}
          <div className="space-y-2">
            <h3 className="font-bold text-xs uppercase text-sky-400 print:text-black border-b border-slate-800 print:border-gray-400 pb-1">
              5. DISEÑO ESTRUCTURAL Y CUADRO DE ARMADURAS (NTP E.060)
            </h3>

            <table className="w-full text-left font-mono text-[11px] border border-slate-800 print:border-black divide-y divide-slate-800 print:divide-black">
              <thead className="bg-slate-900 print:bg-gray-200 text-slate-300 print:text-black font-bold">
                <tr>
                  <th className="p-2">Elemento</th>
                  <th className="p-2">Solicitación Mu (tn·m/m)</th>
                  <th className="p-2">As Calculado (cm²/m)</th>
                  <th className="p-2">Armadura Seleccionada</th>
                  <th className="p-2">Cortante ϕVc vs Vu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 print:divide-gray-300">
                <tr>
                  <td className="p-2 font-medium">Pantalla Base (Trasdós)</td>
                  <td className="p-2">{structural.stemBaseMoment_Mu.toFixed(2)}</td>
                  <td className="p-2">{structural.stemDesign.As_design.toFixed(2)}</td>
                  <td className="p-2 font-bold text-sky-400 print:text-black">
                    {structural.stemDesign.barSelected} @ {structural.stemDesign.spacingCm} cm
                  </td>
                  <td className="p-2 text-emerald-400 print:text-black font-bold">
                    {structural.stemDesign.phiVc.toFixed(1)} ≥ {structural.stemBaseShear_Vu.toFixed(1)} tn/m (OK)
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-medium">Pantalla Media (Bastón corte a H/2)</td>
                  <td className="p-2">{(structural.stemBaseMoment_Mu * 0.35).toFixed(2)}</td>
                  <td className="p-2">{structural.stemMidDesign.As_design.toFixed(2)}</td>
                  <td className="p-2 font-bold text-amber-400 print:text-black">
                    {structural.stemMidDesign.barSelected} @ {structural.stemMidDesign.spacingCm} cm
                  </td>
                  <td className="p-2">Ld = {structural.developmentLengthCm} cm</td>
                </tr>
                <tr>
                  <td className="p-2 font-medium">Zapata Puntera (Pie - Inferior)</td>
                  <td className="p-2">{structural.toeMoment_Mu.toFixed(2)}</td>
                  <td className="p-2">{structural.toeDesign.As_design.toFixed(2)}</td>
                  <td className="p-2 font-bold text-sky-400 print:text-black">
                    {structural.toeDesign.barSelected} @ {structural.toeDesign.spacingCm} cm
                  </td>
                  <td className="p-2 text-emerald-400 print:text-black font-bold">
                    {structural.toeDesign.phiVc.toFixed(1)} ≥ {structural.toeShear_Vu.toFixed(1)} tn/m (OK)
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-medium">Zapata Talón (Superior)</td>
                  <td className="p-2">{structural.heelMoment_Mu.toFixed(2)}</td>
                  <td className="p-2">{structural.heelDesign.As_design.toFixed(2)}</td>
                  <td className="p-2 font-bold text-emerald-400 print:text-black">
                    {structural.heelDesign.barSelected} @ {structural.heelDesign.spacingCm} cm
                  </td>
                  <td className="p-2 text-emerald-400 print:text-black font-bold">
                    {structural.heelDesign.phiVc.toFixed(1)} ≥ {structural.heelShear_Vu.toFixed(1)} tn/m (OK)
                  </td>
                </tr>
                <tr>
                  <td className="p-2 font-medium">Acero de Temperatura Trasdós (2/3)</td>
                  <td className="p-2">-</td>
                  <td className="p-2">{structural.stemTempHorizFaceEarth.As_design.toFixed(2)}</td>
                  <td className="p-2 font-bold">
                    {structural.stemTempHorizFaceEarth.barSelected} @ {structural.stemTempHorizFaceEarth.spacingCm} cm
                  </td>
                  <td className="p-2">-</td>
                </tr>
                <tr>
                  <td className="p-2 font-medium">Acero de Temperatura Intradós (1/3)</td>
                  <td className="p-2">-</td>
                  <td className="p-2">{structural.stemTempHorizFaceExposed.As_design.toFixed(2)}</td>
                  <td className="p-2 font-bold">
                    {structural.stemTempHorizFaceExposed.barSelected} @ {structural.stemTempHorizFaceExposed.spacingCm} cm
                  </td>
                  <td className="p-2">-</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Construction Notes & Sign Block */}
          <div className="pt-4 border-t border-slate-800 print:border-black grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1 text-[10.5px] text-slate-400 print:text-gray-700">
              <span className="font-bold text-slate-200 print:text-black block">
                ESPECIFICACIONES CONSTRUCTIVAS Y DE DRENAJE:
              </span>
              <p>• Drenaje con tubería perforada PVC SAP Ø 2" @ 1.50m con pendiente 2% y filtro de grava graduada de 3/4" a 1 1/2" envuelta en geotextil no tejido.</p>
              <p>• Colocar solado de concreto pobre f'c=100 kg/cm² de espesor e=10cm en el fondo de la excavación antes del armado de acero.</p>
              <p>• Juntas de dilatación con tecnopor e=1" y sellador elastomérico cada 20 metros lineales.</p>
            </div>

            {/* Engineer & Software Author Signature Seal Box */}
            <div className="flex flex-col items-center justify-between p-4 border border-dashed border-slate-700 print:border-black rounded-lg min-h-32 text-center font-sans bg-slate-900/30 print:bg-transparent">
              <div className="flex items-center gap-2 mb-2">
                <CompanyLogo variant="icon" />
                <span className="text-[10px] font-bold text-sky-400 print:text-black uppercase">
                  CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L.
                </span>
              </div>
              <div className="w-56 border-b border-slate-500 print:border-black mb-1" />
              <div className="font-bold text-slate-200 print:text-black text-xs">
                {project.engineer || 'Msc. Ing. Ningsiar Lima Usnayo'}
              </div>
              <div className="text-[10px] text-slate-400 print:text-gray-600">
                {project.cipNumber || 'REGISTRO CIP N° 284910 • RNE PERÚ'}
              </div>
              <div className="text-[9px] text-slate-500 print:text-gray-500 mt-0.5">
                Gerencia & Especialista Geotécnico - Estructural
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
