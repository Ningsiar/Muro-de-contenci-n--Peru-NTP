import React, { useRef, useEffect, useState, useCallback } from 'react';
import { FullWallAnalysis } from '../../types';
import { ZoomIn, ZoomOut, Maximize2, Layers, Ruler, Eye, Download } from 'lucide-react';
import { CompanyLogo } from '../CompanyLogo/CompanyLogo';

interface CADCanvasProps {
  analysis: FullWallAnalysis;
  viewMode: 'geometry' | 'pressures' | 'reinforcement' | 'all';
  onViewModeChange?: (mode: 'geometry' | 'pressures' | 'reinforcement' | 'all') => void;
}

export const CADCanvas: React.FC<CADCanvasProps> = ({
  analysis,
  viewMode = 'all',
  onViewModeChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Viewport transforms (Pan & Zoom)
  const [scale, setScale] = useState<number>(75); // pixels per meter
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 180, y: 380 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Measurement Tool
  const [measureMode, setMeasureMode] = useState<boolean>(false);
  const [measurePoints, setMeasurePoints] = useState<{ x: number; y: number }[]>([]);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  // Layer toggles
  const [showDimensions, setShowDimensions] = useState<boolean>(true);
  const [showPressures, setShowPressures] = useState<boolean>(true);
  const [showRebars, setShowRebars] = useState<boolean>(true);
  const [showSoilHatch, setShowSoilHatch] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);

  // Fit to screen / Zoom extents
  const handleZoomExtents = useCallback(() => {
    if (!containerRef.current) return;
    const { width, height } = containerRef.current.getBoundingClientRect();
    const H = analysis.geometry.H;
    const B = analysis.geometry.B;
    
    // Fit drawing in center with padding
    const targetScale = Math.min((width * 0.55) / (B + 3.0), (height * 0.65) / (H + 1.5));
    const newScale = Math.max(30, Math.min(180, targetScale));
    setScale(newScale);

    // Center coordinates: footing at bottom center
    const centerX = width * 0.38;
    const centerY = height * 0.78;
    setPanOffset({ x: centerX, y: centerY });
  }, [analysis.geometry.H, analysis.geometry.B]);

  useEffect(() => {
    handleZoomExtents();
  }, [handleZoomExtents]);

  // World to Screen and Screen to World conversions
  const worldToScreen = useCallback((wx: number, wy: number) => {
    // wx: meters to right, wy: meters upward from footing base
    const sx = panOffset.x + wx * scale;
    const sy = panOffset.y - wy * scale;
    return { x: sx, y: sy };
  }, [panOffset, scale]);

  const screenToWorld = useCallback((sx: number, sy: number) => {
    const wx = (sx - panOffset.x) / scale;
    const wy = (panOffset.y - sy) / scale;
    return { x: wx, y: wy };
  }, [panOffset, scale]);

  // Handle Wheel Zoom
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.87;
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const newScale = Math.max(15, Math.min(400, scale * zoomFactor));
    
    // Zoom toward mouse pointer
    const newPanX = mouseX - (mouseX - panOffset.x) * (newScale / scale);
    const newPanY = mouseY - (mouseY - panOffset.y) * (newScale / scale);

    setScale(newScale);
    setPanOffset({ x: newPanX, y: newPanY });
  };

  // Mouse Handlers for Panning & Measuring
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (measureMode) {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      const worldP = screenToWorld(clickX, clickY);

      if (measurePoints.length === 0) {
        setMeasurePoints([worldP]);
      } else if (measurePoints.length === 1) {
        setMeasurePoints([measurePoints[0], worldP]);
      } else {
        setMeasurePoints([worldP]);
      }
      return;
    }

    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const currX = e.clientX - rect.left;
    const currY = e.clientY - rect.top;
    setMousePos(screenToWorld(currX, currY));

    if (isDragging) {
      setPanOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Export current canvas to PNG
  const handleExportPNG = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `Plano_Muro_NTP_${analysis.project.code || 'CAD'}.png`;
    a.click();
  };

  // Draw CAD Canvas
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

    // Dark CAD background (AutoCAD Model Space dark slate: #1c2128)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // 1. Grid
    if (showGrid) {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      const meterStep = scale >= 60 ? 1.0 : (scale >= 30 ? 2.0 : 5.0);
      const startW = screenToWorld(0, rect.height);
      const endW = screenToWorld(rect.width, 0);

      ctx.beginPath();
      for (let x = Math.floor(startW.x / meterStep) * meterStep; x <= endW.x; x += meterStep) {
        const p1 = worldToScreen(x, startW.y);
        const p2 = worldToScreen(x, endW.y);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      for (let y = Math.floor(startW.y / meterStep) * meterStep; y <= endW.y; y += meterStep) {
        const p1 = worldToScreen(startW.x, y);
        const p2 = worldToScreen(endW.x, y);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.stroke();

      // Axis Origin lines (X=0, Y=0)
      const origin = worldToScreen(0, 0);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, origin.y);
      ctx.lineTo(rect.width, origin.y);
      ctx.moveTo(origin.x, 0);
      ctx.lineTo(origin.x, rect.height);
      ctx.stroke();
    }

    const { geometry, earthPressures, stabilityStatic, structural, materials, soil, surcharge } = analysis;
    const H = geometry.H;
    const hz = geometry.h_z;
    const B = geometry.B;
    const b1 = geometry.b_1;
    const bb = geometry.b_b;
    const bc = geometry.b_c;
    const b2 = Math.max(0, B - b1 - bb);

    // Key points
    const p0 = worldToScreen(0, 0);                  // Toe bottom-left
    const p1 = worldToScreen(B, 0);                  // Heel bottom-right
    const p2 = worldToScreen(B, hz);                 // Heel top-right
    const p3 = worldToScreen(b1 + bb, hz);           // Stem base back
    const p4 = worldToScreen(b1 + (bb - bc) + bc, H);// Stem top back
    const p5 = worldToScreen(b1 + (bb - bc), H);     // Stem top front
    const p6 = worldToScreen(b1, hz);                // Stem base front
    const p7 = worldToScreen(0, hz);                 // Toe top-left

    // 2. Soil Hatch & Natural Ground Line
    if (showSoilHatch) {
      // Foundation Soil below footing
      ctx.fillStyle = 'rgba(71, 85, 105, 0.25)';
      const fBaseLeft = worldToScreen(-3, -2);
      const fBaseRight = worldToScreen(B + 4, 0);
      ctx.fillRect(fBaseLeft.x, p0.y, fBaseRight.x - fBaseLeft.x, fBaseLeft.y - p0.y);

      // Backfill Soil behind wall
      ctx.fillStyle = 'rgba(180, 83, 9, 0.15)';
      ctx.beginPath();
      ctx.moveTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      const backfillEnd = worldToScreen(B + 4.5, H + 4.5 * Math.tan(geometry.beta * (Math.PI / 180)));
      ctx.lineTo(backfillEnd.x, backfillEnd.y);
      const heelBottomFar = worldToScreen(B + 4.5, hz);
      ctx.lineTo(heelBottomFar.x, heelBottomFar.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.closePath();
      ctx.fill();

      // Front Soil (Df)
      if (geometry.D_f > 0) {
        ctx.fillStyle = 'rgba(100, 116, 139, 0.2)';
        const frontSoilFar = worldToScreen(-2.5, geometry.D_f);
        const toeSoilFront = worldToScreen(b1, geometry.D_f);
        ctx.beginPath();
        ctx.moveTo(frontSoilFar.x, frontSoilFar.y);
        ctx.lineTo(toeSoilFront.x, toeSoilFront.y);
        ctx.lineTo(p6.x, p6.y);
        ctx.lineTo(p7.x, p7.y);
        ctx.lineTo(p0.x, p0.y);
        const frontBottomFar = worldToScreen(-2.5, 0);
        ctx.lineTo(frontBottomFar.x, frontBottomFar.y);
        ctx.closePath();
        ctx.fill();
      }

      // Ground Surface Lines
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 3]);
      // Front Ground
      const fg1 = worldToScreen(-2.5, geometry.D_f);
      const fg2 = worldToScreen(0, geometry.D_f);
      ctx.beginPath();
      ctx.moveTo(fg1.x, fg1.y);
      ctx.lineTo(fg2.x, fg2.y);
      ctx.stroke();

      // Backfill Ground (Slope beta)
      const bg1 = worldToScreen(b1 + bb, H);
      const bg2 = worldToScreen(B + 4.0, H + 4.0 * Math.tan(geometry.beta * (Math.PI / 180)));
      ctx.beginPath();
      ctx.moveTo(bg1.x, bg1.y);
      ctx.lineTo(bg2.x, bg2.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 3. Concrete Wall Body (Filled + Hatch + Crisp Outline)
    ctx.fillStyle = '#334155'; // Concrete Slate
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);

    // If key / dentellón exists
    if (geometry.hasKey && geometry.h_k > 0) {
      const pk1 = worldToScreen(geometry.x_k, 0);
      const pk2 = worldToScreen(geometry.x_k, -geometry.h_k);
      const pk3 = worldToScreen(geometry.x_k + geometry.b_k, -geometry.h_k);
      const pk4 = worldToScreen(geometry.x_k + geometry.b_k, 0);
      ctx.lineTo(pk1.x, pk1.y);
      ctx.lineTo(pk2.x, pk2.y);
      ctx.lineTo(pk3.x, pk3.y);
      ctx.lineTo(pk4.x, pk4.y);
    }

    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.lineTo(p4.x, p4.y);
    ctx.lineTo(p5.x, p5.y);
    ctx.lineTo(p6.x, p6.y);
    ctx.lineTo(p7.x, p7.y);
    ctx.closePath();
    ctx.fill();

    // Concrete Outline
    ctx.strokeStyle = '#38bdf8'; // Cyan AutoCAD
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 4. Reinforcement Steel Bars
    if (showRebars && (viewMode === 'reinforcement' || viewMode === 'all')) {
      const r_stem = (materials.cover_stem || 5) / 100;
      const r_foot = (materials.cover_footing || 7.5) / 100;
      const r_top = 0.05; // 5cm top cover at crown

      const h_stem = H - hz;

      // Helper function: get X coordinates of front and back stem faces at any elevation y
      const getStemX = (y: number) => {
        const clampedY = Math.max(hz, Math.min(H, y));
        const eta = h_stem > 0 ? (clampedY - hz) / h_stem : 0;
        const xFront = b1 + eta * (bb - bc);
        const xBack = b1 + bb;
        return { xFront, xBack };
      };

      // 4.1 Vertical Main Steel (Stem Back / Trasdós) - Red
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      const vStemX_top = getStemX(H - r_top).xBack - r_stem;
      const vStemX_base = getStemX(hz).xBack - r_stem;
      const vTop = worldToScreen(vStemX_top, H - r_top);
      const vStemBase = worldToScreen(vStemX_base, hz);
      const vBot = worldToScreen(vStemX_base, r_foot);
      const vHookX = Math.min(B - r_foot, vStemX_base + 0.35);
      const vHook = worldToScreen(vHookX, r_foot);

      ctx.beginPath();
      ctx.moveTo(vTop.x, vTop.y);
      ctx.lineTo(vStemBase.x, vStemBase.y);
      ctx.lineTo(vBot.x, vBot.y);
      ctx.lineTo(vHook.x, vHook.y);
      ctx.stroke();

      // 4.2 Stem Cutoff / Bastón (Lower half) - Amber
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.5;
      const vCutX_base = vStemX_base - 0.025;
      const cutoffH = Math.min(H - r_top - 0.15, hz + h_stem / 2 + (structural.developmentLengthCm / 100));
      const vCutX_top = getStemX(cutoffH).xBack - r_stem - 0.025;
      const cTop = worldToScreen(vCutX_top, cutoffH);
      const cStemBase = worldToScreen(vCutX_base, hz);
      const cBot = worldToScreen(vCutX_base, r_foot);
      const cHook = worldToScreen(Math.min(B - r_foot - 0.05, vCutX_base + 0.30), r_foot);

      ctx.beginPath();
      ctx.moveTo(cTop.x, cTop.y);
      ctx.lineTo(cStemBase.x, cStemBase.y);
      ctx.lineTo(cBot.x, cBot.y);
      ctx.lineTo(cHook.x, cHook.y);
      ctx.stroke();

      // 4.3 Vertical Front Face Rebar (Stem Front / Cara Vista - Intradós) - Orange-Red
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.5;
      const vFrontX_top = getStemX(H - r_top).xFront + r_stem;
      const vFrontX_base = getStemX(hz).xFront + r_stem;
      const vFrontTop = worldToScreen(vFrontX_top, H - r_top);
      const vFrontStemBase = worldToScreen(vFrontX_base, hz);
      const vFrontBot = worldToScreen(vFrontX_base, r_foot);
      const vFrontHookX = Math.max(r_foot + 0.05, vFrontX_base - 0.35);
      const vFrontHook = worldToScreen(vFrontHookX, r_foot);

      ctx.beginPath();
      ctx.moveTo(vFrontTop.x, vFrontTop.y);
      ctx.lineTo(vFrontStemBase.x, vFrontStemBase.y);
      ctx.lineTo(vFrontBot.x, vFrontBot.y);
      ctx.lineTo(vFrontHook.x, vFrontHook.y);
      ctx.stroke();

      // 4.4 Top Crown U-Stirrup / Cap Tie
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(vFrontTop.x, vFrontTop.y);
      ctx.lineTo(vTop.x, vTop.y);
      ctx.stroke();

      // 4.5 Toe Bottom Rebar - Blue
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 3;
      const toeStart = worldToScreen(r_foot, hz - r_foot);
      const toeBend = worldToScreen(r_foot, r_foot);
      const toeEnd = worldToScreen(b1 + bb * 0.8, r_foot);

      ctx.beginPath();
      ctx.moveTo(toeStart.x, toeStart.y);
      ctx.lineTo(toeBend.x, toeBend.y);
      ctx.lineTo(toeEnd.x, toeEnd.y);
      ctx.stroke();

      // 4.6 Heel Top Rebar - Emerald Green
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      const heelStart = worldToScreen(b1 + 0.1, hz - r_foot);
      const heelBend = worldToScreen(B - r_foot, hz - r_foot);
      const heelEnd = worldToScreen(B - r_foot, r_foot + 0.05);

      ctx.beginPath();
      ctx.moveTo(heelStart.x, heelStart.y);
      ctx.lineTo(heelBend.x, heelBend.y);
      ctx.lineTo(heelEnd.x, heelEnd.y);
      ctx.stroke();

      // 4.7 Key / Dentellón Reinforcement (if enabled)
      if (geometry.hasKey && geometry.h_k > 0) {
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2.5;
        const xk = geometry.x_k;
        const bk = geometry.b_k;
        const hk = geometry.h_k;
        const keyTopL = worldToScreen(xk + r_foot, hz - r_foot);
        const keyBotL = worldToScreen(xk + r_foot, -hk + r_foot);
        const keyBotR = worldToScreen(xk + bk - r_foot, -hk + r_foot);
        const keyTopR = worldToScreen(xk + bk - r_foot, hz - r_foot);

        ctx.beginPath();
        ctx.moveTo(keyTopL.x, keyTopL.y);
        ctx.lineTo(keyBotL.x, keyBotL.y);
        ctx.lineTo(keyBotR.x, keyBotR.y);
        ctx.lineTo(keyTopR.x, keyTopR.y);
        ctx.stroke();
      }

      // 4.8 Temperature & Shrinkage Steel Dots (Horizontal dots strictly inside stem core) - Purple
      ctx.fillStyle = '#c084fc';
      const numTempDots = Math.max(3, Math.floor((H - hz - 0.20) / 0.25));
      for (let i = 1; i <= numTempDots; i++) {
        const yDot = hz + 0.10 + i * ((H - hz - 0.25) / (numTempDots + 1));
        const { xFront, xBack } = getStemX(yDot);

        // Earth face dot (inside main steel)
        const ptEarth = worldToScreen(xBack - r_stem - 0.02, yDot);
        ctx.beginPath();
        ctx.arc(ptEarth.x, ptEarth.y, 3, 0, Math.PI * 2);
        ctx.fill();

        // Exposed face dot (inside front steel)
        const ptExposed = worldToScreen(xFront + r_stem + 0.02, yDot);
        ctx.beginPath();
        ctx.arc(ptExposed.x, ptExposed.y, 3, 0, Math.PI * 2);
        ctx.fill();

        // Intermediate Tie every other layer
        if (i % 2 === 0) {
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.4)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ptExposed.x, ptExposed.y);
          ctx.lineTo(ptEarth.x, ptEarth.y);
          ctx.stroke();
        }
      }

      // Footing Distribution Steel Dots
      const numFootingToeDots = Math.max(2, Math.floor((b1 - 2 * r_foot) / 0.25));
      for (let i = 1; i <= numFootingToeDots; i++) {
        const xFootDot = r_foot + i * 0.25;
        if (xFootDot < b1) {
          const pt = worldToScreen(xFootDot, r_foot + 0.02);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const numFootingHeelDots = Math.max(2, Math.floor((B - b1 - bb - 2 * r_foot) / 0.25));
      for (let i = 1; i <= numFootingHeelDots; i++) {
        const xHeelDot = b1 + bb + i * 0.25;
        if (xHeelDot < B - r_foot) {
          const pt = worldToScreen(xHeelDot, hz - r_foot - 0.02);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Rebar Callout Tags
      ctx.font = '11px monospace';
      ctx.fillStyle = '#f87171';
      const tagStem = worldToScreen(vStemX_base + 0.15, H * 0.65);
      ctx.fillText(`As trasdós: ${structural.stemDesign.barSelected} @ ${structural.stemDesign.spacingCm}cm`, tagStem.x, tagStem.y);

      ctx.fillStyle = '#fb923c';
      const tagFront = worldToScreen(getStemX(H * 0.45).xFront - 0.1, H * 0.45);
      ctx.fillText(`As intradós: ${structural.stemTempVertExposed?.barSelected || 'Ø 3/8"'} @ ${structural.stemTempVertExposed?.spacingCm || 25}cm`, tagFront.x - 170, tagFront.y);

      ctx.fillStyle = '#34d399';
      const tagHeel = worldToScreen(B - b2 * 0.6, hz + 0.2);
      ctx.fillText(`As talón: ${structural.heelDesign.barSelected} @ ${structural.heelDesign.spacingCm}cm`, tagHeel.x, tagHeel.y);

      ctx.fillStyle = '#93c5fd';
      const tagToe = worldToScreen(0.1, -0.35);
      ctx.fillText(`As pie: ${structural.toeDesign.barSelected} @ ${structural.toeDesign.spacingCm}cm`, tagToe.x, tagToe.y);
    }

    // 5. Earth Pressures & Soil Contact Diagrams
    if (showPressures && (viewMode === 'pressures' || viewMode === 'all')) {
      // 5.1 Active Soil Earth Pressure Triangle (Orange)
      ctx.strokeStyle = '#f97316';
      ctx.fillStyle = 'rgba(249, 115, 22, 0.2)';
      ctx.lineWidth = 1.5;

      const paMaxM = (earthPressures.Ka * soil.gamma_s * H);
      const paScale = 0.5; // visual scale
      const paTop = worldToScreen(b1 + bb, H);
      const paBot = worldToScreen(b1 + bb, 0);
      const paOffset = worldToScreen(b1 + bb + paMaxM * paScale, 0);

      ctx.beginPath();
      ctx.moveTo(paTop.x, paTop.y);
      ctx.lineTo(paBot.x, paBot.y);
      ctx.lineTo(paOffset.x, paOffset.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pressure Arrows
      for (let y = H * 0.2; y <= H; y += H * 0.2) {
        const pStem = worldToScreen(b1 + bb, y);
        const pLen = ((H - y) / H) * paMaxM * paScale;
        const pArr = worldToScreen(b1 + bb + pLen, y);
        
        ctx.beginPath();
        ctx.moveTo(pArr.x, pArr.y);
        ctx.lineTo(pStem.x, pStem.y);
        ctx.stroke();
      }

      ctx.font = 'bold 11px sans-serif';
      ctx.fillStyle = '#fb923c';
      const paText = worldToScreen(b1 + bb + paMaxM * paScale + 0.2, H * 0.33);
      ctx.fillText(`Pa = ${earthPressures.P_active_static.toFixed(2)} tn/m (@ H/3)`, paText.x, paText.y);

      // 5.2 Surcharge Rectangular Pressure (Yellow)
      if (surcharge.q_uniform > 0) {
        ctx.strokeStyle = '#eab308';
        ctx.fillStyle = 'rgba(234, 179, 8, 0.15)';
        const pqM = earthPressures.Ka * surcharge.q_uniform;
        const pqTop = worldToScreen(b1 + bb + paMaxM * paScale + 0.1, H);
        const pqBot = worldToScreen(b1 + bb + paMaxM * paScale + 0.1, 0);
        const pqTopFar = worldToScreen(b1 + bb + paMaxM * paScale + 0.1 + pqM * paScale, H);
        const pqBotFar = worldToScreen(b1 + bb + paMaxM * paScale + 0.1 + pqM * paScale, 0);

        ctx.beginPath();
        ctx.moveTo(pqTop.x, pqTop.y);
        ctx.lineTo(pqBot.x, pqBot.y);
        ctx.lineTo(pqBotFar.x, pqBotFar.y);
        ctx.lineTo(pqTopFar.x, pqTopFar.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fde047';
        ctx.fillText(`Pq = ${earthPressures.P_surcharge.toFixed(2)} tn/m`, pqTopFar.x + 5, (pqTop.y + pqBot.y) / 2);
      }

      // 5.3 Seismic Dynamic Force (Red/Pink arrow at 0.6H)
      if (earthPressures.P_seismic_dynamic > 0) {
        const ySeis = 0.6 * H;
        const ptSeisStem = worldToScreen(b1 + bb, ySeis);
        const ptSeisArr = worldToScreen(b1 + bb + 1.2, ySeis);

        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ptSeisArr.x, ptSeisArr.y);
        ctx.lineTo(ptSeisStem.x, ptSeisStem.y);
        ctx.stroke();

        ctx.fillStyle = '#f472b6';
        ctx.fillText(`ΔPae (Sismo E.030) = ${earthPressures.P_seismic_dynamic.toFixed(2)} tn/m`, ptSeisArr.x + 8, ptSeisArr.y - 4);
      }

      // 5.4 Contact Ground Pressure Trapezoid / Triangle at Footing Base (Magenta/Violet)
      const qScale = 0.035; // visual height per tn/m2
      const qToeHeight = stabilityStatic.q_toe * qScale;
      const qHeelHeight = Math.max(0, stabilityStatic.q_heel) * qScale;

      const qToePt = worldToScreen(0, -qToeHeight);
      const qHeelPt = worldToScreen(B, -qHeelHeight);

      ctx.fillStyle = 'rgba(168, 85, 247, 0.2)';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(qHeelPt.x, qHeelPt.y);
      ctx.lineTo(qToePt.x, qToePt.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Contact Pressure Labels
      ctx.fillStyle = '#e9d5ff';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`q_pie = ${stabilityStatic.q_toe.toFixed(2)} tn/m²`, qToePt.x, qToePt.y + 16);
      ctx.fillText(`q_talón = ${stabilityStatic.q_heel.toFixed(2)} tn/m²`, qHeelPt.x - 70, qHeelPt.y + 16);

      // Resultant Force Vector (Downward Green Arrow)
      const xR = stabilityStatic.x_resultant;
      const rTop = worldToScreen(xR, 0.8);
      const rBot = worldToScreen(xR, 0);
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rTop.x, rTop.y);
      ctx.lineTo(rBot.x, rBot.y);
      ctx.stroke();

      // Arrow head
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(rBot.x, rBot.y);
      ctx.lineTo(rBot.x - 5, rBot.y - 10);
      ctx.lineTo(rBot.x + 5, rBot.y - 10);
      ctx.closePath();
      ctx.fill();

      ctx.fillText(`R = ${stabilityStatic.sumVerticalForces.toFixed(1)} tn (e = ${stabilityStatic.eccentricity.toFixed(2)}m)`, rTop.x - 45, rTop.y - 6);
    }

    // 6. Dimension Lines (Cotas CAD)
    if (showDimensions && (viewMode === 'geometry' || viewMode === 'all')) {
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.font = '11px sans-serif';

      const drawDimensionV = (xDim: number, y1: number, y2: number, label: string) => {
        const pA = worldToScreen(xDim, y1);
        const pB = worldToScreen(xDim, y2);
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
        // ticks
        ctx.moveTo(pA.x - 4, pA.y);
        ctx.lineTo(pA.x + 4, pA.y);
        ctx.moveTo(pB.x - 4, pB.y);
        ctx.lineTo(pB.x + 4, pB.y);
        ctx.stroke();

        ctx.save();
        ctx.translate(pA.x - 8, (pA.y + pB.y) / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillText(label, 0, 0);
        ctx.restore();
      };

      const drawDimensionH = (yDim: number, x1: number, x2: number, label: string) => {
        const pA = worldToScreen(x1, yDim);
        const pB = worldToScreen(x2, yDim);
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
        // ticks
        ctx.moveTo(pA.x, pA.y - 4);
        ctx.lineTo(pA.x, pA.y + 4);
        ctx.moveTo(pB.x, pB.y - 4);
        ctx.lineTo(pB.x, pB.y + 4);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillText(label, (pA.x + pB.x) / 2, pA.y + 14);
      };

      // Total Height H
      drawDimensionV(-0.7, 0, H, `H = ${H.toFixed(2)} m`);
      // Footing thickness hz
      drawDimensionV(B + 0.6, 0, hz, `hz = ${hz.toFixed(2)} m`);
      // Base Width B
      drawDimensionH(-0.8, 0, B, `B = ${B.toFixed(2)} m`);
      // Toe width b1
      drawDimensionH(hz + 0.35, 0, b1, `Puntera = ${b1.toFixed(2)} m`);
      // Crown width bc
      drawDimensionH(H + 0.4, b1 + (bb - bc), b1 + bb, `Corona = ${bc.toFixed(2)} m`);
      // Heel width b2
      drawDimensionH(hz + 0.35, b1 + bb, B, `Talón = ${b2.toFixed(2)} m`);
    }

    // 7. Measurement Tool Dynamic Rendering
    if (measureMode && measurePoints.length > 0) {
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);

      const pt1Screen = worldToScreen(measurePoints[0].x, measurePoints[0].y);
      const pt2World = measurePoints.length === 2 ? measurePoints[1] : (mousePos || measurePoints[0]);
      const pt2Screen = worldToScreen(pt2World.x, pt2World.y);

      ctx.beginPath();
      ctx.moveTo(pt1Screen.x, pt1Screen.y);
      ctx.lineTo(pt2Screen.x, pt2Screen.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Calculate distance in meters
      const dx = pt2World.x - measurePoints[0].x;
      const dy = pt2World.y - measurePoints[0].y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      ctx.fillStyle = '#ffe4e6';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`Distancia: ${dist.toFixed(3)} m (ΔX: ${dx.toFixed(2)}m, ΔY: ${dy.toFixed(2)}m)`, (pt1Screen.x + pt2Screen.x) / 2 + 10, (pt1Screen.y + pt2Screen.y) / 2 - 10);
    }
  }, [
    scale,
    panOffset,
    showGrid,
    showDimensions,
    showPressures,
    showRebars,
    showSoilHatch,
    viewMode,
    measureMode,
    measurePoints,
    mousePos,
    analysis,
    worldToScreen,
    screenToWorld,
  ]);

  return (
    <div ref={containerRef} className="relative w-full h-full flex flex-col bg-slate-950 overflow-hidden select-none">
      {/* CAD Overlay Toolbar */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* View Mode Pills */}
        <div className="flex items-center bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-lg p-1 shadow-lg pointer-events-auto">
          <button
            onClick={() => onViewModeChange?.('all')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition ${
              viewMode === 'all'
                ? 'bg-sky-600 text-white shadow'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Vista Completa
          </button>
          <button
            onClick={() => onViewModeChange?.('geometry')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition ${
              viewMode === 'geometry'
                ? 'bg-sky-600 text-white shadow'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Geometría & Cotas
          </button>
          <button
            onClick={() => onViewModeChange?.('reinforcement')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition ${
              viewMode === 'reinforcement'
                ? 'bg-sky-600 text-white shadow'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Armaduras E.060
          </button>
          <button
            onClick={() => onViewModeChange?.('pressures')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition ${
              viewMode === 'pressures'
                ? 'bg-sky-600 text-white shadow'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            Empujes & Esfuerzos
          </button>
        </div>

        {/* CAD Actions (Zoom, Measure, Layers, Export) */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-lg p-1 shadow-lg pointer-events-auto">
          <button
            onClick={() => setScale(s => Math.min(350, s * 1.2))}
            title="Acercar (Zoom In)"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setScale(s => Math.max(20, s * 0.83))}
            title="Alejar (Zoom Out)"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomExtents}
            title="Encuadrar Plano (Zoom Extents)"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          <div className="w-px h-4 bg-slate-700 mx-0.5" />

          <button
            onClick={() => {
              setMeasureMode(m => !m);
              setMeasurePoints([]);
            }}
            title="Herramienta Huincha / Medir Distancia"
            className={`p-1.5 rounded transition ${
              measureMode
                ? 'bg-rose-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Ruler className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowDimensions(v => !v)}
            title="Alternar Cotas"
            className={`px-2 py-1 text-xs rounded transition ${
              showDimensions ? 'text-sky-400 bg-sky-950/50' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            Cotas
          </button>

          <button
            onClick={() => setShowPressures(v => !v)}
            title="Alternar Presiones"
            className={`px-2 py-1 text-xs rounded transition ${
              showPressures ? 'text-orange-400 bg-orange-950/50' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            Empujes
          </button>

          <button
            onClick={() => setShowRebars(v => !v)}
            title="Alternar Armaduras"
            className={`px-2 py-1 text-xs rounded transition ${
              showRebars ? 'text-emerald-400 bg-emerald-950/50' : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            Fierros
          </button>

          <div className="w-px h-4 bg-slate-700 mx-0.5" />

          <button
            onClick={handleExportPNG}
            title="Exportar Captura CAD en PNG de Alta Resolución"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition flex items-center gap-1 text-xs"
          >
            <Download className="w-4 h-4 text-sky-400" />
            <span>PNG</span>
          </button>
        </div>
      </div>

      {/* Main CAD Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        className={`w-full h-full ${measureMode ? 'cursor-crosshair' : isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      />

      {/* Technical CAD Drawing Title Block (Membrete de Plano) */}
      <div className="absolute bottom-10 right-3 z-10 hidden sm:flex items-center gap-2.5 p-2 bg-slate-950/95 backdrop-blur border border-slate-700/80 rounded-xl shadow-xl pointer-events-auto">
        <CompanyLogo variant="cad-seal" />
        <div className="pl-2 border-l border-slate-800 text-[8.5px] text-slate-400 font-mono flex flex-col justify-center">
          <span>{analysis.project.name || 'Muro de Contención C°A°'}</span>
          <span className="text-slate-300">Escala: 1:50 • RNE NTP</span>
        </div>
      </div>

      {/* CAD Status Bar Overlay */}
      <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[11px] text-slate-400 font-mono pointer-events-none">
        <div className="bg-slate-900/80 px-2 py-1 rounded border border-slate-800">
          Escala: {scale.toFixed(1)} px/m | Coords: X={mousePos ? mousePos.x.toFixed(2) : '0.00'}m, Y={mousePos ? mousePos.y.toFixed(2) : '0.00'}m
        </div>
        <div className="bg-slate-900/80 px-2 py-1 rounded border border-slate-800 flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-400 inline-block" />
            NTP E.060
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            NTP E.050
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-pink-400 inline-block" />
            NTP E.030 M-O
          </span>
        </div>
      </div>
    </div>
  );
};
