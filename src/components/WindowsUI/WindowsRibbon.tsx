import React, { useState } from 'react';
import {
  FolderOpen,
  Save,
  FileText,
  Download,
  Cpu,
  Sparkles,
  Layers,
  Activity,
  Calculator,
  Compass,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  BookOpen,
  Boxes,
  HelpCircle,
  Award,
} from 'lucide-react';
import { ProjectPreset, PRESET_PROJECTS } from '../../services/templates/ntpTemplates';
import { FullWallAnalysis } from '../../types';
import { CompanyLogo } from '../CompanyLogo/CompanyLogo';

export type RibbonTab =
  | 'home'
  | 'geometry'
  | 'soil'
  | 'seismic'
  | 'loads'
  | 'structural'
  | 'stability'
  | 'quantities'
  | 'qgis'
  | 'ai';

interface WindowsRibbonProps {
  activeTab: RibbonTab;
  onTabChange: (tab: RibbonTab) => void;
  analysis: FullWallAnalysis;
  onSelectPreset: (preset: ProjectPreset) => void;
  onSaveProject: () => void;
  onOpenProject: () => void;
  onOpenCalculationReport: () => void;
  onExportDXF: () => void;
  onRunOptimization: () => void;
  onOpenQGIS: () => void;
  onOpenAI: () => void;
  onOpenAboutDeveloper?: () => void;
  view3D: boolean;
  onToggle3D: (v: boolean) => void;
}

