import {
  FullWallAnalysis,
  GeometryData,
  SoilData,
  SurchargeLoadsData,
  SeismicE030Data,
  MaterialsE060Data,
  EarthPressureResults,
  CalculationForceRow,
  StabilityResults,
  StructuralResults,
  RebarDesign,
  RebarOption,
  QuantityTakeoff,
  ProjectInfo,
} from '../../types';

export const PERU_REBARS: RebarOption[] = [
  { designation: 'Ø 3/8"', barNumber: 3, diameterMm: 9.525, areaCm2: 0.71, weightKgM: 0.56 },
  { designation: 'Ø 1/2"', barNumber: 4, diameterMm: 12.700, areaCm2: 1.29, weightKgM: 0.99 },
  { designation: 'Ø 5/8"', barNumber: 5, diameterMm: 15.875, areaCm2: 1.99, weightKgM: 1.55 },
  { designation: 'Ø 3/4"', barNumber: 6, diameterMm: 19.050, areaCm2: 2.84, weightKgM: 2.24 },
  { designation: 'Ø 1"',   barNumber: 8, diameterMm: 25.400, areaCm2: 5.10, weightKgM: 3.97 },
];

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function calculateSoilSFactor(zone: 1 | 2 | 3 | 4, profile: 'S0' | 'S1' | 'S2' | 'S3'): number {
  if (profile === 'S0') return 0.80;
  if (profile === 'S1') return 1.00;
  
  if (profile === 'S2') {
    switch (zone) {
      case 4: return 1.05;
      case 3: return 1.15;
      case 2: return 1.20;
      case 1: return 1.40;
    }
  }
  
  if (profile === 'S3') {
    switch (zone) {
      case 4: return 1.10;
      case 3: return 1.20;
      case 2: return 1.40;
      case 1: return 1.60;
    }
  }
  return 1.00;
}

export function calculateZFactor(zone: 1 | 2 | 3 | 4): number {
  switch (zone) {
    case 4: return 0.45;
    case 3: return 0.35;
    case 2: return 0.25;
    case 1: return 0.10;
  }
}

export function calculateUFactor(category: 'A' | 'B' | 'C'): number {
  switch (category) {
    case 'A': return 1.50;
    case 'B': return 1.30;
    case 'C': return 1.00;
  }
}

export function calculateEarthPressures(
  geometry: GeometryData,
  soil: SoilData,
  surcharge: SurchargeLoadsData,
  seismic: SeismicE030Data
): EarthPressureResults {
  const phiRad = soil.phi * DEG_TO_RAD;
  const betaRad = geometry.beta * DEG_TO_RAD;
  const deltaRad = (soil.delta_wall || soil.phi * (2 / 3)) * DEG_TO_RAD;
  const alpha = 0; // vertical back face

  // 1. Static Active Pressure Coefficient (Rankine or Coulomb with slope)
  let Ka = 0;
  if (Math.abs(geometry.beta) < 0.001) {
    Ka = Math.pow(Math.tan((45 - soil.phi / 2) * DEG_TO_RAD), 2);
  } else {
    // Coulomb / Rankine with slope beta
    const cosBeta = Math.cos(betaRad);
    const radTerm = Math.sqrt(Math.max(0, Math.pow(cosBeta, 2) - Math.pow(Math.cos(phiRad), 2)));
    Ka = cosBeta * ((cosBeta - radTerm) / (cosBeta + radTerm));
    if (isNaN(Ka) || Ka <= 0) {
      Ka = Math.pow(Math.tan((45 - soil.phi / 2) * DEG_TO_RAD), 2);
    }
  }

  // 2. Passive Pressure Coefficient (Toe / Key)
  const Kp = Math.pow(Math.tan((45 + (soil.phi_f || soil.phi) / 2) * DEG_TO_RAD), 2);

  // 3. Mononobe-Okabe Seismic Coefficient
  let Kae = Ka;
  let deltaKae = 0;
  let kh = 0;
  let kv = 0;

  if (seismic.enabled) {
    if (seismic.autoCoefficients) {
      const Z = calculateZFactor(seismic.zone);
      const S = calculateSoilSFactor(seismic.zone, seismic.soilProfile);
      const U = calculateUFactor(seismic.useCategory);
      // Seismic horizontal acceleration for retaining structures in Peru: 0.5 * (Z*U*S / R)
      kh = Math.min(0.50, Math.max(0.05, 0.5 * (Z * U * S / (seismic.R_factor || 1.0))));
      kv = 0.5 * kh;
    } else {
      kh = seismic.k_h;
      kv = seismic.k_v;
    }

    const theta = Math.atan(kh / Math.max(0.01, 1 - kv)); // Inertia angle
    const numerator = Math.pow(Math.cos(phiRad - theta - alpha), 2);
    const denominatorTerm1 = Math.cos(theta) * Math.pow(Math.cos(alpha), 2) * Math.cos(deltaRad + alpha + theta);
    
    const radNumerator = Math.sin(phiRad + deltaRad) * Math.sin(Math.max(0, phiRad - theta - betaRad));
    const radDenominator = Math.cos(deltaRad + alpha + theta) * Math.cos(betaRad - alpha);
    
    if (radDenominator > 0 && radNumerator >= 0) {
      const psi = 1 + Math.sqrt(radNumerator / radDenominator);
      Kae = numerator / (denominatorTerm1 * Math.pow(psi, 2));
    } else {
      // Seed & Whitman simplified approach for seismic active increment
      deltaKae = (3 / 4) * kh;
      Kae = Ka + deltaKae;
    }

    if (isNaN(Kae) || Kae < Ka) {
      deltaKae = (3 / 4) * kh;
      Kae = Ka + deltaKae;
    } else {
      deltaKae = Math.max(0, Kae - Ka);
    }
  }

  const H = geometry.H;
  
  // Forces per linear meter (tn/m)
  // Static Soil Pressure:
  const P_active_static = 0.5 * Ka * soil.gamma_s * Math.pow(H, 2);
  const y_active_static = H / 3;

  // Surcharge Pressure:
  const P_surcharge = Ka * surcharge.q_uniform * H;
  const y_surcharge = H / 2;

  // Water table pressure (if present)
  let P_water = 0;
  let y_water = 0;
  if (soil.hasWaterTable && soil.H_w > 0) {
    const Hw = Math.min(H, soil.H_w);
    const gamma_w = 1.0; // 1 tn/m3
    P_water = 0.5 * gamma_w * Math.pow(Hw, 2);
    y_water = Hw / 3;
  }

  // Dynamic Seismic Increment:
  let P_seismic_dynamic = 0;
  let y_seismic_dynamic = 0.6 * H;
  if (seismic.enabled && deltaKae > 0) {
    P_seismic_dynamic = 0.5 * deltaKae * soil.gamma_s * Math.pow(H, 2);
  }

  // Passive resistance at toe
  let P_passive = 0;
  if (soil.considerPassive) {
    const Df = Math.max(0.2, geometry.D_f);
    const red = soil.Kp_reduction || 0.5;
    P_passive = 0.5 * Kp * red * (soil.gamma_f || soil.gamma_s) * Math.pow(Df, 2);
  }

  const totalHorizontalDriving = P_active_static + P_surcharge + P_water + (seismic.enabled ? P_seismic_dynamic : 0);

  return {
    Ka,
    Kp,
    Kae,
    deltaKae,
    P_active_static,
    y_active_static,
    P_surcharge,
    y_surcharge,
    P_water,
    y_water,
    P_seismic_dynamic,
    y_seismic_dynamic,
    P_passive,
    totalHorizontalDriving,
  };
}

