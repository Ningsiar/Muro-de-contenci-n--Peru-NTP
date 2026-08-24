import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ProjectInfo,
  GeometryData,
  SoilData,
  SeismicE030Data,
  SurchargeLoadsData,
  MaterialsE060Data,
  FullWallAnalysis,
} from './types';
import {
  analyzeRetainingWall,
  preDimensionWall,
} from './services/engine/ntpCalculations';
import { exportWallToDXF } from './services/dxf/dxfExport';
import { PRESET_PROJECTS, ProjectPreset } from './services/templates/ntpTemplates';
import { WindowsTitleBar } from './components/WindowsUI/WindowsTitleBar';
import { WindowsRibbon, RibbonTab } from './components/WindowsUI/WindowsRibbon';
import { WindowsStatusBar } from './components/WindowsUI/WindowsStatusBar';
import { CADCanvas } from './components/CADViewer/CADCanvas';
import { CAD3DViewer } from './components/CADViewer/CAD3DViewer';
import { GeometryPanel } from './components/Panels/GeometryPanel';
import { SoilPanel } from './components/Panels/SoilPanel';
import { SeismicPanel } from './components/Panels/SeismicPanel';
import { LoadsPanel } from './components/Panels/LoadsPanel';
import { StructuralPanel } from './components/Panels/StructuralPanel';
import { StabilityResultsPanel } from './components/Panels/StabilityResultsPanel';
import { QuantitiesPanel } from './components/Panels/QuantitiesPanel';
import { AIAssistantPanel } from './components/Panels/AIAssistantPanel';
import { QGISPluginPanel } from './components/Panels/QGISPluginPanel';
import { CalculationMemoryModal } from './components/Modals/CalculationMemoryModal';
import { OptimizationModal } from './components/Modals/OptimizationModal';
import { AboutDeveloperModal } from './components/Modals/AboutDeveloperModal';