export const WindowsRibbon: React.FC<WindowsRibbonProps> = ({
  activeTab,
  onTabChange,
  analysis,
  onSelectPreset,
  onSaveProject,
  onOpenProject,
  onOpenCalculationReport,
  onExportDXF,
  onRunOptimization,
  onOpenQGIS,
  onOpenAI,
  onOpenAboutDeveloper,
  view3D,
  onToggle3D,
}) => {
  const [presetDropdownOpen, setPresetDropdownOpen] = useState<boolean>(false);

  const tabs: { id: RibbonTab; label: string; icon: any }[] = [
    { id: 'home', label: 'Inicio / Proyecto', icon: FolderOpen },
    { id: 'geometry', label: 'Geometría', icon: Compass },
    { id: 'soil', label: 'Geotecnia E.050', icon: Layers },
    { id: 'seismic', label: 'Sismo E.030', icon: Activity },
    { id: 'loads', label: 'Sobrecargas E.020', icon: Sliders },
    { id: 'structural', label: 'Estructura E.060', icon: Boxes },
    { id: 'stability', label: 'Verificaciones NTP', icon: Calculator },
    { id: 'quantities', label: 'Metrados & Costos', icon: FileText },
    { id: 'qgis', label: 'Plugin QGIS (Python)', icon: Compass },
    { id: 'ai', label: 'Asistente Geotécnico AI', icon: Sparkles },
  ];

  const staticPass = analysis.stabilityStatic.overallStabilityPass;
  const seismicPass = !analysis.seismic.enabled || (analysis.stabilitySeismic?.overallStabilityPass ?? true);
  const structuralPass = analysis.structural.stemDesign.shearPass && analysis.structural.toeDesign.shearPass && analysis.structural.heelDesign.shearPass;
  const allPass = staticPass && seismicPass && structuralPass;

  return (
    <div className="bg-slate-900 border-b border-slate-800 flex flex-col text-slate-200 select-none shadow-sm">
      {/* Ribbon Tab Bar */}
      <div className="flex items-center justify-between px-2 bg-slate-950/60 border-b border-slate-800/80 overflow-x-auto scrollbar-none">
        <div className="flex items-center">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium border-b-2 transition whitespace-nowrap ${
                  isActive
                    ? 'border-sky-500 text-sky-400 bg-slate-900/90'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-sky-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Developer / Company Quick Crest */}
        <div className="hidden md:flex items-center gap-2 pl-3 shrink-0">
          <CompanyLogo
            variant="compact"
            onClick={onOpenAboutDeveloper}
            className="border-slate-800 bg-slate-950/80 hover:border-sky-500/80"
          />
        </div>
      </div>

      {/* Ribbon Body / Tool Panels */}
      <div className="h-20 px-3 py-2 flex items-center justify-between gap-4 overflow-x-auto scrollbar-thin">
        {/* Left: Context-specific Actions */}
        <div className="flex items-center gap-2">
          {/* Quick Preset Selector */}
          <div className="relative">
            <button
              onClick={() => setPresetDropdownOpen(o => !o)}
              className="flex flex-col items-center justify-center h-16 px-3 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg text-xs transition group"
            >
              <BookOpen className="w-5 h-5 text-sky-400 group-hover:scale-105 transition" />
              <span className="mt-1 font-medium text-slate-200">Plantillas Perú</span>
            </button>

            {presetDropdownOpen && (
              <div className="absolute top-full left-0 mt-1 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 p-2 text-xs divide-y divide-slate-800">
                <div className="px-2 py-1.5 font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
                  Proyectos Preconfigurados (NTP / RNE)
                </div>
                <div className="py-1 space-y-1 max-h-72 overflow-y-auto">
                  {PRESET_PROJECTS.map(preset => (
                    <button
                      key={preset.id}
                      onClick={() => {
                        onSelectPreset(preset);
                        setPresetDropdownOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-2 hover:bg-slate-800 rounded-lg transition group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-100 group-hover:text-sky-400">
                          {preset.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800">
                          {preset.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                        {preset.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="w-px h-12 bg-slate-800 mx-1" />

          {/* Primary Operations */}
          <button
            onClick={onOpenCalculationReport}
            className="flex flex-col items-center justify-center h-16 px-3 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg text-xs transition group"
            title="Generar Memoria de Cálculo Detallada según Normas Técnicas Peruanas"
          >
            <FileText className="w-5 h-5 text-indigo-400 group-hover:scale-105 transition" />
            <span className="mt-1 font-medium text-slate-200">Memoria NTP</span>
          </button>

          <button
            onClick={onExportDXF}
            className="flex flex-col items-center justify-center h-16 px-3 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg text-xs transition group"
            title="Exportar archivo de dibujo AutoCAD (.DXF) con capas de armadura y cotas"
          >
            <Download className="w-5 h-5 text-emerald-400 group-hover:scale-105 transition" />
            <span className="mt-1 font-medium text-slate-200">Exportar DXF</span>
          </button>

          <button
            onClick={onRunOptimization}
            className="flex flex-col items-center justify-center h-16 px-3 bg-amber-950/40 hover:bg-amber-900/50 border border-amber-700/60 rounded-lg text-xs transition group"
            title="Calcular dimensiones óptimas con menor volumen de concreto"
          >
            <Cpu className="w-5 h-5 text-amber-400 group-hover:scale-105 transition" />
            <span className="mt-1 font-medium text-amber-200">Optimizar Geometría</span>
          </button>

          <button
            onClick={onOpenQGIS}
            className="flex flex-col items-center justify-center h-16 px-3 bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-700/60 rounded-lg text-xs transition group"
            title="Abrir panel de Plugin QGIS en Python, alineamiento vial y exportación SIG"
          >
            <Compass className="w-5 h-5 text-emerald-400 group-hover:scale-105 transition" />
            <span className="mt-1 font-semibold text-emerald-200">Plugin QGIS</span>
          </button>

          <button
            onClick={onOpenAI}
            className="flex flex-col items-center justify-center h-16 px-3 bg-sky-950/50 hover:bg-sky-900/60 border border-sky-600/50 rounded-lg text-xs transition group"
            title="Consultor Geotécnico AI para revisión de normativa E.030 y E.050"
          >
            <Sparkles className="w-5 h-5 text-sky-300 group-hover:scale-105 transition animate-pulse" />
            <span className="mt-1 font-semibold text-sky-200">Asistente AI</span>
          </button>

          <div className="w-px h-12 bg-slate-800 mx-1" />

          {/* 2D / 3D Toggle */}
          <button
            onClick={() => onToggle3D(!view3D)}
            className={`flex flex-col items-center justify-center h-16 px-3 border rounded-lg text-xs transition ${
              view3D
                ? 'bg-sky-900/60 border-sky-500 text-white shadow-inner'
                : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700/80 text-slate-200'
            }`}
          >
            <Boxes className="w-5 h-5 text-cyan-400" />
            <span className="mt-1 font-medium">{view3D ? 'Vista 3D Activa' : 'Cambiar a 3D'}</span>
          </button>
        </div>

        {/* Right: Live Safety Factors & Stability Dashboard Pill */}
        <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 px-3.5 py-1.5 rounded-xl">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              {allPass ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 animate-bounce" />
              )}
              <span className={`text-xs font-bold ${allPass ? 'text-emerald-400' : 'text-rose-400'}`}>
                {allPass ? 'ESTABILIDAD CONFORME (NTP)' : 'REVISAR DISEÑO'}
              </span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
              H={analysis.geometry.H}m | B={analysis.geometry.B}m | f'c={analysis.materials.fc}kg/cm²
            </div>
          </div>

          <div className="h-8 w-px bg-slate-800" />

          {/* Key Factor Badges */}
          <div className="flex items-center gap-2 font-mono text-xs">
            <div className="flex flex-col items-center px-2 py-0.5 bg-slate-900 rounded border border-slate-800">
              <span className="text-[9px] text-slate-400">FS Volteo</span>
              <span
                className={`font-bold ${
                  analysis.stabilityStatic.overturningPass ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {analysis.stabilityStatic.FS_overturning.toFixed(2)}{' '}
                <span className="text-[9px] text-slate-500 font-normal">≥ 1.75</span>
              </span>
            </div>

            <div className="flex flex-col items-center px-2 py-0.5 bg-slate-900 rounded border border-slate-800">
              <span className="text-[9px] text-slate-400">FS Desliz.</span>
              <span
                className={`font-bold ${
                  analysis.stabilityStatic.slidingPass ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {analysis.stabilityStatic.FS_sliding.toFixed(2)}{' '}
                <span className="text-[9px] text-slate-500 font-normal">≥ 1.50</span>
              </span>
            </div>

            <div className="flex flex-col items-center px-2 py-0.5 bg-slate-900 rounded border border-slate-800">
              <span className="text-[9px] text-slate-400">Excentricidad</span>
              <span
                className={`font-bold ${
                  analysis.stabilityStatic.inMiddleThird ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {analysis.stabilityStatic.eccentricity.toFixed(2)}m{' '}
                <span className="text-[9px] text-slate-500 font-normal">≤ B/6</span>
              </span>
            </div>

            <div className="flex flex-col items-center px-2 py-0.5 bg-slate-900 rounded border border-slate-800">
              <span className="text-[9px] text-slate-400">q_max</span>
              <span
                className={`font-bold ${
                  analysis.stabilityStatic.bearingPass ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {(analysis.stabilityStatic.q_max / 10).toFixed(2)}{' '}
                <span className="text-[9px] text-slate-500 font-normal">≤ {analysis.soil.q_adm} kg/cm²</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