export function buildForcesAndMomentsTable(
  geometry: GeometryData,
  soil: SoilData,
  surcharge: SurchargeLoadsData,
  pressures: EarthPressureResults,
  materials: MaterialsE060Data,
  isSeismic: boolean = false
): { table: CalculationForceRow[]; sumV: number; sumH: number; sumMR: number; sumMO: number } {
  const rows: CalculationForceRow[] = [];
  const B = geometry.B;
  const H = geometry.H;
  const hz = geometry.h_z;
  const b1 = geometry.b_1;      // Toe width
  const bc = geometry.b_c;      // Stem crown width
  const bb = geometry.b_b;      // Stem base width
  const b2 = Math.max(0, B - b1 - bb); // Heel width
  const h_stem = H - hz;
  const gamma_c = materials.gamma_c || 2.4;
  const gamma_s = soil.gamma_s;

  // 1. Footing Slab Weight (Zapata)
  const W_footing = B * hz * gamma_c;
  const x_footing = B / 2;
  rows.push({
    item: 'W1',
    description: 'Peso Propio Zapata',
    shape: 'Rectángulo',
    areaOrVolume: B * hz,
    gamma: gamma_c,
    verticalForce: W_footing,
    horizontalForce: 0,
    leverArmX: x_footing,
    leverArmY: hz / 2,
    momentResisting: W_footing * x_footing,
    momentOverturning: 0,
  });

  // 2. Stem Rectangular Portion (Pantalla Rectangular)
  const W_stem_rect = bc * h_stem * gamma_c;
  // Position from toe: b1 + (bb - bc) + bc/2 (assuming vertical back face, front battered)
  const x_stem_rect = b1 + (bb - bc) + bc / 2;
  rows.push({
    item: 'W2',
    description: 'Pantalla (Sección Rectangular)',
    shape: 'Rectángulo',
    areaOrVolume: bc * h_stem,
    gamma: gamma_c,
    verticalForce: W_stem_rect,
    horizontalForce: 0,
    leverArmX: x_stem_rect,
    leverArmY: hz + h_stem / 2,
    momentResisting: W_stem_rect * x_stem_rect,
    momentOverturning: 0,
  });

  // 3. Stem Triangular Portion (Bisel / Inclinación Pantalla)
  const stem_triangle_width = bb - bc;
  if (stem_triangle_width > 0.001) {
    const W_stem_tri = 0.5 * stem_triangle_width * h_stem * gamma_c;
    const x_stem_tri = b1 + (2 / 3) * stem_triangle_width;
    rows.push({
      item: 'W3',
      description: 'Pantalla (Sección Triangular Paramento)',
      shape: 'Triángulo',
      areaOrVolume: 0.5 * stem_triangle_width * h_stem,
      gamma: gamma_c,
      verticalForce: W_stem_tri,
      horizontalForce: 0,
      leverArmX: x_stem_tri,
      leverArmY: hz + h_stem / 3,
      momentResisting: W_stem_tri * x_stem_tri,
      momentOverturning: 0,
    });
  }

  // 4. Backfill Soil Over Heel (Suelo de Relleno sobre Talón)
  if (b2 > 0.001) {
    const W_soil_heel = b2 * h_stem * gamma_s;
    const x_soil_heel = B - b2 / 2;
    rows.push({
      item: 'W4',
      description: 'Peso Suelo sobre Talón (Relleno)',
      shape: 'Rectángulo',
      areaOrVolume: b2 * h_stem,
      gamma: gamma_s,
      verticalForce: W_soil_heel,
      horizontalForce: 0,
      leverArmX: x_soil_heel,
      leverArmY: hz + h_stem / 2,
      momentResisting: W_soil_heel * x_soil_heel,
      momentOverturning: 0,
    });

    // Triangular wedge if backfill is inclined
    if (geometry.beta > 0.001) {
      const h_wedge = b2 * Math.tan(geometry.beta * DEG_TO_RAD);
      const W_soil_wedge = 0.5 * b2 * h_wedge * gamma_s;
      const x_soil_wedge = B - (1 / 3) * b2;
      rows.push({
        item: 'W5',
        description: 'Cuña de Suelo por Talud Inclinado',
        shape: 'Triángulo',
        areaOrVolume: 0.5 * b2 * h_wedge,
        gamma: gamma_s,
        verticalForce: W_soil_wedge,
        horizontalForce: 0,
        leverArmX: x_soil_wedge,
        leverArmY: H + h_wedge / 3,
        momentResisting: W_soil_wedge * x_soil_wedge,
        momentOverturning: 0,
      });
    }
  }

  // 5. Soil Over Toe (Suelo sobre Puntera / Relleno Anterior Df - hz)
  const h_soil_toe = Math.max(0, geometry.D_f - hz);
  if (b1 > 0.001 && h_soil_toe > 0.001) {
    const W_soil_toe = b1 * h_soil_toe * (soil.gamma_f || gamma_s);
    const x_soil_toe = b1 / 2;
    rows.push({
      item: 'W6',
      description: 'Suelo sobre Puntera (Enterramiento Df)',
      shape: 'Rectángulo',
      areaOrVolume: b1 * h_soil_toe,
      gamma: soil.gamma_f || gamma_s,
      verticalForce: W_soil_toe,
      horizontalForce: 0,
      leverArmX: x_soil_toe,
      leverArmY: hz + h_soil_toe / 2,
      momentResisting: W_soil_toe * x_soil_toe,
      momentOverturning: 0,
    });
  }

  // 6. Key / Dentellón weight
  if (geometry.hasKey && geometry.h_k > 0 && geometry.b_k > 0) {
    const W_key = geometry.b_k * geometry.h_k * gamma_c;
    const x_key = geometry.x_k + geometry.b_k / 2;
    rows.push({
      item: 'W7',
      description: 'Dentellón / Llave de Cortante',
      shape: 'Rectángulo',
      areaOrVolume: geometry.b_k * geometry.h_k,
      gamma: gamma_c,
      verticalForce: W_key,
      horizontalForce: 0,
      leverArmX: x_key,
      leverArmY: -geometry.h_k / 2,
      momentResisting: W_key * x_key,
      momentOverturning: 0,
    });
  }

  // 7. Surcharge Weight on Heel (Sobrecarga sobre Talón)
  if (surcharge.q_uniform > 0 && b2 > 0) {
    const W_q_heel = surcharge.q_uniform * b2;
    const x_q_heel = B - b2 / 2;
    rows.push({
      item: 'W_q',
      description: 'Sobrecarga Vertical sobre Talón',
      shape: 'Distribución',
      areaOrVolume: b2,
      gamma: surcharge.q_uniform,
      verticalForce: W_q_heel,
      horizontalForce: 0,
      leverArmX: x_q_heel,
      leverArmY: H,
      momentResisting: W_q_heel * x_q_heel,
      momentOverturning: 0,
    });
  }

  // 8. Horizontal Active Earth Pressure
  rows.push({
    item: 'Pa',
    description: 'Empuje Activo Estático del Suelo',
    shape: 'Triangular',
    areaOrVolume: 0,
    gamma: 0,
    verticalForce: 0,
    horizontalForce: pressures.P_active_static,
    leverArmX: 0,
    leverArmY: pressures.y_active_static,
    momentResisting: 0,
    momentOverturning: pressures.P_active_static * pressures.y_active_static,
  });

  // 9. Horizontal Surcharge Earth Pressure
  if (pressures.P_surcharge > 0) {
    rows.push({
      item: 'Pq',
      description: 'Empuje Activo por Sobrecarga',
      shape: 'Rectangular',
      areaOrVolume: 0,
      gamma: 0,
      verticalForce: 0,
      horizontalForce: pressures.P_surcharge,
      leverArmX: 0,
      leverArmY: pressures.y_surcharge,
      momentResisting: 0,
      momentOverturning: pressures.P_surcharge * pressures.y_surcharge,
    });
  }

  // 10. Water Pressure (if applicable)
  if (pressures.P_water > 0) {
    rows.push({
      item: 'Pw',
      description: 'Empuje Hidrostático del Agua',
      shape: 'Triangular',
      areaOrVolume: 0,
      gamma: 0,
      verticalForce: 0,
      horizontalForce: pressures.P_water,
      leverArmX: 0,
      leverArmY: pressures.y_water,
      momentResisting: 0,
      momentOverturning: pressures.P_water * pressures.y_water,
    });
  }

  // 11. Seismic Increment Force (if applicable)
  if (isSeismic && pressures.P_seismic_dynamic > 0) {
    rows.push({
      item: 'Pae',
      description: 'Incremento Sísmico Dinámico (NTP E.030 / M-O)',
      shape: 'Invertido',
      areaOrVolume: 0,
      gamma: 0,
      verticalForce: 0,
      horizontalForce: pressures.P_seismic_dynamic,
      leverArmX: 0,
      leverArmY: pressures.y_seismic_dynamic,
      momentResisting: 0,
      momentOverturning: pressures.P_seismic_dynamic * pressures.y_seismic_dynamic,
    });
  }

  // Calculate Totals
  let sumV = 0;
  let sumH = 0;
  let sumMR = 0;
  let sumMO = 0;

  for (const r of rows) {
    sumV += r.verticalForce;
    sumH += r.horizontalForce;
    sumMR += r.momentResisting;
    sumMO += r.momentOverturning;
  }

  return { table: rows, sumV, sumH, sumMR, sumMO };
}

