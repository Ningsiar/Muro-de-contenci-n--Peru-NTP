import React from 'react';
import { CompanyLogo } from '../CompanyLogo/CompanyLogo';
import {
  X,
  Award,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Mail,
  Globe,
  CheckCircle2,
  Code2,
  Sparkles,
  MapPin,
  Building2,
  Droplets,
  Layers,
  Cpu,
  FileCheck2,
} from 'lucide-react';

interface AboutDeveloperModalProps {
  onClose: () => void;
}

export const AboutDeveloperModal: React.FC<AboutDeveloperModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto select-none">
      <div className="bg-slate-900 border border-sky-600/50 rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header Bar */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-950 via-slate-900 to-sky-950 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <CompanyLogo variant="icon" />
            <div>
              <h2 className="text-sm font-black text-slate-100 flex items-center gap-2">
                <span>CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L.</span>
                <span className="px-2 py-0.5 bg-sky-900/60 border border-sky-600 text-sky-300 text-[10px] rounded-full font-mono font-bold">
                  RNE / MTC / ANA 2026
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Consultoría Especializada en Ingeniería Multidisciplinaria & Desarrollo de Software
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs leading-relaxed">
          {/* Main Hero Card with Official Logo and Corporate Profile */}
          <div className="flex flex-col md:flex-row items-center gap-5 p-5 bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950/90 border border-sky-600/60 rounded-2xl shadow-2xl">
            <div className="shrink-0">
              <CompanyLogo variant="stacked" className="bg-slate-900/90 border-slate-700/80 shadow-md" />
            </div>

            <div className="space-y-2 text-left font-sans flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[10px] font-mono font-bold rounded-full">
                  Empresa Desarrolladora & Consultora
                </span>
                <span className="text-[10px] text-slate-400">Perú • Registro RUC</span>
              </div>
              <h3 className="text-base font-black text-slate-100 uppercase tracking-tight leading-snug">
                CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L.
              </h3>
              <div className="text-xs font-bold text-amber-300">
                Gerencia General & Dirección Técnica: Msc. Ing. Ningsiar Lima Usnayo
              </div>
              <p className="text-[11.5px] text-slate-300 leading-relaxed">
                Empresa líder en consultoría de alta especialidad en ingeniería civil y tecnología computacional. Desarrollamos soluciones avanzadas de cálculo estructural, análisis geotécnico, modelamiento hidráulico e hidrológico y software numérico para todas las áreas de la ingeniería bajo rigurosa normativa peruana e internacional.
              </p>
            </div>
          </div>

          {/* 4 Pillars of Corporate Specialization */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Especialidades de la Empresa:</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-sans">
              {/* 1. Geotecnia */}
              <div className="p-3.5 bg-slate-950/90 border border-slate-800 hover:border-amber-500/50 rounded-xl space-y-1.5 transition">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                  <Layers className="w-4 h-4 shrink-0" />
                  <span>Consultoría Geotécnica</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Mecánica de suelos y rocas, cimentaciones superficiales y profundas, estabilidad de taludes, muros de contención (voladizo, gravedad, gaviones, MSE, suelo reforzado), licuación y microzonificación sísmica.
                </p>
                <div className="text-[9.5px] font-mono text-amber-400/80">Normas: NTP E.050, MTC Geotecnia, ASTM, USACE</div>
              </div>

              {/* 2. Estructuras */}
              <div className="p-3.5 bg-slate-950/90 border border-slate-800 hover:border-sky-500/50 rounded-xl space-y-1.5 transition">
                <div className="flex items-center gap-2 text-sky-400 font-bold text-xs">
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>Ingeniería Estructural</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Análisis y diseño sismorresistente en concreto armado, presforzado y acero. Puentes, obras de arte vial, reservorios, tanques apoyados y elevados, edificaciones y reforzamiento estructural.
                </p>
                <div className="text-[9.5px] font-mono text-sky-400/80">Normas: NTP E.020, E.030, E.060, AASHTO LRFD, ACI 318</div>
              </div>

              {/* 3. Hidráulica e Hidrología */}
              <div className="p-3.5 bg-slate-950/90 border border-slate-800 hover:border-cyan-500/50 rounded-xl space-y-1.5 transition">
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs">
                  <Droplets className="w-4 h-4 shrink-0" />
                  <span>Hidráulica & Hidrología</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Estudios hidrológicos de cuencas, modelamiento hidráulico bidimensional, diseño de defensas ribereñas, presas, canales de conducción, obras de toma, redes de agua y sistemas de drenaje pluvial vial y urbano.
                </p>
                <div className="text-[9.5px] font-mono text-cyan-400/80">Normas: ANA (Autoridad Nacional del Agua), MTC Hidrología, HEC-RAS</div>
              </div>

              {/* 4. Software de Ingeniería */}
              <div className="p-3.5 bg-slate-950/90 border border-slate-800 hover:border-emerald-500/50 rounded-xl space-y-1.5 transition">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                  <Cpu className="w-4 h-4 shrink-0" />
                  <span>Desarrollo de Software de Ingeniería</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Creación de motores computacionales numéricos, plugins para Sistemas de Información Geográfica (PyQGIS / ArcGIS), herramientas BIM/CAD automatizadas y plataformas web de diseño para todas las ramas de la ingeniería.
                </p>
                <div className="text-[9.5px] font-mono text-emerald-400/80">Tecnología: Python, C++, TypeScript, PyQGIS, CAD API</div>
              </div>
            </div>
          </div>

          {/* Developer Credentials & Technical Leadership */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-sans">
            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-sky-400 font-bold text-xs">
                <GraduationCap className="w-4 h-4" />
                <span>Autor & Gerente Técnico</span>
              </div>
              <div className="text-slate-100 font-black text-sm">
                Msc. Ing. Ningsiar Lima Usnayo
              </div>
              <p className="text-[11px] text-slate-400">
                Magíster en Ciencias con mención en Ingeniería Civil Estructural y Geotecnia. Docente e Investigador de la Universidad Nacional de San Antonio Abad del Cusco (UNSAAC).
              </p>
            </div>

            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                <FileCheck2 className="w-4 h-4" />
                <span>Marco Normativo Integrado</span>
              </div>
              <div className="text-slate-100 font-black text-sm">
                Perú (RNE, MTC, ANA) & Internacional
              </div>
              <p className="text-[11px] text-slate-400">
                Cumplimiento estricto del Reglamento Nacional de Edificaciones (RNE), Normas Técnicas Peruanas (NTP), Manuales MTC, lineamientos de la Autoridad Nacional del Agua (ANA), ACI y AASHTO.
              </p>
            </div>
          </div>

          {/* Contact and Location */}
          <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-400 text-[11px]">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Contacto: <strong className="text-slate-200">ningsiar.lima@unsaac.edu.pe</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Cusco • Perú</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-[10px] text-slate-500 font-mono">
            © 2026 CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L. • Todos los derechos reservados
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-lg transition cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