export default function App() {
  // 1. Initial State from Default Peruvian Standard Template (Lima Z4)
  const defaultPreset = PRESET_PROJECTS[0];

  const [project, setProject] = useState<ProjectInfo>(defaultPreset.project);
  const [geometry, setGeometry] = useState<GeometryData>(defaultPreset.geometry);
  const [soil, setSoil] = useState<SoilData>(defaultPreset.soil);
  const [seismic, setSeismic] = useState<SeismicE030Data>(defaultPreset.seismic);
  const [surcharge, setSurcharge] = useState<SurchargeLoadsData>(defaultPreset.surcharge);
  const [materials, setMaterials] = useState<MaterialsE060Data>(defaultPreset.materials);

  const [activeTab, setActiveTab] = useState<RibbonTab>('geometry');
  const [view3D, setView3D] = useState<boolean>(false);
  const [isModified, setIsModified] = useState<boolean>(false);

  // Modals state
  const [showCalculationMemory, setShowCalculationMemory] = useState<boolean>(false);
  const [showOptimizer, setShowOptimizer] = useState<boolean>(false);
  const [showAboutDeveloper, setShowAboutDeveloper] = useState<boolean>(false);

  // File input ref for opening .muroNTP files
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 2. Continuous Real-time Geotechnical & Structural Engine Calculation
  const analysis: FullWallAnalysis = useMemo(() => {
    return analyzeRetainingWall(project, geometry, soil, surcharge, seismic, materials);
  }, [project, geometry, soil, surcharge, seismic, materials]);

  // Load preset project
  const handleSelectPreset = (preset: ProjectPreset) => {
    setProject(preset.project);
    setGeometry(preset.geometry);
    setSoil(preset.soil);
    setSeismic(preset.seismic);
    setSurcharge(preset.surcharge);
    setMaterials(preset.materials);
    setIsModified(false);
  };

  // Pre-dimensioning helper
  const handleApplyPreDimensioning = () => {
    const suggested = preDimensionWall(geometry.H, soil.phi, geometry.wallType);
    setGeometry(prev => ({
      ...prev,
      ...suggested,
    }));
    setIsModified(true);
  };

  // Save Project as .muroNTP JSON file
  const handleSaveProject = () => {
    const projectData = {
      version: '1.0',
      norma: 'RNE NTP E.030 / E.050 / E.060',
      timestamp: new Date().toISOString(),
      project,
      geometry,
      soil,
      seismic,
      surcharge,
      materials,
    };

    const jsonStr = JSON.stringify(projectData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(project.name || 'Muro_NTP').replace(/\s+/g, '_')}.muroNTP`;
    a.click();
    URL.revokeObjectURL(url);
    setIsModified(false);
  };

  // Trigger file open dialog
  const handleOpenProjectClick = () => {
    fileInputRef.current?.click();
  };

  // Read opened .muroNTP file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      try {
        const content = event.target?.result as string;
        const data = JSON.parse(content);
        if (data.geometry && data.soil && data.materials) {
          if (data.project) setProject(data.project);
          if (data.geometry) setGeometry(data.geometry);
          if (data.soil) setSoil(data.soil);
          if (data.seismic) setSeismic(data.seismic);
          if (data.surcharge) setSurcharge(data.surcharge);
          if (data.materials) setMaterials(data.materials);
          setIsModified(false);
        } else {
          alert('El archivo seleccionado no tiene el formato válido de GeoMuros NTP.');
        }
      } catch (err) {
        alert('Error al leer el archivo del proyecto.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Export AutoCAD DXF Drawing
  const handleExportDXF = () => {
    exportWallToDXF(analysis);
  };

  // Apply dimensions from Optimizer
  const handleApplyOptimizedGeometry = (newGeo: GeometryData) => {
    setGeometry(newGeo);
    setIsModified(true);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans select-none">
      {/* Hidden File Input for .muroNTP Project Loading */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".muroNTP,.json"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* 1. Windows Desktop Top Titlebar */}
      <WindowsTitleBar
        project={project}
        onSaveProject={handleSaveProject}
        onOpenProject={handleOpenProjectClick}
        onOpenCalculationReport={() => setShowCalculationMemory(true)}
        onExportDXF={handleExportDXF}
        onRunOptimization={() => setShowOptimizer(true)}
        onOpenQGIS={() => setActiveTab('qgis')}
        onOpenAI={() => setActiveTab('ai')}
        onOpenAboutDeveloper={() => setShowAboutDeveloper(true)}
        isModified={isModified}
      />

      {/* 2. Desktop Ribbon Toolbar */}
      <WindowsRibbon
        activeTab={activeTab}
        onTabChange={tab => setActiveTab(tab)}
        analysis={analysis}
        onSelectPreset={handleSelectPreset}
        onSaveProject={handleSaveProject}
        onOpenProject={handleOpenProjectClick}
        onOpenCalculationReport={() => setShowCalculationMemory(true)}
        onExportDXF={handleExportDXF}
        onRunOptimization={() => setShowOptimizer(true)}
        onOpenQGIS={() => setActiveTab('qgis')}
        onOpenAI={() => setActiveTab('ai')}
        onOpenAboutDeveloper={() => setShowAboutDeveloper(true)}
        view3D={view3D}
        onToggle3D={setView3D}
      />

      {/* 3. Main Workspace Area: Split Screen (Left: Tabbed Config Panels, Right: Interactive CAD Viewport) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Parameters / Calculations / Metrados / AI Panel */}
        <div className="w-full lg:w-[480px] xl:w-[520px] bg-slate-900 border-r border-slate-800 flex flex-col h-full shrink-0 overflow-hidden">
          {activeTab === 'home' && (
            <div className="p-4 space-y-4 text-xs overflow-y-auto">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-sm font-semibold text-slate-100">
                  Datos del Proyecto y Memoria
                </h3>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Información técnica para carátula y planos oficiales
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-slate-300 font-medium">Nombre del Proyecto</label>
                  <input
                    type="text"
                    value={project.name}
                    onChange={e => {
                      setProject({ ...project, name: e.target.value });
                      setIsModified(true);
                    }}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 text-xs focus:border-sky-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-slate-300 font-medium">Código del Plano / Muro</label>
                    <input
                      type="text"
                      value={project.code}
                      onChange={e => {
                        setProject({ ...project, code: e.target.value });
                        setIsModified(true);
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-300 font-medium">Ubicación / Ciudad</label>
                    <input
                      type="text"
                      value={project.location}
                      onChange={e => {
                        setProject({ ...project, location: e.target.value });
                        setIsModified(true);
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-slate-300 font-medium">Ingeniero Proyectista</label>
                    <input
                      type="text"
                      value={project.engineer}
                      onChange={e => {
                        setProject({ ...project, engineer: e.target.value });
                        setIsModified(true);
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-slate-300 font-medium">Registro CIP N°</label>
                    <input
                      type="text"
                      value={project.cipNumber}
                      onChange={e => {
                        setProject({ ...project, cipNumber: e.target.value });
                        setIsModified(true);
                      }}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-slate-100 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Preset Selector in Home tab */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <label className="font-semibold text-slate-300">Cargar Plantilla Típica del Perú</label>
                <div className="space-y-1.5">
                  {PRESET_PROJECTS.map(p => (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPreset(p)}
                      className="w-full p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/50 rounded-lg text-left transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-200">{p.name}</span>
                        <span className="text-[10px] text-sky-400">{p.category}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{p.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'geometry' && (
            <GeometryPanel
              geometry={geometry}
              onChange={g => {
                setGeometry(g);
                setIsModified(true);
              }}
              onApplyPreDimensioning={handleApplyPreDimensioning}
            />
          )}

          {activeTab === 'soil' && (
            <SoilPanel
              soil={soil}
              onChange={s => {
                setSoil(s);
                setIsModified(true);
              }}
            />
          )}

          {activeTab === 'seismic' && (
            <SeismicPanel
              seismic={seismic}
              onChange={s => {
                setSeismic(s);
                setIsModified(true);
              }}
            />
          )}

          {activeTab === 'loads' && (
            <LoadsPanel
              surcharge={surcharge}
              onChange={sc => {
                setSurcharge(sc);
                setIsModified(true);
              }}
            />
          )}

          {activeTab === 'structural' && (
            <StructuralPanel
              materials={materials}
              onChangeMaterials={m => {
                setMaterials(m);
                setIsModified(true);
              }}
              structural={analysis.structural}
            />
          )}

          {activeTab === 'stability' && (
            <StabilityResultsPanel analysis={analysis} />
          )}

          {activeTab === 'quantities' && (
            <QuantitiesPanel analysis={analysis} />
          )}

          {activeTab === 'qgis' && (
            <QGISPluginPanel analysis={analysis} />
          )}

          {activeTab === 'ai' && (
            <AIAssistantPanel analysis={analysis} />
          )}
        </div>

        {/* Right Side: CAD Viewport (2D Canvas or 3D View) */}
        <div className="flex-1 relative bg-slate-950 flex flex-col min-w-0 overflow-hidden">
          {view3D ? (
            <CAD3DViewer analysis={analysis} />
          ) : (
            <CADCanvas analysis={analysis} onExportDXF={handleExportDXF} />
          )}
        </div>
      </div>

      {/* 4. Windows Desktop Bottom Status Bar */}
      <WindowsStatusBar
        analysis={analysis}
        onOpenAboutDeveloper={() => setShowAboutDeveloper(true)}
      />

      {/* 5. Modals (Calculation Memory, Optimization, About Developer) */}
      {showCalculationMemory && (
        <CalculationMemoryModal
          analysis={analysis}
          onClose={() => setShowCalculationMemory(false)}
        />
      )}

      {showOptimizer && (
        <OptimizationModal
          analysis={analysis}
          onApply={handleApplyOptimizedGeometry}
          onClose={() => setShowOptimizer(false)}
        />
      )}

      {showAboutDeveloper && (
        <AboutDeveloperModal
          isOpen={showAboutDeveloper}
          onClose={() => setShowAboutDeveloper(false)}
        />
      )}
    </div>
  );
}