export function calculateStability(
  geometry: GeometryData,
  soil: SoilData,
  pressures: EarthPressureResults,
  forcesData: { sumV: number; sumH: number; sumMR: number; sumMO: number },
  isSeismic: boolean = false
): StabilityResults {
  const { sumV, sumH, sumMR, sumMO } = forcesData;
  const B = geometry.B;

  // 1. Overturning Factor of Safety (FS_v)
  // NTP E.050 / RNE standard: FS_v >= 1.75 (static), >= 1.30 (seismic)
  const FS_overturning_required = isSeismic ? 1.30 : 1.75;
  const FS_overturning = sumMO > 0 ? sumMR / sumMO : 999;
  const overturningPass = FS_overturning >= FS_overturning_required;

  // 2. Sliding Factor of Safety (FS_d)
  // NTP E.050 standard: FS_d >= 1.50 (static), >= 1.25 (seismic)
  const FS_sliding_required = isSeismic ? 1.25 : 1.50;
  
  // Base friction: mu = tan(delta_base) or tan(2/3 * phi_f)
  const deltaBaseRad = (soil.delta_base || (soil.phi_f || soil.phi) * (2 / 3)) * DEG_TO_RAD;
  const mu = Math.tan(deltaBaseRad);
  const frictionForce = sumV * mu;
  
  // Cohesion / Adhesion at base: ca = c_f * B (or user specified adhesion)
  const adhesion = soil.adhesion || (soil.c_f || 0) * 0.75;
  const cohesionForce = B * adhesion;
  
  const passiveForce = soil.considerPassive ? pressures.P_passive : 0;
  const totalResistingSliding = frictionForce + cohesionForce + passiveForce;
  const FS_sliding = sumH > 0 ? totalResistingSliding / sumH : 999;
  const slidingPass = FS_sliding >= FS_sliding_required;

  // 3. Resultant position & Eccentricity
  const netMoment = sumMR - sumMO;
  const x_resultant = sumV > 0 ? netMoment / sumV : 0;
  const eccentricity = B / 2 - x_resultant;
  const e_max_allowable = B / 6; // Middle third criterion
  const inMiddleThird = Math.abs(eccentricity) <= e_max_allowable;

  // 4. Contact Bearing Pressures on Foundation Soil
  let q_toe = 0;
  let q_heel = 0;
  let q_max = 0;

  if (Math.abs(eccentricity) <= e_max_allowable) {
    // Trapezoidal distribution
    q_toe = (sumV / B) * (1 + (6 * eccentricity) / B);
    q_heel = (sumV / B) * (1 - (6 * eccentricity) / B);
    q_max = Math.max(q_toe, q_heel);
  } else {
    // Triangular distribution with tension cut-off
    if (x_resultant > 0) {
      q_toe = (2 * sumV) / (3 * x_resultant);
      q_heel = 0;
      q_max = q_toe;
    } else {
      q_toe = 999;
      q_heel = 0;
      q_max = 999;
    }
  }

  // Allowable bearing capacity in tn/m2 (1 kg/cm2 = 10 tn/m2)
  // For seismic, allowable capacity is increased by 30% per NTP E.050
  const q_adm_base = soil.q_adm * 10;
  const q_adm_tn_m2 = isSeismic ? q_adm_base * 1.30 : q_adm_base;
  const bearingPass = q_max <= q_adm_tn_m2;

  // 5. Elastic Settlement Estimation (Bowles / Schmertmann)
  // Se = q_avg * B * (1 - nu^2) / Es * Is (Is ~ 1.0)
  const q_avg = (q_toe + Math.max(0, q_heel)) / 2;
  const Es = soil.Es || 2500; // tn/m2
  const nu = soil.nu || 0.30;
  const Is = 1.05; // shape factor for strip footing
  const elasticSettlementM = (q_avg * B * (1 - Math.pow(nu, 2)) * Is) / Es;
  const elasticSettlementCm = Math.max(0.01, elasticSettlementM * 100);
  const settlementPass = elasticSettlementCm <= 2.54; // typical 1 inch / 2.54 cm allowable

  const overallStabilityPass = overturningPass && slidingPass && inMiddleThird && bearingPass;

  return {
    sumVerticalForces: sumV,
    sumHorizontalForces: sumH,
    sumResistingMoments: sumMR,
    sumOverturningMoments: sumMO,
    FS_overturning,
    FS_overturning_required,
    overturningPass,
    frictionForce,
    cohesionForce,
    totalResistingSliding,
    FS_sliding,
    FS_sliding_required,
    slidingPass,
    x_resultant,
    eccentricity,
    e_max_allowable,
    inMiddleThird,
    q_toe,
    q_heel,
    q_max,
    q_adm_tn_m2,
    bearingPass,
    elasticSettlementCm,
    settlementPass,
    overallStabilityPass,
  };
}

