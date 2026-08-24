import React from 'react';

interface CompanyLogoProps {
  variant?: 'compact' | 'full' | 'badge' | 'seal' | 'horizontal' | 'icon' | 'stacked' | 'cad-seal';
  className?: string;
  theme?: 'dark' | 'light' | 'auto';
  onClick?: () => void;
  showText?: boolean;
}

/**
 * Pixel-Perfect Vector Representation of the Official Logo:
 * CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L.
 * Preserves exact aspect ratio (no distortion) and photographic gradient lighting.
 */
export const LimaBerlinExactLogo: React.FC<{
  size?: number;
  className?: string;
  includeText?: boolean;
  textColor?: string;
  subtextColor?: string;
}> = ({
  size = 120,
  className = '',
  includeText = true,
  textColor = 'currentColor',
  subtextColor = '#0284c7',
}) => {
  // If includeText is true, the native viewBox is 460 x 580 (droplet + typography)
  // If includeText is false, the native viewBox is 460 x 420 (pure droplet)
  const viewBox = includeText ? '0 0 460 580' : '0 0 460 420';
  const width = size;
  const height = includeText ? size * 1.26 : size * 0.913;

  return (
    <svg
      width={width}
      height={height}
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      style={{ aspectRatio: includeText ? '460/580' : '460/420' }}
    >
      <defs>
        {/* Top Drop Peak Gradient */}
        <linearGradient id="dropTipGradient" x1="230" y1="0" x2="230" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#29b6f6" />
          <stop offset="50%" stopColor="#0288d1" />
          <stop offset="100%" stopColor="#01579b" />
        </linearGradient>

        {/* Outer Ribbon 1 (Top Spire) */}
        <linearGradient id="ribbonTopGrad" x1="160" y1="20" x2="310" y2="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00b4d8" />
          <stop offset="35%" stopColor="#90e0ef" />
          <stop offset="70%" stopColor="#0077b6" />
          <stop offset="100%" stopColor="#023e8a" />
        </linearGradient>

        {/* Outer Ribbon 2 (Upper Middle) */}
        <linearGradient id="ribbonMid1Grad" x1="120" y1="110" x2="360" y2="230" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00b4d8" />
          <stop offset="45%" stopColor="#48cae4" />
          <stop offset="80%" stopColor="#0077b6" />
          <stop offset="100%" stopColor="#03045e" />
        </linearGradient>

        {/* Outer Ribbon 3 (Lower Middle) */}
        <linearGradient id="ribbonMid2Grad" x1="110" y1="180" x2="360" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0096c7" />
          <stop offset="40%" stopColor="#00b4d8" />
          <stop offset="75%" stopColor="#023e8a" />
          <stop offset="100%" stopColor="#03045e" />
        </linearGradient>

        {/* Outer Ribbon 4 (Bottom Base Swirl) */}
        <linearGradient id="ribbonBaseGrad" x1="130" y1="260" x2="350" y2="390" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0077b6" />
          <stop offset="40%" stopColor="#00b4d8" />
          <stop offset="80%" stopColor="#023e8a" />
          <stop offset="100%" stopColor="#001845" />
        </linearGradient>

        {/* Inner Shadow Cavity Gradient 1 */}
        <linearGradient id="cavityGrad1" x1="170" y1="80" x2="290" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#102a45" />
          <stop offset="60%" stopColor="#081829" />
          <stop offset="100%" stopColor="#020912" />
        </linearGradient>

        {/* Inner Shadow Cavity Gradient 2 */}
        <linearGradient id="cavityGrad2" x1="130" y1="150" x2="330" y2="240" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#123253" />
          <stop offset="50%" stopColor="#0a1d30" />
          <stop offset="100%" stopColor="#020a14" />
        </linearGradient>

        {/* Inner Shadow Cavity Gradient 3 */}
        <linearGradient id="cavityGrad3" x1="130" y1="230" x2="330" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0e2842" />
          <stop offset="60%" stopColor="#061421" />
          <stop offset="100%" stopColor="#01060a" />
        </linearGradient>

        {/* Spherical Glowing Light Sheens */}
        <radialGradient id="sphereCoreGlow1" cx="45%" cy="38%" r="48%">
          <stop offset="0%" stopColor="#90e0ef" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#0077b6" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#03045e" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="sphereCoreGlow2" cx="45%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#48cae4" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#0077b6" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#020912" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="sphereCoreGlow3" cx="46%" cy="42%" r="52%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.75" />
          <stop offset="55%" stopColor="#023e8a" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#01060a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ===================== 1. EXACT HELICAL 3D DROPLET ===================== */}
      
      {/* 1.1 Apex Water Drop Tip */}
      <path
        d="M 230 4
           C 240 32, 264 68, 266 94
           C 250 98, 220 106, 196 110
           C 202 76, 218 36, 230 4 Z"
        fill="url(#dropTipGradient)"
      />

      {/* 1.2 Top Cavity & Sphere 1 */}
      <path
        d="M 196 110
           C 220 106, 266 98, 290 106
           C 284 128, 252 148, 204 158
           C 178 144, 168 128, 196 110 Z"
        fill="url(#cavityGrad1)"
      />
      <ellipse cx="228" cy="128" rx="38" ry="16" fill="url(#sphereCoreGlow1)" />

      {/* 1.3 Top Ribbon Wrap (Layer 1) */}
      <path
        d="M 230 4
           C 246 48, 318 88, 318 114
           C 318 138, 254 168, 198 180
           C 166 168, 162 148, 176 128
           C 190 100, 216 50, 230 4 Z"
        fill="url(#ribbonTopGrad)"
      />

      {/* 1.4 Upper-Mid Cavity & Sphere 2 */}
      <path
        d="M 176 182
           C 216 170, 296 150, 342 166
           C 328 206, 250 244, 156 260
           C 128 240, 134 210, 176 182 Z"
        fill="url(#cavityGrad2)"
      />
      <ellipse cx="222" cy="208" rx="55" ry="24" fill="url(#sphereCoreGlow2)" />

      {/* 1.5 Upper-Mid Ribbon Swirl (Layer 2) */}
      <path
        d="M 176 128
           C 198 120, 300 98, 342 144
           C 368 174, 312 226, 202 256
           C 152 244, 124 220, 130 190
           C 134 160, 152 140, 176 128 Z"
        fill="url(#ribbonMid1Grad)"
      />

      {/* 1.6 Lower-Mid Cavity & Sphere 3 */}
      <path
        d="M 156 260
           C 220 248, 326 226, 378 244
           C 360 298, 258 340, 142 352
           C 110 332, 110 292, 156 260 Z"
        fill="url(#cavityGrad3)"
      />
      <ellipse cx="236" cy="292" rx="70" ry="26" fill="url(#sphereCoreGlow3)" />

      {/* 1.7 Lower-Mid Ribbon Swirl (Layer 3) */}
      <path
        d="M 130 190
           C 158 178, 310 144, 378 216
           C 406 250, 340 306, 210 340
           C 146 328, 110 302, 110 264
           C 110 230, 120 206, 130 190 Z"
        fill="url(#ribbonMid2Grad)"
      />

      {/* 1.8 Bottom Deep Cavity & Base Shadow */}
      <path
        d="M 142 352
           C 220 340, 338 318, 386 336
           C 368 382, 290 414, 184 420
           C 138 408, 124 378, 142 352 Z"
        fill="url(#cavityGrad3)"
      />
      <ellipse cx="245" cy="374" rx="64" ry="20" fill="url(#sphereCoreGlow1)" />

      {/* 1.9 Bottom Wide Sweep (Layer 4) */}
      <path
        d="M 110 264
           C 142 252, 308 214, 386 302
           C 410 332, 362 394, 220 432
           C 124 428, 86 378, 110 332
           C 118 314, 110 282, 110 264 Z"
        fill="url(#ribbonBaseGrad)"
      />

      {/* 1.10 Base Lip Crescent Crescent */}
      <path
        d="M 120 344
           C 170 336, 326 302, 382 364
           C 394 386, 334 432, 202 454
           C 110 444, 78 396, 106 366
           C 114 354, 116 348, 120 344 Z"
        fill="url(#ribbonBaseGrad)"
      />

      {/* 1.11 Final Bottom Crescent */}
      <path
        d="M 138 406
           C 202 402, 338 372, 376 418
           C 348 456, 260 472, 174 468
           C 124 456, 110 434, 138 406 Z"
        fill="url(#ribbonBaseGrad)"
      />

      {/* ===================== 2. EXACT TYPOGRAPHY (IF REQUESTED) ===================== */}
      {includeText && (
        <g id="brand-typography">
          <text
            x="230"
            y="520"
            textAnchor="middle"
            fill={textColor}
            style={{
              fontFamily: "'Montserrat', 'Inter', 'Segoe UI', system-ui, sans-serif",
              fontSize: '44px',
              fontWeight: '900',
              letterSpacing: '0.08em',
            }}
          >
            CORPORATIVO
          </text>
          <text
            x="230"
            y="570"
            textAnchor="middle"
            fill={textColor}
            style={{
              fontFamily: "'Montserrat', 'Inter', 'Segoe UI', system-ui, sans-serif",
              fontSize: '44px',
              fontWeight: '900',
              letterSpacing: '0.08em',
            }}
          >
            CONSTRUCTIVO
          </text>
        </g>
      )}
    </svg>
  );
};

