import React from 'react';
import { Minus, Square, X, ShieldAlert, Cpu, Sparkles, FolderOpen, Save, FileText, Download } from 'lucide-react';
import { ProjectInfo } from '../../types';

interface WindowsTitleBarProps {
  project: ProjectInfo;
  onSaveProject: () => void;
  onOpenProject: () => void;
  onOpenCalculationReport: () => void;
  onExportDXF: () => void;
  onRunOptimization: () => void;
  onOpenAI: () => void;
  isModified?: boolean;
}

export const WindowsTitleBar: React.FC<WindowsTitleBarProps> = ({
  project,
  onSaveProject,
  onOpenProject,
  onOpenCalculationReport,
  onExportDXF,
  onRunOptimization,
  onOpenAI,
  isModified = false,
}) => {
  return (
    <div className="h-10 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-3 select-none text-slate-300">
      {/* Left: App Icon & Quick Access Toolbar */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          {/* Engineering Wall Logo */}
          <div className="w-6 h-6 bg-gradient-to-tr from-sky-600 to-indigo-500 rounded flex items-center justify-center text-white font-black text-xs shadow-sm border border-sky-400/30">
            NTP
          </div>
          <span className="font-semibold text-xs tracking-tight text-slate-100 hidden sm:inline">
            GeoMuros NTP 2026
          </span>
        </div>

        <div className="h-4 w-px bg-slate-700 mx-1 hidden md:block" />

        {/* Quick Access Icons */}
        <div className="flex items-center gap-0.5">
          <button
            onClick={onOpenProject}
            title="Abrir Proyecto (.muroNTP)"
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-100 transition"
          >
            <FolderOpen className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onSaveProject}
            title="Guardar Proyecto"
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-100 transition"
          >
            <Save className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onOpenCalculationReport}
            title="Memoria de Cálculo NTP / Imprimir PDF"
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-100 transition"
          >
            <FileText className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onExportDXF}
            title="Exportar a Plano AutoCAD (.DXF)"
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-100 transition"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRunOptimization}
            title="Optimizador Geométrico Inteligente"
            className="p-1 hover:bg-slate-800 rounded text-amber-400 hover:text-amber-300 transition"
          >
            <Cpu className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onOpenAI}
            title="Asistente Geotécnico AI (Norma E.030 / E.050)"
            className="p-1 hover:bg-slate-800 rounded text-sky-400 hover:text-sky-300 transition flex items-center gap-1 text-[11px] px-1.5 font-medium bg-sky-950/40 border border-sky-800/40 ml-1"
          >
            <Sparkles className="w-3 h-3 text-sky-400" />
            <span className="hidden lg:inline">Asistente AI</span>
          </button>
        </div>
      </div>

      {/* Center: Window Title with Project Name and Normative Status */}
      <div className="flex items-center gap-2 text-xs truncate px-2 font-mono">
        <span className="text-slate-100 font-medium truncate max-w-xs sm:max-w-md">
          {project.name || 'Proyecto_Muro_NTP.muroNTP'}
        </span>
        {isModified && <span className="text-amber-400 font-bold">*</span>}
        <span className="text-slate-500 text-[11px] hidden xl:inline">
          — RNE NTP E.030 / E.050 / E.060
        </span>
      </div>

      {/* Right: Windows Window Controls (Minimize, Maximize, Close) */}
      <div className="flex items-center gap-0.5">
        <button
          className="w-8 h-8 flex items-center justify-center hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
          title="Minimizar"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          className="w-8 h-8 flex items-center justify-center hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
          title="Maximizar / Restaurar"
        >
          <Square className="w-3 h-3" />
        </button>
        <button
          className="w-8 h-8 flex items-center justify-center hover:bg-rose-600 text-slate-400 hover:text-white transition"
          title="Cerrar"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