export function selectOptimalRebar(
  As_design: number,
  preferredBarNo: number = 5,
  minSpacingCm: number = 10,
  maxSpacingCm: number = 30
): { bar: RebarOption; spacingCm: number; As_provided: number } {
  // Find a rebar diameter and spacing @ that gives As_provided >= As_design
  // Spacings are rounded to 2.5 cm increments (10, 12.5, 15, 17.5, 20, 25, 30)
  const allowedSpacings = [10, 12.5, 15, 17.5, 20, 22.5, 25, 30];
  
  // Try candidate bars starting from preferred
  const sortedBars = [...PERU_REBARS].sort((a, b) => {
    if (a.barNumber === preferredBarNo) return -1;
    if (b.barNumber === preferredBarNo) return 1;
    return a.barNumber - b.barNumber;
  });

  for (const bar of sortedBars) {
    for (const s of allowedSpacings) {
      if (s < minSpacingCm || s > maxSpacingCm) continue;
      const As_prov = (bar.areaCm2 * 100) / s;
      if (As_prov >= As_design * 0.99) {
        return { bar, spacingCm: s, As_provided: As_prov };
      }
    }
  }

  // Fallback: largest bar with 10 cm spacing
  const largestBar = PERU_REBARS[PERU_REBARS.length - 1];
  return {
    bar: largestBar,
    spacingCm: 10,
    As_provided: (largestBar.areaCm2 * 100) / 10,
  };
}

