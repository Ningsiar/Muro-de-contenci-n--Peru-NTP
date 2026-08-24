import React, { useRef, useEffect, useState } from 'react';
import { FullWallAnalysis } from '../../types';
import { RotateCw, ZoomIn, ZoomOut, Eye, Layers } from 'lucide-react';

interface CAD3DViewerProps {
  analysis: FullWallAnalysis;
}

export const CAD3DViewer: React.FC<CAD3DViewerProps> = ({ analysis }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rotX, setRotX] = useState<number>(25); // deg
  const [rotY, setRotY] = useState<number>(-35); // deg
  const [zoom, setZoom] = useState<number>(1.0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showRebarCage, setShowRebarCage] = useState<boolean>(true);
  const [wallLength3D, setWallLength3D] = useState<number>(6.0); // 6 meters segment

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setRotY(r => r + dx * 0.5);
    setRotX(r => Math.max(-60, Math.min(60, r - dy * 0.5)));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, rect.width, rect.height);

    const { geometry, structural } = analysis;
    const H = geometry.H;
    const hz = geometry.h_z;
    const B = geometry.B;
    const b1 = geometry.b_1;
    const bb = geometry.b_b;
    const bc = geometry.b_c;
    const L = wallLength3D; // length along Z axis

    // 3D projection math
    const cx = rect.width / 2;
    const cy = rect.height / 2 + 60;
    const baseScale = Math.min(rect.width / (B + L * 0.7 + 3), rect.height / (H + 3)) * 40 * zoom;

    const radX = (rotX * Math.PI) / 180;
    const radY = (rotY * Math.PI) / 180;

    const project3D = (x: number, y: number, z: number) => {
      // Center the model around (B/2, H/2, L/2)
      const x0 = x - B / 2;
      const y0 = y - H / 2;
      const z0 = z - L / 2;

      // Rotate around Y
      const x1 = x0 * Math.cos(radY) + z0 * Math.sin(radY);
      const y1 = y0;
      const z1 = -x0 * Math.sin(radY) + z0 * Math.cos(radY);

      // Rotate around X
      const x2 = x1;
      const y2 = y1 * Math.cos(radX) - z1 * Math.sin(radX);
      const z2 = y1 * Math.sin(radX) + z1 * Math.cos(radX);

      // Orthographic/weak perspective projection
      const px = cx + x2 * baseScale;
      const py = cy - y2 * baseScale;
      return { x: px, y: py, z: z2 };
    };

    // Draw Ground Grid in 3D
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = -2; x <= B + 4; x += 1) {
      const pA = project3D(x, 0, -2);
      const pB = project3D(x, 0, L + 2);
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
    }
    for (let z = -2; z <= L + 2; z += 1) {
      const pA = project3D(-2, 0, z);
      const pB = project3D(B + 4, 0, z);
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
    }

    // 2D Profile Points at Z = zVal
    const getProfileAtZ = (z: number) => {
      return [
        project3D(0, 0, z),                  // 0: Toe bottom-left
        project3D(B, 0, z),                  // 1: Heel bottom-right
        project3D(B, hz, z),                 // 2: Heel top-right
        project3D(b1 + bb, hz, z),           // 3: Stem base back
        project3D(b1 + (bb - bc) + bc, H, z),// 4: Stem top back
        project3D(b1 + (bb - bc), H, z),     // 5: Stem top front
        project3D(b1, hz, z),                // 6: Stem base front
        project3D(0, hz, z),                 // 7: Toe top-left
      ];
    };

    const prof0 = getProfileAtZ(0);
    const profL = getProfileAtZ(L);

    // 3D Faces Rendering with light shading
    const drawFace = (pts: { x: number; y: number }[], fillColor: string, strokeColor: string = '#38bdf8') => {
      ctx.fillStyle = fillColor;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    // 1. Top Crown Face
    drawFace([prof0[5], prof0[4], profL[4], profL[5]], 'rgba(51, 65, 85, 0.95)');

    // 2. Front Stem Face (Battered or vertical)
    drawFace([prof0[6], prof0[5], profL[5], profL[6]], 'rgba(71, 85, 105, 0.85)');

    // 3. Back Stem Face (Earth side)
    drawFace([prof0[3], prof0[4], profL[4], profL[3]], 'rgba(30, 41, 59, 0.9)');

    // 4. Toe Top Face
    drawFace([prof0[7], prof0[6], profL[6], profL[7]], 'rgba(71, 85, 105, 0.9)');

    // 5. Heel Top Face
    drawFace([prof0[2], prof0[3], profL[3], profL[2]], 'rgba(51, 65, 85, 0.85)');

    // 6. Front Profile Face (Z = 0)
    drawFace(prof0, 'rgba(100, 116, 139, 0.95)');

    // 7. Back Profile Face (Z = L)
    drawFace(profL, 'rgba(51, 65, 85, 0.6)');

    // 8. Footing Edge Front
    drawFace([prof0[0], prof0[7], profL[7], profL[0]], 'rgba(71, 85, 105, 0.95)');

    // 3D Rebar Cage if enabled
    if (showRebarCage) {
      const rebarSpacingZ = 0.50; // visual spacing along wall
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;

      for (let z = 0.25; z < L; z += rebarSpacingZ) {
        // Vertical stem bar
        const pTop = project3D(b1 + bb - 0.05, H - 0.05, z);
        const pBot = project3D(b1 + bb - 0.05, 0.08, z);
        const pHook = project3D(b1 + bb + 0.35, 0.08, z);
        ctx.beginPath();
        ctx.moveTo(pTop.x, pTop.y);
        ctx.lineTo(pBot.x, pBot.y);
        ctx.lineTo(pHook.x, pHook.y);
        ctx.stroke();

        // Toe bar
        ctx.strokeStyle = '#60a5fa';
        const pToeStart = project3D(0.08, hz - 0.08, z);
        const pToeBend = project3D(0.08, 0.08, z);
        const pToeEnd = project3D(b1 + bb * 0.7, 0.08, z);
        ctx.beginPath();
        ctx.moveTo(pToeStart.x, pToeStart.y);
        ctx.lineTo(pToeBend.x, pToeBend.y);
        ctx.lineTo(pToeEnd.x, pToeEnd.y);
        ctx.stroke();

        // Heel bar
        ctx.strokeStyle = '#10b981';
        const pHeelStart = project3D(b1 + 0.1, hz - 0.08, z);
        const pHeelBend = project3D(B - 0.08, hz - 0.08, z);
        const pHeelEnd = project3D(B - 0.08, 0.08, z);
        ctx.beginPath();
        ctx.moveTo(pHeelStart.x, pHeelStart.y);
        ctx.lineTo(pHeelBend.x, pHeelBend.y);
        ctx.lineTo(pHeelEnd.x, pHeelEnd.y);
        ctx.stroke();
      }

      // Longitudinal distribution bars (lines along Z)
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.5;
      for (let y = hz + 0.5; y < H; y += 0.6) {
        const pZ1 = project3D(b1 + bb - 0.06, y, 0.1);
        const pZ2 = project3D(b1 + bb - 0.06, y, L - 0.1);
        ctx.beginPath();
        ctx.moveTo(pZ1.x, pZ1.y);
        ctx.lineTo(pZ2.x, pZ2.y);
        ctx.stroke();
      }
    }
  }, [analysis, rotX, rotY, zoom, showRebarCage, wallLength3D]);

  return (
    <div className="relative w-full h-full flex flex-col bg-slate-950 overflow-hidden select-none">
      {/* Top 3D controls */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between pointer-events-none">
        <div className="bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-lg px-3 py-1.5 shadow-lg text-xs text-slate-300 font-medium pointer-events-auto">
          Visor Isométrico 3D (Arrastre con el mouse para rotar)
        </div>

        <div className="flex items-center gap-1.5 bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-lg p-1 shadow-lg pointer-events-auto">
          <button
            onClick={() => setZoom(z => Math.min(2.5, z * 1.2))}
            title="Acercar 3D"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom(z => Math.max(0.4, z * 0.83))}
            title="Alejar 3D"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setRotX(25);
              setRotY(-35);
              setZoom(1.0);
            }}
            title="Restablecer Vista Isométrica"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-slate-700 mx-0.5" />
          <button
            onClick={() => setShowRebarCage(v => !v)}
            title="Alternar Malla de Acero 3D"
            className={`px-2 py-1 text-xs rounded transition ${
              showRebarCage ? 'text-emerald-400 bg-emerald-950/50' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            Enfierrado 3D
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      <div className="absolute bottom-2 left-3 text-[11px] text-slate-400 font-mono bg-slate-900/80 px-2 py-1 rounded border border-slate-800 pointer-events-none">
        Rotación: X={rotX.toFixed(0)}°, Y={rotY.toFixed(0)}° | Módulo 3D L={wallLength3D}m
      </div>
    </div>
  );
};
