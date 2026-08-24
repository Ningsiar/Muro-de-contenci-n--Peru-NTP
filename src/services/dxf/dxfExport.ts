import { FullWallAnalysis } from '../../types';

export function generateWallDXF(analysis: FullWallAnalysis): string {
  const { geometry, structural, stabilityStatic, soil, materials, project } = analysis;
  const H = geometry.H;
  const hz = geometry.h_z;
  const h_stem = H - hz;
  const B = geometry.B;
  const b1 = geometry.b_1;
  const bb = geometry.b_b;
  const bc = geometry.b_c;
  const b2 = Math.max(0, B - b1 - bb);

  // Coordinate references in meters:
  // Origin (0,0) at bottom-left corner of footing (Toe bottom)
  const p0 = [0, 0];                  // Toe bottom-left
  const p1 = [B, 0];                  // Heel bottom-right
  const p2 = [B, hz];                 // Heel top-right
  const p3 = [b1 + bb, hz];           // Stem base back
  const p4 = [b1 + (bb - bc) + bc, H];// Stem top back
  const p5 = [b1 + (bb - bc), H];     // Stem top front
  const p6 = [b1, hz];                // Stem base front
  const p7 = [0, hz];                 // Toe top-left

  const lines: string[] = [];

  // DXF Header
  lines.push('0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '0', 'ENDSEC');

  // DXF Tables (Layers)
  lines.push(
    '0', 'SECTION',
    '2', 'TABLES',
    '0', 'TABLE',
    '2', 'LAYER',
    '70', '6',
    
    '0', 'LAYER', '2', 'MURO_CONCRETO', '70', '0', '62', '7', '6', 'CONTINUOUS',
    '0', 'LAYER', '2', 'MURO_COTAS', '70', '0', '62', '4', '6', 'CONTINUOUS',
    '0', 'LAYER', '2', 'MURO_ARMADURA_PPAL', '70', '0', '62', '1', '6', 'CONTINUOUS',
    '0', 'LAYER', '2', 'MURO_ARMADURA_SEC', '70', '0', '62', '6', 'CONTINUOUS',
    '0', 'LAYER', '2', 'MURO_SUELO', '70', '0', '62', '2', '6', 'DASHED',
    '0', 'LAYER', '2', 'MURO_TEXTOS', '70', '0', '62', '3', '6', 'CONTINUOUS',
    
    '0', 'ENDTAB',
    '0', 'ENDSEC'
  );

  // DXF Entities
  lines.push('0', 'SECTION', '2', 'ENTITIES');

  // Helper to add line
  const addLine = (x1: number, y1: number, x2: number, y2: number, layer: string) => {
    lines.push(
      '0', 'LINE',
      '8', layer,
      '10', x1.toFixed(4),
      '20', y1.toFixed(4),
      '30', '0.0',
      '11', x2.toFixed(4),
      '21', y2.toFixed(4),
      '31', '0.0'
    );
  };

  // Helper to add text
  const addText = (text: string, x: number, y: number, height: number, layer: string, rot: number = 0) => {
    lines.push(
      '0', 'TEXT',
      '8', layer,
      '10', x.toFixed(4),
      '20', y.toFixed(4),
      '30', '0.0',
      '40', height.toFixed(4),
      '1', text,
      '50', rot.toFixed(2)
    );
  };

  // 1. Concrete Outline
  addLine(p0[0], p0[1], p1[0], p1[1], 'MURO_CONCRETO');
  addLine(p1[0], p1[1], p2[0], p2[1], 'MURO_CONCRETO');
  addLine(p2[0], p2[1], p3[0], p3[1], 'MURO_CONCRETO');
  addLine(p3[0], p3[1], p4[0], p4[1], 'MURO_CONCRETO');
  addLine(p4[0], p4[1], p5[0], p5[1], 'MURO_CONCRETO');
  addLine(p5[0], p5[1], p6[0], p6[1], 'MURO_CONCRETO');
  addLine(p6[0], p6[1], p7[0], p7[1], 'MURO_CONCRETO');
  addLine(p7[0], p7[1], p0[0], p0[1], 'MURO_CONCRETO');

  // If key present
  if (geometry.hasKey && geometry.h_k > 0) {
    const xk = geometry.x_k;
    const bk = geometry.b_k;
    const hk = geometry.h_k;
    addLine(xk, 0, xk, -hk, 'MURO_CONCRETO');
    addLine(xk, -hk, xk + bk, -hk, 'MURO_CONCRETO');
    addLine(xk + bk, -hk, xk + bk, 0, 'MURO_CONCRETO');
  }

  // 2. Ground & Backfill Lines
  addLine(p4[0], p4[1], p4[0] + 3.0, p4[1] + 3.0 * Math.tan(geometry.beta * (Math.PI / 180)), 'MURO_SUELO');
  addLine(-1.5, geometry.D_f, 0, geometry.D_f, 'MURO_SUELO');

  // 3. Reinforcement Bars (Layers MURO_ARMADURA_PPAL and MURO_ARMADURA_SEC)
  const r_stem = (materials.cover_stem || 5) / 100;
  const r_foot = (materials.cover_footing || 7.5) / 100;
  const r_top = 0.05;

  const getStemX = (y: number) => {
    const clampedY = Math.max(hz, Math.min(H, y));
    const eta = h_stem > 0 ? (clampedY - hz) / h_stem : 0;
    const xFront = b1 + eta * (bb - bc);
    const xBack = b1 + bb;
    return { xFront, xBack };
  };

  // 3.1 Stem Main Vertical Rebar (Trasdós)
  const rebarX_base = getStemX(hz).xBack - r_stem;
  const rebarX_top = getStemX(H - r_top).xBack - r_stem;
  addLine(rebarX_base, r_foot, rebarX_base, hz, 'MURO_ARMADURA_PPAL');
  addLine(rebarX_base, hz, rebarX_top, H - r_top, 'MURO_ARMADURA_PPAL');
  // Bottom hook into footing
  addLine(rebarX_base, r_foot, Math.min(B - r_foot, rebarX_base + 0.35), r_foot, 'MURO_ARMADURA_PPAL');

  // 3.2 Stem Front Face Vertical Rebar (Intradós / Cara Vista Tapered)
  const rebarFrontX_base = getStemX(hz).xFront + r_stem;
  const rebarFrontX_top = getStemX(H - r_top).xFront + r_stem;
  addLine(rebarFrontX_base, r_foot, rebarFrontX_base, hz, 'MURO_ARMADURA_PPAL');
  addLine(rebarFrontX_base, hz, rebarFrontX_top, H - r_top, 'MURO_ARMADURA_PPAL');
  // Bottom hook into toe
  addLine(rebarFrontX_base, r_foot, Math.max(r_foot + 0.05, rebarFrontX_base - 0.35), r_foot, 'MURO_ARMADURA_PPAL');

  // 3.3 Crown U-Cap Tie
  addLine(rebarFrontX_top, H - r_top, rebarX_top, H - r_top, 'MURO_ARMADURA_SEC');

  // 3.4 Stem Cutoff / Bastón (lower half)
  const cutoffH = Math.min(H - r_top - 0.15, hz + h_stem / 2 + (structural.developmentLengthCm / 100));
  const rebarX_bast_base = rebarX_base - 0.025;
  const rebarX_bast_top = getStemX(cutoffH).xBack - r_stem - 0.025;
  addLine(rebarX_bast_base, r_foot, rebarX_bast_base, hz, 'MURO_ARMADURA_PPAL');
  addLine(rebarX_bast_base, hz, rebarX_bast_top, cutoffH, 'MURO_ARMADURA_PPAL');
  addLine(rebarX_bast_base, r_foot, Math.min(B - r_foot, rebarX_bast_base + 0.30), r_foot, 'MURO_ARMADURA_PPAL');

  // 3.5 Toe Bottom Rebar
  addLine(r_foot, r_foot, b1 + bb * 0.8, r_foot, 'MURO_ARMADURA_PPAL');
  addLine(r_foot, r_foot, r_foot, hz - r_foot, 'MURO_ARMADURA_PPAL'); // toe hook

  // 3.6 Heel Top Rebar
  addLine(b1 + 0.1, hz - r_foot, B - r_foot, hz - r_foot, 'MURO_ARMADURA_PPAL');
  addLine(B - r_foot, hz - r_foot, B - r_foot, r_foot + 0.05, 'MURO_ARMADURA_PPAL'); // heel hook

  // 3.7 Temperature Horizontal Lines
  const numTemp = Math.max(3, Math.floor((h_stem - 0.2) / 0.30));
  for (let i = 1; i <= numTemp; i++) {
    const yT = hz + 0.10 + i * ((h_stem - 0.25) / (numTemp + 1));
    const { xFront, xBack } = getStemX(yT);
    addLine(xFront + r_stem + 0.02, yT, xBack - r_stem - 0.02, yT, 'MURO_ARMADURA_SEC');
  }

  // 4. Dimensions (Cotas)
  // Overall Height H
  addLine(-0.6, 0, -0.6, H, 'MURO_COTAS');
  addLine(-0.7, 0, -0.5, 0, 'MURO_COTAS');
  addLine(-0.7, H, -0.5, H, 'MURO_COTAS');
  addText(`H = ${H.toFixed(2)} m`, -1.4, H / 2, 0.18, 'MURO_TEXTOS', 90);

  // Base Width B
  addLine(0, -0.6, B, -0.6, 'MURO_COTAS');
  addLine(0, -0.7, 0, -0.5, 'MURO_COTAS');
  addLine(B, -0.7, B, -0.5, 'MURO_COTAS');
  addText(`B = ${B.toFixed(2)} m`, B / 2 - 0.4, -0.95, 0.18, 'MURO_TEXTOS');

  // Footing Thickness hz
  addLine(B + 0.5, 0, B + 0.5, hz, 'MURO_COTAS');
  addText(`hz = ${hz.toFixed(2)} m`, B + 0.7, hz / 2 - 0.05, 0.14, 'MURO_TEXTOS');

  // Crown thickness bc
  addLine(p5[0], H + 0.3, p4[0], H + 0.3, 'MURO_COTAS');
  addText(`bc = ${bc.toFixed(2)} m`, p5[0], H + 0.4, 0.14, 'MURO_TEXTOS');

  // 5. Drawing Title & Engineering Annotations
  const tx = B + 2.0;
  let ty = H;
  addText('CUADRO DE ESPECIFICACIONES TECNICAS (NTP / RNE)', tx, ty, 0.22, 'MURO_TEXTOS');
  ty -= 0.35;
  addText(`PROYECTO: ${project.name}`, tx, ty, 0.15, 'MURO_TEXTOS');
  ty -= 0.25;
  addText(`UBICACION: ${project.location} (${project.region})`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.25;
  addText(`INGENIERO: ${project.engineer} - ${project.cipNumber}`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.35;

  addText('--- MATERIALES NTP E.060 ---', tx, ty, 0.16, 'MURO_TEXTOS');
  ty -= 0.25;
  addText(`Concreto f'c = ${materials.fc} kg/cm2`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.22;
  addText(`Acero de Refuerzo fy = ${materials.fy} kg/cm2 (Grado 60)`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.22;
  addText(`Recubrimiento Pantalla = ${materials.cover_stem} cm | Zapata = ${materials.cover_footing} cm`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.35;

  addText('--- DISENO DE ARMADURAS NTP E.060 ---', tx, ty, 0.16, 'MURO_TEXTOS');
  ty -= 0.25;
  addText(`Pantalla Base: ${structural.stemDesign.barSelected} @ ${structural.stemDesign.spacingCm} cm`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.22;
  addText(`Bastones Pantalla: ${structural.stemMidDesign.barSelected} @ ${structural.stemMidDesign.spacingCm} cm (Corte @ ${structural.cutoffHeightM.toFixed(2)}m)`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.22;
  addText(`Temp. Horiz. Trasdos: ${structural.stemTempHorizFaceEarth.barSelected} @ ${structural.stemTempHorizFaceEarth.spacingCm} cm`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.22;
  addText(`Temp. Horiz. Intrados: ${structural.stemTempHorizFaceExposed.barSelected} @ ${structural.stemTempHorizFaceExposed.spacingCm} cm`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.22;
  addText(`Puntera Inferior: ${structural.toeDesign.barSelected} @ ${structural.toeDesign.spacingCm} cm`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.22;
  addText(`Talon Superior: ${structural.heelDesign.barSelected} @ ${structural.heelDesign.spacingCm} cm`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.35;

  addText('--- VERIFICACION GEOTECNICA NTP E.050 / E.030 ---', tx, ty, 0.16, 'MURO_TEXTOS');
  ty -= 0.25;
  addText(`FS Volteo = ${stabilityStatic.FS_overturning.toFixed(2)} >= 1.75 [${stabilityStatic.overturningPass ? 'CUMPLE OK' : 'FALLA'}]`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.22;
  addText(`FS Deslizamiento = ${stabilityStatic.FS_sliding.toFixed(2)} >= 1.50 [${stabilityStatic.slidingPass ? 'CUMPLE OK' : 'FALLA'}]`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.22;
  addText(`Excentricidad e = ${stabilityStatic.eccentricity.toFixed(2)}m <= B/6 (${stabilityStatic.e_max_allowable.toFixed(2)}m) [${stabilityStatic.inMiddleThird ? 'CUMPLE OK' : 'FALLA'}]`, tx, ty, 0.14, 'MURO_TEXTOS');
  ty -= 0.22;
  addText(`Presion Maxima q_max = ${stabilityStatic.q_max.toFixed(2)} tn/m2 <= q_adm (${stabilityStatic.q_adm_tn_m2.toFixed(2)} tn/m2) [${stabilityStatic.bearingPass ? 'CUMPLE OK' : 'FALLA'}]`, tx, ty, 0.14, 'MURO_TEXTOS');

  // DXF Footer
  lines.push('0', 'ENDSEC', '0', 'EOF');

  return lines.join('\n');
}

export function exportWallToDXF(analysis: FullWallAnalysis): void {
  const dxfContent = generateWallDXF(analysis);
  const blob = new Blob([dxfContent], { type: 'application/dxf;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const fileName = `Plano_Muro_NTP_${(analysis.project.code || '2026').replace(/\s+/g, '_')}.dxf`;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