export function designStructuralElements(
  geometry: GeometryData,
  soil: SoilData,
  surcharge: SurchargeLoadsData,
  pressures: EarthPressureResults,
  stability: StabilityResults,
  materials: MaterialsE060Data
): StructuralResults {
  const fc = materials.fc || 210; // kg/cm2
  const fy = materials.fy || 4200; // kg/cm2
  const phiFlex = 0.90; // NTP E.060
  const phiShear = 0.75; // NTP E.060 (2009 / ACI 318)
  const b = 100; // 100 cm unit width

  const H = geometry.H;
  const hz = geometry.h_z;
  const h_stem = H - hz;
  const bb = geometry.b_b;
  const bc = geometry.b_c;
  const b1 = geometry.b_1; // Toe width
  const b2 = Math.max(0, geometry.B - b1 - bb); // Heel width

  // ==========================================
  // 1. STEM BASE DESIGN (PANTALLA EN LA BASE)
  // ==========================================
  // Active pressures acting on the stem height (h_stem)
  const Pa_stem = 0.5 * pressures.Ka * soil.gamma_s * Math.pow(h_stem, 2);
  const Pq_stem = pressures.Ka * surcharge.q_uniform * h_stem;
  
  // Unfactored base moment & shear
  const M_stem_unfactored = Pa_stem * (h_stem / 3) + Pq_stem * (h_stem / 2);
  const V_stem_unfactored = Pa_stem + Pq_stem;
  
  // Factored loads per NTP E.060: U = 1.7 H_e (or 1.4 D + 1.7 L)
  const Mu_stem = 1.7 * M_stem_unfactored; // tn*m/m
  const Vu_stem = 1.7 * V_stem_unfactored; // tn/m

  // Stem thickness at base
  const t_base_cm = bb * 100;
  const cover_stem_cm = materials.cover_stem || 5.0;
  const d_stem_cm = t_base_cm - cover_stem_cm - 1.0; // effective depth

  // Minimum flexural steel per NTP E.060:
  // As_min = 0.7 * sqrt(f'c) / fy * b * d >= 14 / fy * b * d
  const rho_min = Math.max((0.7 * Math.sqrt(fc)) / fy, 14 / fy);
  const As_min_stem = rho_min * b * d_stem_cm;

  // Design flexural steel:
  // Mu in kg*cm: Mu * 1000 * 100 = Mu * 100000
  const Mu_kg_cm = Mu_stem * 100000;
  const term = Math.max(0, Math.pow(d_stem_cm, 2) - (2 * Mu_kg_cm) / (phiFlex * 0.85 * fc * b));
  const a_stem = d_stem_cm - Math.sqrt(term);
  const As_calc_stem = Mu_kg_cm / (phiFlex * fy * (d_stem_cm - a_stem / 2));
  const As_design_stem = Math.max(As_calc_stem, As_min_stem);

  const stemBarSelection = selectOptimalRebar(As_design_stem, 5);

  // Concrete Shear capacity phi*Vc per NTP E.060:
  // Vc = 0.53 * sqrt(f'c) * b * d (in kg) -> convert to tn
  const Vc_stem_kg = 0.53 * Math.sqrt(fc) * b * d_stem_cm;
  const phiVc_stem_tn = (phiShear * Vc_stem_kg) / 1000;
  const shearPass_stem = phiVc_stem_tn >= Vu_stem;

  const stemDesign: RebarDesign = {
    description: 'Armadura Principal Vertical en Pantalla (Trasdós)',
    location: 'Base de Pantalla',
    Mu: Mu_stem,
    Vu: Vu_stem,
    d: d_stem_cm,
    b: 100,
    As_calc: As_calc_stem,
    As_min: As_min_stem,
    As_design: As_design_stem,
    barSelected: stemBarSelection.bar.designation,
    spacingCm: stemBarSelection.spacingCm,
    As_provided: stemBarSelection.As_provided,
    phiVc: phiVc_stem_tn,
    shearPass: shearPass_stem,
  };

  // ==========================================
  // 2. STEM MID-HEIGHT / CUTOFF (BASTONES)
  // ==========================================
  const h_mid = h_stem / 2;
  const Pa_mid = 0.5 * pressures.Ka * soil.gamma_s * Math.pow(h_mid, 2);
  const Pq_mid = pressures.Ka * surcharge.q_uniform * h_mid;
  const Mu_mid = 1.7 * (Pa_mid * (h_mid / 3) + Pq_mid * (h_mid / 2));
  const t_mid_cm = (bc + (bb - bc) / 2) * 100;
  const d_mid_cm = t_mid_cm - cover_stem_cm - 1.0;
  
  const As_calc_mid = (Mu_mid * 100000) / (phiFlex * fy * (d_mid_cm * 0.9));
  const As_min_mid = rho_min * b * d_mid_cm;
  const As_design_mid = Math.max(As_calc_mid, As_min_mid);
  const midBarSelection = selectOptimalRebar(As_design_mid, 4);

  // Development length Ld per NTP E.060
  const db_cm = stemBarSelection.bar.diameterMm / 10;
  const Ld_cm = Math.max(30, (0.06 * db_cm * fy) / Math.sqrt(fc));

  const stemMidDesign: RebarDesign = {
    description: 'Armadura Continua Superior en Pantalla (Corte de Bastones)',
    location: 'Mitad Superior de Pantalla',
    Mu: Mu_mid,
    Vu: 1.7 * (Pa_mid + Pq_mid),
    d: d_mid_cm,
    b: 100,
    As_calc: As_calc_mid,
    As_min: As_min_mid,
    As_design: As_design_mid,
    barSelected: midBarSelection.bar.designation,
    spacingCm: midBarSelection.spacingCm,
    As_provided: midBarSelection.As_provided,
    phiVc: (phiShear * 0.53 * Math.sqrt(fc) * b * d_mid_cm) / 1000,
    shearPass: true,
  };

  // ==========================================
  // 3. TEMPERATURE & SHRINKAGE STEEL (NTP E.060)
  // ==========================================
  // Ast = 0.0020 * b * t_avg (distributed: 2/3 earth face, 1/3 exposed face)
  const t_avg_cm = ((bb + bc) / 2) * 100;
  const Ast_total = 0.0020 * b * t_avg_cm;
  const Ast_earth = (2 / 3) * Ast_total;
  const Ast_exposed = (1 / 3) * Ast_total;

  const tempEarthSelection = selectOptimalRebar(Ast_earth, 3, 15, 25);
  const tempExposedSelection = selectOptimalRebar(Ast_exposed, 3, 20, 30);
  const vertExposedSelection = selectOptimalRebar(0.0015 * b * t_avg_cm, 3, 20, 30);

  const stemTempHorizFaceEarth: RebarDesign = {
    description: 'Acero Horizontal por Temperatura (Cara en Contacto con Suelo)',
    location: 'Pantalla Trasdós (2/3 Ast)',
    Mu: 0,
    Vu: 0,
    d: d_stem_cm,
    b: 100,
    As_calc: Ast_earth,
    As_min: Ast_earth,
    As_design: Ast_earth,
    barSelected: tempEarthSelection.bar.designation,
    spacingCm: tempEarthSelection.spacingCm,
    As_provided: tempEarthSelection.As_provided,
    phiVc: 0,
    shearPass: true,
  };

  const stemTempHorizFaceExposed: RebarDesign = {
    description: 'Acero Horizontal por Temperatura (Cara Exterior Expuesta)',
    location: 'Pantalla Intradós (1/3 Ast)',
    Mu: 0,
    Vu: 0,
    d: d_stem_cm,
    b: 100,
    As_calc: Ast_exposed,
    As_min: Ast_exposed,
    As_design: Ast_exposed,
    barSelected: tempExposedSelection.bar.designation,
    spacingCm: tempExposedSelection.spacingCm,
    As_provided: tempExposedSelection.As_provided,
    phiVc: 0,
    shearPass: true,
  };

  const stemTempVertExposed: RebarDesign = {
    description: 'Acero Vertical de Montaje (Cara Exterior Expuesta)',
    location: 'Pantalla Intradós',
    Mu: 0,
    Vu: 0,
    d: d_stem_cm,
    b: 100,
    As_calc: 0.0015 * b * t_avg_cm,
    As_min: 0.0015 * b * t_avg_cm,
    As_design: 0.0015 * b * t_avg_cm,
    barSelected: vertExposedSelection.bar.designation,
    spacingCm: vertExposedSelection.spacingCm,
    As_provided: vertExposedSelection.As_provided,
    phiVc: 0,
    shearPass: true,
  };

  // ==========================================
  // 4. FOOTING TOE DESIGN (PUNTERA / PIE)
  // ==========================================
  // Upward ground pressure under toe acting as a cantilever fixed at the stem face
  // Pressure varies from q_toe to q_toe_face
  const q_toe = stability.q_toe;
  const q_heel = stability.q_heel;
  const q_slope = (q_toe - q_heel) / geometry.B;
  const q_toe_face = q_toe - q_slope * b1;
  
  // Downward loads on toe: concrete weight + soil over toe
  const W_toe_self = hz * materials.gamma_c;
  const W_toe_soil = Math.max(0, geometry.D_f - hz) * (soil.gamma_f || soil.gamma_s);
  const q_net_toe_tip = 1.4 * (q_toe - W_toe_self - W_toe_soil);
  const q_net_toe_face = 1.4 * (q_toe_face - W_toe_self - W_toe_soil);

  // Moment at toe face (tn*m/m)
  const Mu_toe = Math.max(0.1, (q_net_toe_face * Math.pow(b1, 2)) / 2 + ((q_net_toe_tip - q_net_toe_face) * Math.pow(b1, 2)) / 3);
  const Vu_toe = Math.max(0.1, ((q_net_toe_tip + q_net_toe_face) / 2) * b1);

  const t_footing_cm = hz * 100;
  const cover_footing_cm = materials.cover_footing || 7.5;
  const d_footing_cm = t_footing_cm - cover_footing_cm - 1.2;

  const As_min_footing = rho_min * b * d_footing_cm;
  const a_toe = d_footing_cm - Math.sqrt(Math.max(0, Math.pow(d_footing_cm, 2) - (2 * Mu_toe * 100000) / (phiFlex * 0.85 * fc * b)));
  const As_calc_toe = (Mu_toe * 100000) / (phiFlex * fy * (d_footing_cm - a_toe / 2));
  const As_design_toe = Math.max(As_calc_toe, As_min_footing);

  const toeBarSelection = selectOptimalRebar(As_design_toe, 5);
  const phiVc_toe_tn = (phiShear * 0.53 * Math.sqrt(fc) * b * d_footing_cm) / 1000;

  const toeDesign: RebarDesign = {
    description: 'Armadura Principal Inferior en Puntera (Pie de Zapata)',
    location: 'Puntera Inferior',
    Mu: Mu_toe,
    Vu: Vu_toe,
    d: d_footing_cm,
    b: 100,
    As_calc: As_calc_toe,
    As_min: As_min_footing,
    As_design: As_design_toe,
    barSelected: toeBarSelection.bar.designation,
    spacingCm: toeBarSelection.spacingCm,
    As_provided: toeBarSelection.As_provided,
    phiVc: phiVc_toe_tn,
    shearPass: phiVc_toe_tn >= Vu_toe,
  };

  // ==========================================
  // 5. FOOTING HEEL DESIGN (TALÓN POSTERIOR)
  // ==========================================
  // Downward loads on heel: soil weight + surcharge + heel self weight
  // Upward ground pressure under heel: q_heel to q_heel_face
  const q_heel_face = q_heel + q_slope * b2;
  const downward_heel = 1.4 * (h_stem * soil.gamma_s + hz * materials.gamma_c) + 1.7 * surcharge.q_uniform;
  const upward_heel_avg = 1.0 * ((q_heel + q_heel_face) / 2);
  const q_net_heel = Math.max(0.5, downward_heel - upward_heel_avg);

  const Mu_heel = Math.max(0.1, (q_net_heel * Math.pow(b2, 2)) / 2);
  const Vu_heel = Math.max(0.1, q_net_heel * b2);

  const a_heel = d_footing_cm - Math.sqrt(Math.max(0, Math.pow(d_footing_cm, 2) - (2 * Mu_heel * 100000) / (phiFlex * 0.85 * fc * b)));
  const As_calc_heel = (Mu_heel * 100000) / (phiFlex * fy * (d_footing_cm - a_heel / 2));
  const As_design_heel = Math.max(As_calc_heel, As_min_footing);

  const heelBarSelection = selectOptimalRebar(As_design_heel, 5);
  const phiVc_heel_tn = (phiShear * 0.53 * Math.sqrt(fc) * b * d_footing_cm) / 1000;

  const heelDesign: RebarDesign = {
    description: 'Armadura Principal Superior en Talón (Tracción Superior)',
    location: 'Talón Superior',
    Mu: Mu_heel,
    Vu: Vu_heel,
    d: d_footing_cm,
    b: 100,
    As_calc: As_calc_heel,
    As_min: As_min_footing,
    As_design: As_design_heel,
    barSelected: heelBarSelection.bar.designation,
    spacingCm: heelBarSelection.spacingCm,
    As_provided: heelBarSelection.As_provided,
    phiVc: phiVc_heel_tn,
    shearPass: phiVc_heel_tn >= Vu_heel,
  };

  // ==========================================
  // 6. FOOTING DISTRIBUTION STEEL (LONGITUDINAL)
  // ==========================================
  const As_dist_footing = 0.0018 * b * t_footing_cm;
  const distBarSelection = selectOptimalRebar(As_dist_footing, 4, 15, 25);

  const footingDistributionSteel: RebarDesign = {
    description: 'Acero de Distribución Longitudinal en Zapata',
    location: 'Zapata Inferior y Superior (Sentido Longitudinal)',
    Mu: 0,
    Vu: 0,
    d: d_footing_cm,
    b: 100,
    As_calc: As_dist_footing,
    As_min: As_dist_footing,
    As_design: As_dist_footing,
    barSelected: distBarSelection.bar.designation,
    spacingCm: distBarSelection.spacingCm,
    As_provided: distBarSelection.As_provided,
    phiVc: 0,
    shearPass: true,
  };

  // 7. Key Design (if present)
  let keyDesign: RebarDesign | undefined = undefined;
  if (geometry.hasKey && geometry.h_k > 0) {
    const Vu_key = 1.7 * pressures.totalHorizontalDriving;
    // Shear friction design: phi * Avf * fy * mu_f = Vu_key
    const mu_friction = 1.0; // concrete placed against hardened concrete
    const Avf_calc = (Vu_key * 1000) / (phiShear * fy * mu_friction);
    const keySelection = selectOptimalRebar(Math.max(Avf_calc, 0.0018 * b * (geometry.b_k * 100)), 4);

    keyDesign = {
      description: 'Acero de Cortante por Fricción en Dentellón',
      location: 'Dentellón / Llave de Corte',
      Mu: 0,
      Vu: Vu_key,
      d: geometry.b_k * 100 - cover_footing_cm,
      b: 100,
      As_calc: Avf_calc,
      As_min: 0.0018 * b * (geometry.b_k * 100),
      As_design: Math.max(Avf_calc, 0.0018 * b * (geometry.b_k * 100)),
      barSelected: keySelection.bar.designation,
      spacingCm: keySelection.spacingCm,
      As_provided: keySelection.As_provided,
      phiVc: 0,
      shearPass: true,
    };
  }

  return {
    stemBaseMoment_Mu: Mu_stem,
    stemBaseShear_Vu: Vu_stem,
    stemDesign,
    stemMidMoment_Mu: Mu_mid,
    stemMidDesign,
    cutoffHeightM: h_stem / 2,
    developmentLengthCm: Math.round(Ld_cm),
    stemTempHorizFaceEarth,
    stemTempHorizFaceExposed,
    stemTempVertExposed,
    toeMoment_Mu: Mu_toe,
    toeShear_Vu: Vu_toe,
    toeDesign,
    heelMoment_Mu: Mu_heel,
    heelShear_Vu: Vu_heel,
    heelDesign,
    footingDistributionSteel,
    keyDesign,
  };
}