export const CompanyLogo: React.FC<CompanyLogoProps> = ({
  variant = 'compact',
  className = '',
  theme = 'auto',
  onClick,
  showText = true,
}) => {
  // Variant: Standalone Icon (Zero distortion, keeps natural droplet ratio)
  if (variant === 'icon') {
    return (
      <div
        onClick={onClick}
        className={`inline-flex items-center justify-center cursor-pointer transition transform hover:scale-105 ${className}`}
        title="CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L. — Msc. Ing. Ningsiar Lima Usnayo"
      >
        <LimaBerlinExactLogo size={24} includeText={false} />
      </div>
    );
  }

  // Variant: Compact Header Badge (Windows Ribbon, Top Bars, Status Bars)
  if (variant === 'compact') {
    return (
      <div
        onClick={onClick}
        className={`flex items-center gap-2.5 px-3 py-1 bg-slate-900/95 hover:bg-slate-800/95 border border-slate-700/80 hover:border-sky-500/80 rounded-lg transition group cursor-pointer shadow-sm ${className}`}
        title="CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L. (Msc. Ing. Ningsiar Lima Usnayo) — Clic para ver ficha institucional"
      >
        <LimaBerlinExactLogo size={22} includeText={false} />
        <div className="flex flex-col text-left leading-none justify-center">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-black tracking-tight text-white group-hover:text-sky-300 transition">
              LIMA BERLÍN
            </span>
            <span className="px-1 py-0.2 bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[7.5px] font-mono font-bold rounded">
              S.R.L.
            </span>
          </div>
          <span className="text-[8.5px] font-medium text-slate-300 group-hover:text-slate-100 transition mt-0.5">
            Msc. Ing. Ningsiar Lima U.
          </span>
        </div>
      </div>
    );
  }

  // Variant: Stacked Logo Card (Exact match of company logo graphic: Symbol + CORPORATIVO CONSTRUCTIVO + LIMA BERLÍN SRL)
  if (variant === 'stacked') {
    return (
      <div
        onClick={onClick}
        className={`flex flex-col items-center justify-center p-5 bg-slate-950 border border-slate-800 hover:border-sky-500/80 rounded-2xl transition cursor-pointer shadow-2xl text-center ${className}`}
      >
        {/* Exact vector logo with zero distortion */}
        <LimaBerlinExactLogo size={140} includeText={true} textColor="#f8fafc" />
        
        <div className="mt-2 text-center select-none font-sans">
          <div className="text-xs font-black text-sky-400 uppercase tracking-wider">
            LIMA BERLÍN S.R.L.
          </div>
          <div className="text-[10px] font-medium text-slate-400 mt-0.5">
            Msc. Ing. Ningsiar Lima Usnayo
          </div>
        </div>
      </div>
    );
  }

  // Variant: Horizontal Ribbon Header Banner
  if (variant === 'horizontal') {
    return (
      <div
        onClick={onClick}
        className={`flex items-center gap-3.5 px-4 py-2 bg-gradient-to-r from-slate-950 via-slate-900 to-sky-950/80 border border-sky-800/60 hover:border-sky-500 rounded-xl shadow-inner transition cursor-pointer group ${className}`}
        title="CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L."
      >
        <LimaBerlinExactLogo size={32} includeText={false} />
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black tracking-wider text-slate-100 group-hover:text-sky-300 transition uppercase font-sans">
              CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L.
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-400">
            <span>Dirección Técnica: <strong className="text-amber-300 font-semibold">Msc. Ing. Ningsiar Lima Usnayo</strong></span>
            <span className="text-slate-600">•</span>
            <span className="text-sky-400 font-mono text-[9.5px]">RNE • NTP • MTC • ANA</span>
          </div>
        </div>
      </div>
    );
  }

  // Variant: Official Stamp for Calculation Memory PDF (Print-safe & high-contrast)
  if (variant === 'seal') {
    return (
      <div
        className={`p-3 bg-white border-2 border-slate-900 text-slate-900 rounded-xl flex items-center gap-3.5 shadow-md print:border-black print:bg-white ${className}`}
      >
        <LimaBerlinExactLogo size={42} includeText={false} />
        <div className="flex flex-col text-left font-sans leading-tight">
          <span className="text-[10px] font-black tracking-widest text-slate-950 uppercase print:text-black">
            CORPORATIVO CONSTRUCTIVO
          </span>
          <span className="text-[13px] font-black tracking-tight text-sky-900 uppercase print:text-black">
            LIMA BERLÍN S.R.L.
          </span>
          <span className="text-[10px] font-bold text-slate-800 print:text-black mt-0.5">
            Gerencia & Desarrollo: Msc. Ing. Ningsiar Lima Usnayo
          </span>
          <span className="text-[8.5px] text-slate-600 font-mono print:text-gray-700">
            Geotecnia • Estructuras • Hidráulica & Hidrología • Software RNE/MTC/ANA
          </span>
        </div>
      </div>
    );
  }

  // Variant: CAD Drawing Title Block Seal (Membrete de Plano)
  if (variant === 'cad-seal') {
    return (
      <div
        className={`flex items-center gap-2.5 p-2 bg-slate-950/95 border border-slate-700/90 rounded-lg shadow-lg font-sans text-left ${className}`}
      >
        <LimaBerlinExactLogo size={28} includeText={false} />
        <div className="flex flex-col leading-none">
          <div className="text-[9.5px] font-black text-slate-100 uppercase tracking-wider">
            CORPORATIVO CONSTRUCTIVO
          </div>
          <div className="text-[10.5px] font-black text-sky-400 uppercase tracking-tight mt-0.5">
            LIMA BERLÍN S.R.L.
          </div>
          <div className="text-[8.5px] text-slate-300 mt-0.5 font-medium">
            Msc. Ing. Ningsiar Lima Usnayo
          </div>
        </div>
      </div>
    );
  }

  // Default Variant: Full Profile Card
  return (
    <div
      onClick={onClick}
      className={`p-5 bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 border border-sky-600/60 rounded-2xl shadow-xl flex flex-col md:flex-row items-center gap-5 ${className}`}
    >
      <LimaBerlinExactLogo size={80} includeText={true} textColor="#ffffff" />
      <div className="space-y-1.5 text-left font-sans flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-black text-slate-100 tracking-wide uppercase">
            CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L.
          </h3>
          <span className="px-2 py-0.5 bg-sky-500/20 border border-sky-400/40 text-sky-300 text-[9px] font-mono font-bold rounded-full">
            Empresa Desarrolladora
          </span>
        </div>
        <p className="text-xs font-bold text-amber-300">
          Gerencia General: Msc. Ing. Ningsiar Lima Usnayo
        </p>
        <p className="text-[11px] text-slate-300 leading-relaxed">
          Especialistas en consultoría Geotécnica, Ingeniería Estructural, Hidráulica, Hidrología y desarrollo de software numérico y computacional para todas las áreas de la ingeniería bajo normativa peruana e internacional (RNE, NTP, MTC, ANA, AASHTO, ACI).
        </p>
      </div>
    </div>
  );
};
