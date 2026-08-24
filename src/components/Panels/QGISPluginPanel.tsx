import React, { useState, useMemo } from 'react';
import { FullWallAnalysis } from '../../types';
import {
  RoadAlignmentData,
  AlignmentStation,
  generateStandalonePyQGISScript,
  generateGeoJSONWall,
  downloadQGISPluginZip,
} from '../../services/qgis/qgisPluginGenerator';
import {
  Download,
  Terminal,
  MapPin,
  FileCode2,
  CheckCircle2,
  Copy,
  Layers,
  Sparkles,
  ExternalLink,
  Compass,
  FileSpreadsheet,
  AlertTriangle,
  Award,
} from 'lucide-react';
import { CompanyLogo } from '../CompanyLogo/CompanyLogo';

interface QGISPluginPanelProps {
  analysis: FullWallAnalysis;
}

export const QGISPluginPanel: React.FC<QGISPluginPanelProps> = ({ analysis }) => {
  const [activeTab, setActiveTab] = useState<'plugin_zip' | 'alignment' | 'pyqgis_script' | 'geojson'>('plugin_zip');
  const [copied, setCopied] = useState<boolean>(false);
  const [downloadingZip, setDownloadingZip] = useState<boolean>(false);

  // Alignment road configuration state
  const [alignment, setAlignment] = useState<RoadAlignmentData>({
    projectName: analysis.project.name || 'Mejoramiento de Carretera Sierra Sur',
    roadCode: analysis.project.code || 'PE-3S',
    utmZone: '18S',
    datum: 'WGS84',
    side: 'Derecho',
    startStation: 0,
    endStation: 80,
    stationInterval: 20,
    startUtmEast: 279450,
    startUtmNorth: 8667320,
    endUtmEast: 279506.5,
    endUtmNorth: 8667376.5,
    startGroundZ: 3250.0,
    endGroundZ: 3253.2,
    startGradeZ: 3254.5,
    endGradeZ: 3258.0,
  });

  // Calculate station profiles along the road corridor
  const stations: AlignmentStation[] = useMemo(() => {
    const list: AlignmentStation[] = [];
    const totalDist = Math.max(1, alignment.endStation - alignment.startStation);
    const step = Math.max(5, alignment.stationInterval);

    for (let d = alignment.startStation; d <= alignment.endStation; d += step) {
      const frac = (d - alignment.startStation) / totalDist;
      const groundZ = alignment.startGroundZ + frac * (alignment.endGroundZ - alignment.startGroundZ);
      const gradeZ = alignment.startGradeZ + frac * (alignment.endGradeZ - alignment.startGradeZ);
      const wallH = Math.max(1.5, Math.round((gradeZ - groundZ + analysis.geometry.D_f) * 100) / 100);

      const utmE = alignment.startUtmEast + frac * (alignment.endUtmEast - alignment.startUtmEast);
      const utmN = alignment.startUtmNorth + frac * (alignment.endUtmNorth - alignment.startUtmNorth);

      // Interpolate or approximate stability for station height
      const hRatio = wallH / analysis.geometry.H;
      const fsv = Number((analysis.stabilityStatic.FS_overturning / Math.max(0.7, hRatio)).toFixed(2));
      const fsd = Number((analysis.stabilityStatic.FS_sliding / Math.max(0.7, hRatio)).toFixed(2));
      const qm = Number(((analysis.stabilityStatic.q_max / 10) * hRatio).toFixed(2));

      list.push({
        stationKm: `0+${d.toString().padStart(3, '0')}`,
        distanceM: d,
        naturalGroundZ: Math.round(groundZ * 100) / 100,
        gradeZ: Math.round(gradeZ * 100) / 100,
        wallHeightH: wallH,
        utmEast: Math.round(utmE * 100) / 100,
        utmNorth: Math.round(utmN * 100) / 100,
        fsOverturning: fsv,
        fsSliding: fsd,
        qMax: qm,
        status: (fsv >= 1.75 && fsd >= 1.50) ? 'CUMPLE' : 'VERIFICAR',
      });
    }
    return list;
  }, [alignment, analysis]);

  // Generated PyQGIS script
  const pyqgisScript = useMemo(() => {
    return generateStandalonePyQGISScript(analysis, alignment);
  }, [analysis, alignment]);

  // Generated GeoJSON
  const geojsonContent = useMemo(() => {
    return generateGeoJSONWall(analysis, alignment);
  }, [analysis, alignment]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadQGISPluginZip(analysis);
    } catch (err) {
      alert('Error al generar el archivo .zip del plugin QGIS.');
    } finally {
      setDownloadingZip(false);
    }
  };

  const handleDownloadGeoJSON = () => {
    const blob = new Blob([geojsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Muro_NTP_${analysis.project.code || 'GIS'}.geojson`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPyScript = () => {
    const blob = new Blob([pyqgisScript], { type: 'text/x-python;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trazado_muro_qgis_${analysis.project.code || 'NTP'}.py`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 text-xs overflow-hidden select-none">
      {/* Header */}
      <div className="p-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-950/80 border border-emerald-700/80 rounded-xl text-emerald-400">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span>Plugin GeoMuros NTP para QGIS (Python)</span>
              <span className="px-2 py-0.5 bg-emerald-900/60 border border-emerald-700 text-emerald-300 text-[10px] rounded-full font-mono">
                PyQGIS 3.x
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Integración de diseño geotécnico y estructural RNE con sistemas de información geográfica SIG
            </p>
          </div>
        </div>

        <button
          onClick={handleDownloadZip}
          disabled={downloadingZip}
          className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-lg shadow-md transition flex items-center gap-1.5 disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{downloadingZip ? 'Comprimiendo Plugin...' : 'Descargar Plugin QGIS (.ZIP)'}</span>
        </button>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-950/70 px-3 shrink-0">
        <button
          onClick={() => setActiveTab('plugin_zip')}
          className={`px-3 py-2 border-b-2 font-medium transition flex items-center gap-1.5 ${
            activeTab === 'plugin_zip'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Paquete Plugin QGIS</span>
        </button>

        <button
          onClick={() => setActiveTab('alignment')}
          className={`px-3 py-2 border-b-2 font-medium transition flex items-center gap-1.5 ${
            activeTab === 'alignment'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Alineamiento Vial y Progresivas</span>
        </button>

        <button
          onClick={() => setActiveTab('pyqgis_script')}
          className={`px-3 py-2 border-b-2 font-medium transition flex items-center gap-1.5 ${
            activeTab === 'pyqgis_script'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Consola PyQGIS (.py)</span>
        </button>

        <button
          onClick={() => setActiveTab('geojson')}
          className={`px-3 py-2 border-b-2 font-medium transition flex items-center gap-1.5 ${
            activeTab === 'geojson'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>GeoJSON / Shapefile</span>
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* TAB 1: Plugin QGIS Bundle & Instructions */}
        {activeTab === 'plugin_zip' && (
          <div className="space-y-4">
            {/* Highlights Card */}
            <div className="p-4 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-900 border border-emerald-800/60 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Plugin Nativo QGIS 3.x en Python (PyQGIS & PyQt5)
                </span>
                <span className="px-2 py-0.5 bg-emerald-900/80 text-emerald-200 rounded text-[10px] font-mono">
                  v1.0.0 Oficial
                </span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Este software incluye el paquete instalable completo para <strong>QGIS Desktop</strong>. Permite interactuar directamente con capas vectoriales de carreteras, curvas de nivel y modelos digitales de elevación (DEM), verificando factores de seguridad RNE en tiempo real sobre el mapa cartográfico.
              </p>
              <div className="pt-2 flex items-center gap-3">
                <button
                  onClick={handleDownloadZip}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg shadow transition flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar geomuros_ntp_qgis_plugin.zip</span>
                </button>
              </div>
            </div>

            {/* Step by Step Installation Guide */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Instrucciones de Instalación en QGIS (Método Rápido)
              </h3>

              <ol className="space-y-2.5 text-slate-300 list-decimal list-inside text-[11px]">
                <li className="pl-1">
                  Haga clic en el botón <strong>Descargar Plugin QGIS (.ZIP)</strong> superior para obtener el archivo empaquetado.
                </li>
                <li className="pl-1">
                  Abra su programa <strong>QGIS Desktop</strong> (compatible con versiones 3.16 a 3.38+ LTR).
                </li>
                <li className="pl-1">
                  En el menú superior de QGIS, diríjase a: <code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300 font-mono">Complementos ➔ Administrar e Instalar Complementos...</code>
                </li>
                <li className="pl-1">
                  En la ventana emergente, seleccione la pestaña <strong className="text-emerald-400">"Instalar a partir de ZIP"</strong>.
                </li>
                <li className="pl-1">
                  Examine y elija el archivo <code className="bg-slate-800 px-1.5 py-0.5 rounded text-sky-300 font-mono">geomuros_ntp_qgis_plugin.zip</code> y haga clic en <strong>"Instalar Complemento"</strong>.
                </li>
                <li className="pl-1">
                  ¡Listo! Se añadirá el botón de <strong>GeoMuros NTP</strong> en la barra de herramientas y el menú de QGIS para diseñar muros sobre sus proyectos viales.
                </li>
              </ol>

              {/* Developer & Credits Card */}
              <div className="p-3.5 bg-slate-900/90 border border-slate-800 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
                <CompanyLogo variant="seal" />
                <div className="text-right text-[10.5px] text-slate-400 font-sans space-y-0.5">
                  <div className="text-slate-200 font-bold">Desarrollador del Módulo SIG / PyQGIS:</div>
                  <div className="text-amber-300 font-semibold text-xs">Msc. Ing. Ningsiar Lima Usnayo</div>
                  <div>Especialista en Geotecnia, Pavimentos y Modelamiento Numérico</div>
                </div>
              </div>

              {/* Folder structure overview */}
              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  Estructura de Archivos del Plugin Python:
                </span>
                <div className="mt-1.5 p-2.5 bg-slate-900/90 rounded-lg border border-slate-800 font-mono text-[10px] text-slate-300 space-y-1">
                  <div>📁 <span className="text-emerald-400 font-bold">geomuros_ntp/</span></div>
                  <div className="pl-4">├── 📄 <span className="text-sky-300">metadata.txt</span> <span className="text-slate-500">(Metadatos del plugin QGIS 3.x)</span></div>
                  <div className="pl-4">├── 📄 <span className="text-sky-300">__init__.py</span> <span className="text-slate-500">(Función classFactory)</span></div>
                  <div className="pl-4">├── 📄 <span className="text-amber-300">geomuros_plugin.py</span> <span className="text-slate-500">(Interfaz gráfica DockWidget en PyQt5/6)</span></div>
                  <div className="pl-4">├── 📄 <span className="text-amber-300">geomuros_engine.py</span> <span className="text-slate-500">(Motor de cálculo Mononobe-Okabe & NTP)</span></div>
                  <div className="pl-4">└── 📄 <span className="text-purple-300">console_script.py</span> <span className="text-slate-500">(Script directo para consola Python)</span></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Road Alignment & Stationing Profiler */}
        {activeTab === 'alignment' && (
          <div className="space-y-4">
            {/* Input Controls */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-sky-400" /> Parámetros del Tramo Vial (Estacas & Progresivas)
                </span>
                <span className="text-[10px] text-slate-400 font-normal">
                  Sistema de Coordenadas UTM WGS84 Perú
                </span>
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">Zona UTM (Perú)</label>
                  <select
                    value={alignment.utmZone}
                    onChange={e => setAlignment({ ...alignment, utmZone: e.target.value as any })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs"
                  >
                    <option value="17S">Zona 17S (Costa Norte / Selva)</option>
                    <option value="18S">Zona 18S (Lima / Centro / Cusco)</option>
                    <option value="19S">Zona 19S (Puno / Tacna / Madre de Dios)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">Lado de Colocación</label>
                  <select
                    value={alignment.side}
                    onChange={e => setAlignment({ ...alignment, side: e.target.value as any })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs"
                  >
                    <option value="Derecho">Margen Derecho</option>
                    <option value="Izquierdo">Margen Izquierdo</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">Progresiva Inicio (m)</label>
                  <input
                    type="number"
                    value={alignment.startStation}
                    onChange={e => setAlignment({ ...alignment, startStation: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">Progresiva Fin (m)</label>
                  <input
                    type="number"
                    value={alignment.endStation}
                    onChange={e => setAlignment({ ...alignment, endStation: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs"
                  />
                </div>
              </div>

              {/* UTM Coordinates & Elevations */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800/80">
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">UTM Este Inicial (X1)</label>
                  <input
                    type="number"
                    value={alignment.startUtmEast}
                    onChange={e => setAlignment({ ...alignment, startUtmEast: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">UTM Norte Inicial (Y1)</label>
                  <input
                    type="number"
                    value={alignment.startUtmNorth}
                    onChange={e => setAlignment({ ...alignment, startUtmNorth: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">UTM Este Final (X2)</label>
                  <input
                    type="number"
                    value={alignment.endUtmEast}
                    onChange={e => setAlignment({ ...alignment, endUtmEast: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">UTM Norte Final (Y2)</label>
                  <input
                    type="number"
                    value={alignment.endUtmNorth}
                    onChange={e => setAlignment({ ...alignment, endUtmNorth: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono"
                  />
                </div>
              </div>

              {/* Elevations */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800/80">
                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">Cota Terreno Inicio (m)</label>
                  <input
                    type="number"
                    value={alignment.startGroundZ}
                    onChange={e => setAlignment({ ...alignment, startGroundZ: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">Cota Corona Inicio (m)</label>
                  <input
                    type="number"
                    value={alignment.startGradeZ}
                    onChange={e => setAlignment({ ...alignment, startGradeZ: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">Cota Terreno Fin (m)</label>
                  <input
                    type="number"
                    value={alignment.endGroundZ}
                    onChange={e => setAlignment({ ...alignment, endGroundZ: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-400 text-[10px]">Cota Corona Fin (m)</label>
                  <input
                    type="number"
                    value={alignment.endGradeZ}
                    onChange={e => setAlignment({ ...alignment, endGradeZ: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Stations Table */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              <div className="p-3 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between">
                <span className="font-bold text-xs text-slate-200 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  Tabla de Progresivas y Verificación Geotécnica NTP
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {stations.length} Secciones Evaluadas
                </span>
              </div>

              <div className="overflow-x-auto max-h-60">
                <table className="w-full text-left font-mono text-[11px] divide-y divide-slate-800">
                  <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] sticky top-0">
                    <tr>
                      <th className="p-2">Estaca</th>
                      <th className="p-2 text-right">Cota Terreno</th>
                      <th className="p-2 text-right">Cota Corona</th>
                      <th className="p-2 text-right">Altura H</th>
                      <th className="p-2 text-right">FS Volteo</th>
                      <th className="p-2 text-right">FS Desliz.</th>
                      <th className="p-2 text-right">q_max (kg/cm²)</th>
                      <th className="p-2 text-center">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {stations.map(st => (
                      <tr key={st.stationKm} className="hover:bg-slate-800/40 transition">
                        <td className="p-2 font-bold text-sky-400">{st.stationKm}</td>
                        <td className="p-2 text-right">{st.naturalGroundZ.toFixed(2)} m</td>
                        <td className="p-2 text-right">{st.gradeZ.toFixed(2)} m</td>
                        <td className="p-2 text-right font-bold text-amber-400">{st.wallHeightH.toFixed(2)} m</td>
                        <td className="p-2 text-right">{st.fsOverturning.toFixed(2)}</td>
                        <td className="p-2 text-right">{st.fsSliding.toFixed(2)}</td>
                        <td className="p-2 text-right">{st.qMax.toFixed(2)}</td>
                        <td className="p-2 text-center">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-sans font-bold ${
                              st.status === 'CUMPLE'
                                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                : 'bg-rose-950 text-rose-400 border border-rose-800'
                            }`}
                          >
                            {st.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PyQGIS Standalone Script */}
        {activeTab === 'pyqgis_script' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-300 font-medium flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-emerald-400" />
                Código Python para ejecutar en la Consola de QGIS (Ctrl+Alt+P):
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadPyScript}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-slate-200 text-[11px] transition flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar .py</span>
                </button>

                <button
                  onClick={() => handleCopyCode(pyqgisScript)}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[11px] transition flex items-center gap-1"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? '¡Copiado!' : 'Copiar Código'}</span>
                </button>
              </div>
            </div>

            <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-[380px] leading-relaxed">
              {pyqgisScript}
            </pre>
          </div>
        )}

        {/* TAB 4: GeoJSON Export */}
        {activeTab === 'geojson' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-300 font-medium flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-sky-400" />
                Estructura GeoJSON con Geometría 3D y Atributos Técnicos RNE:
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadGeoJSON}
                  className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded text-[11px] transition flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar .geojson</span>
                </button>

                <button
                  onClick={() => handleCopyCode(geojsonContent)}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-slate-200 text-[11px] transition flex items-center gap-1"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? '¡Copiado!' : 'Copiar'}</span>
                </button>
              </div>
            </div>

            <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-sky-300 overflow-x-auto max-h-[380px] leading-relaxed">
              {geojsonContent}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