export function calculateQuantities(
  geometry: GeometryData,
  structural: StructuralResults,
  materials: MaterialsE060Data
): QuantityTakeoff {
  const H = geometry.H;
  const hz = geometry.h_z;
  const h_stem = H - hz;
  const B = geometry.B;
  const bb = geometry.b_b;
  const bc = geometry.b_c;

  // Concrete Volume (m3/m)
  const vol_footing = B * hz;
  const vol_stem = ((bb + bc) / 2) * h_stem;
  const vol_key = geometry.hasKey ? geometry.b_k * geometry.h_k : 0;
  const concreteVolumeM3PerM = Number((vol_footing + vol_stem + vol_key).toFixed(3));

  // Formwork Area (m2/m)
  // Stem front face + stem back face + footing edges + crown top
  const formwork_stem_front = Math.sqrt(Math.pow(h_stem, 2) + Math.pow(bb - bc, 2));
  const formwork_stem_back = h_stem;
  const formwork_footing_edges = 2 * hz;
  const formworkAreaM2PerM = Number((formwork_stem_front + formwork_stem_back + formwork_footing_edges).toFixed(2));

  // Steel Reinforcement Takeoff (kg/m)
  const breakdown: { barType: string; lengthM: number; weightKg: number }[] = [];
  let totalSteelKg = 0;

  // Helper to add steel
  const addRebarTakeoff = (name: string, barDesig: string, spacingCm: number, lengthM: number, countMultiplier: number = 1) => {
    const bar = PERU_REBARS.find(r => r.designation === barDesig) || PERU_REBARS[2];
    const barsPerMeter = (100 / spacingCm) * countMultiplier;
    const totalLength = barsPerMeter * lengthM;
    const weight = totalLength * bar.weightKgM;
    totalSteelKg += weight;
    breakdown.push({
      barType: `${name} (${bar.designation} @ ${spacingCm}cm)`,
      lengthM: Number(totalLength.toFixed(2)),
      weightKg: Number(weight.toFixed(2)),
    });
  };

  // 1. Stem vertical main (continuous half + cutoff half)
  const stemMainLen = h_stem + hz + 0.5; // with hook into footing
  addRebarTakeoff('Refuerzo Vertical Pantalla Base', structural.stemDesign.barSelected, structural.stemDesign.spacingCm, stemMainLen, 0.5);
  addRebarTakeoff('Bastones Verticales Pantalla', structural.stemMidDesign.barSelected, structural.stemMidDesign.spacingCm, stemMainLen / 2 + 0.5, 0.5);

  // 2. Stem horizontal temperature steel (earth & exposed)
  addRebarTakeoff('Acero Temp. Horiz. Trasdós', structural.stemTempHorizFaceEarth.barSelected, structural.stemTempHorizFaceEarth.spacingCm, 1.0, h_stem * 100 / structural.stemTempHorizFaceEarth.spacingCm);
  addRebarTakeoff('Acero Temp. Horiz. Intradós', structural.stemTempHorizFaceExposed.barSelected, structural.stemTempHorizFaceExposed.spacingCm, 1.0, h_stem * 100 / structural.stemTempHorizFaceExposed.spacingCm);

  // 3. Toe bottom steel
  const toeLen = geometry.b_1 + bb + 0.3; // with hook
  addRebarTakeoff('Acero Inferior Puntera', structural.toeDesign.barSelected, structural.toeDesign.spacingCm, toeLen);

  // 4. Heel top steel
  const heelLen = (B - geometry.b_1) + 0.3; // with hook
  addRebarTakeoff('Acero Superior Talón', structural.heelDesign.barSelected, structural.heelDesign.spacingCm, heelLen);

  // 5. Footing longitudinal distribution steel
  addRebarTakeoff('Acero Distribución Zapata', structural.footingDistributionSteel.barSelected, structural.footingDistributionSteel.spacingCm, 1.0, 6);

  const steelWeightKgPerM = Number(totalSteelKg.toFixed(2));

  // Estimated Cost in Peruvian Soles (S/. per meter of retaining wall)
  // Unit prices typical in Peru:
  // Concreto f'c 210: S/. 380 / m3
  // Encofrado: S/. 65 / m2
  // Acero corrugado fy 4200: S/. 5.50 / kg
  const costConcrete = concreteVolumeM3PerM * 380;
  const costFormwork = formworkAreaM2PerM * 65;
  const costSteel = steelWeightKgPerM * 5.50;
  const costPerMeterPEN = Number((costConcrete + costFormwork + costSteel).toFixed(2));

  return {
    concreteVolumeM3PerM,
    formworkAreaM2PerM,
    steelWeightKgPerM,
    steelBreakdown: breakdown,
    costPerMeterPEN,
  };
}

export function analyzeRetainingWall(
  project: ProjectInfo,
  geometry: GeometryData,
  soil: SoilData,
  surcharge: SurchargeLoadsData,
  seismic: SeismicE030Data,
  materials: MaterialsE060Data
): FullWallAnalysis {
  // 1. Earth pressures
  const earthPressures = calculateEarthPressures(geometry, soil, surcharge, seismic);

  // 2. Static Forces & Moments Table
  const staticForces = buildForcesAndMomentsTable(geometry, soil, surcharge, earthPressures, materials, false);
  const stabilityStatic = calculateStability(geometry, soil, earthPressures, staticForces, false);

  // 3. Seismic Forces & Moments Table (if enabled)
  let stabilitySeismic: StabilityResults | undefined = undefined;
  if (seismic.enabled) {
    const seismicForces = buildForcesAndMomentsTable(geometry, soil, surcharge, earthPressures, materials, true);
    stabilitySeismic = calculateStability(geometry, soil, earthPressures, seismicForces, true);
  }

  // 4. Structural Design NTP E.060
  const structural = designStructuralElements(
    geometry,
    soil,
    surcharge,
    earthPressures,
    stabilityStatic,
    materials
  );

  // 5. Quantity Takeoff and Costs
  const quantities = calculateQuantities(geometry, structural, materials);

  return {
    project,
    geometry,
    soil,
    surcharge,
    seismic,
    materials,
    earthPressures,
    forcesTable: staticForces.table,
    stabilityStatic,
    stabilitySeismic,
    structural,
    quantities,
  };
}

export function preDimensionWall(
  H: number,
  phi: number = 30,
  wallType: string = 'cantilever'
): Partial<GeometryData> {
  // Pre-dimensioning rules from Peruvian civil engineering & MTC practices:
  // Base B: 0.50*H to 0.70*H for granular soils, up to 0.80*H for seismic
  const B = Number(Math.max(1.8, Math.round(0.60 * H * 10) / 10).toFixed(2));
  // Footing thickness hz: H/10 to H/12 (minimum 0.35m)
  const h_z = Number(Math.max(0.35, Math.round((H / 10) * 10) / 10).toFixed(2));
  // Toe width b1: B/3
  const b_1 = Number(Math.max(0.40, Math.round((B / 3) * 10) / 10).toFixed(2));
  // Crown thickness bc: min 0.30m
  const b_c = 0.30;
  // Stem base thickness bb: H/10 to H/12
  const b_b = Number(Math.max(0.35, Math.round(((H - h_z) * 0.09) * 10) / 10).toFixed(2));
  // Embedment depth Df: min 0.80m per NTP E.050
  const D_f = Number(Math.max(0.80, Math.round(h_z + 0.40 * 10) / 10).toFixed(2));

  return {
    B,
    h_z,
    b_1,
    b_c,
    b_b,
    D_f,
  };
}

export function optimizeWallGeometry(
  currentAnalysis: FullWallAnalysis
): GeometryData {
  const { geometry, soil, surcharge, seismic, materials, project } = currentAnalysis;
  const H = geometry.H;
  
  // Search optimal base width B, toe b_1, heel b_2, and footing thickness h_z
  let bestGeometry = { ...geometry };
  let minCost = Infinity;

  // B range: 0.45*H to 0.85*H
  const minB = Math.max(1.5, Math.round(0.45 * H * 10) / 10);
  const maxB = Math.max(minB + 0.5, Math.round(0.90 * H * 10) / 10);
  
  // hz range: 0.10*H to 0.15*H
  const minHz = Math.max(0.35, Math.round(0.08 * H * 10) / 10);
  const maxHz = Math.max(minHz + 0.2, Math.round(0.16 * H * 10) / 10);

  for (let B_test = minB; B_test <= maxB; B_test += 0.10) {
    for (let hz_test = minHz; hz_test <= maxHz; hz_test += 0.05) {
      // Test toe ratios: 0.25 to 0.35 of B
      for (let toeRatio = 0.25; toeRatio <= 0.35; toeRatio += 0.05) {
        const b1_test = Math.round(B_test * toeRatio * 100) / 100;
        const bb_test = Math.max(0.30, Math.round(0.08 * (H - hz_test) * 100) / 100);
        const bc_test = Math.max(0.25, Math.round(0.30 * 100) / 100);

        if (b1_test + bb_test >= B_test) continue;

        const candidateGeo: GeometryData = {
          ...geometry,
          B: Number(B_test.toFixed(2)),
          h_z: Number(hz_test.toFixed(2)),
          b_1: Number(b1_test.toFixed(2)),
          b_b: Number(bb_test.toFixed(2)),
          b_c: Number(bc_test.toFixed(2)),
        };

        const testAnalysis = analyzeRetainingWall(project, candidateGeo, soil, surcharge, seismic, materials);
        
        const staticOk = testAnalysis.stabilityStatic.overallStabilityPass;
        const seismicOk = !seismic.enabled || (testAnalysis.stabilitySeismic?.overallStabilityPass ?? true);
        const shearOk = testAnalysis.structural.stemDesign.shearPass;

        if (staticOk && seismicOk && shearOk) {
          const cost = testAnalysis.quantities.costPerMeterPEN;
          if (cost < minCost) {
            minCost = cost;
            bestGeometry = candidateGeo;
          }
        }
      }
    }
  }

  return bestGeometry;
}
