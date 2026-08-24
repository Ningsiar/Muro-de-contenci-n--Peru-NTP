export type WallType = 'cantilever' | 'gravity' | 'cantilever_key' | 'counterfort' | 'l_shaped';

export interface ProjectInfo {
  name: string;
  code: string;
  location: string;
  region: string;
  engineer: string;
  cipNumber: string;
  client: string;
  date: string;
  notes: string;
}

export interface GeometryData {
  wallType: WallType;
  H: number;          // Total wall height from foundation base (m)
  D_f: number;        // Foundation embedment depth (m)
  b_c: number;        // Stem top thickness / corona (m)
  b_b: number;        // Stem bottom thickness (m)
  B: number;          // Base footing width (m)
  b_1: number;        // Toe width / puntera (m)
  h_z: number;        // Footing slab thickness / peralte zapata (m)
  
  // Backfill slope
  beta: number;       // Backfill surface slope angle (deg)
  
  // Stem slope / batter
  frontSlope: number; // Inclinación paramento exterior (1:n)
  
  // Key / Dentellón (if wallType === 'cantilever_key' or hasKey)
  hasKey: boolean;
  h_k: number;        // Key depth (m)
  b_k: number;        // Key width (m)
  x_k: number;        // Key distance from toe (m)
  
  // Counterforts (if wallType === 'counterfort')
  s_c: number;        // Counterfort spacing center-to-center (m)
  t_c: number;        // Counterfort thickness (m)
}

export interface SoilData {
  // Backfill Soil (Relleno)
  gamma_s: number;    // Moist unit weight (tn/m3 or kN/m3 - we use tn/m3)
  gamma_sat: number;  // Saturated unit weight (tn/m3)
  phi: number;        // Internal friction angle (deg)
  c: number;          // Cohesion (tn/m2)
  delta_wall: number; // Friction angle between wall and soil (deg)
  
  // Foundation Soil (Suelo de Cimentación)
  gamma_f: number;    // Unit weight of foundation soil (tn/m3)
  phi_f: number;      // Friction angle of foundation soil (deg)
  c_f: number;        // Cohesion of foundation soil (tn/m2)
  delta_base: number; // Base friction angle (deg) -> or mu = tan(delta_base)
  adhesion: number;   // Base adhesion ca (tn/m2)
  q_adm: number;      // Allowable soil bearing capacity (kg/cm2) -> converted to tn/m2 (*10)
  Es: number;         // Modulus of elasticity of foundation soil (tn/m2)
  nu: number;         // Poisson ratio
  
  // Water table (Nivel Freático)
  hasWaterTable: boolean;
  H_w: number;        // Water table height from footing base (m)
  
  // Passive pressure consideration
  considerPassive: boolean;
  Kp_reduction: number; // Reduction factor for passive resistance (e.g. 0.50 or 0.67)
}

export interface SurchargeLoadsData {
  q_uniform: number;   // Uniform surcharge load q (tn/m2)
  trafficType: 'none' | 'pedestrian' | 'light_traffic' | 'heavy_traffic_mtc' | 'custom';
  hasLineLoad: boolean;
  P_line: number;      // Concentrated line load at top/behind wall (tn/m)
  x_line: number;      // Distance of line load from front edge (m)
  barrierLoad: number; // Impact or railing load at crown (tn/m)
}

export interface SeismicE030Data {
  enabled: boolean;
  zone: 1 | 2 | 3 | 4;         // Zona Sísmica NTP E.030 (Z1=0.10, Z2=0.25, Z3=0.35, Z4=0.45)
  soilProfile: 'S0' | 'S1' | 'S2' | 'S3'; // Perfil de suelo
  useCategory: 'A' | 'B' | 'C'; // A=Esencial (U=1.5), B=Importante (U=1.3), C=Común (U=1.0)
  R_factor: number;            // Coeficiente de reducción sísmica R (típico 1.0 a 1.5 para muros)
  
  // Seismic coefficients (calculated or manual)
  autoCoefficients: boolean;
  k_h: number;                 // Coeficiente sísmico horizontal
  k_v: number;                 // Coeficiente sísmico vertical
  seismicMethod: 'mononobe_okabe' | 'seed_whitman';
}

export interface MaterialsE060Data {
  fc: number;        // Compressive strength of concrete (kg/cm2), e.g. 210, 280
  fy: number;        // Yield strength of steel rebar (kg/cm2), e.g. 4200
  gamma_c: number;   // Unit weight of reinforced concrete (tn/m3), e.g. 2.40 (or 2.30 for cyclopean)
  cover_stem: number;// Recubrimiento en pantalla (cm), e.g. 5 cm
  cover_footing: number; // Recubrimiento en zapata (cm), e.g. 7.5 cm
  cyclopeanStonePercent?: number; // Para muro de gravedad ciclópeo (ej. 30% PG)
}

export interface RebarOption {
  designation: string; // e.g. 'Ø 3/8"', 'Ø 1/2"', 'Ø 5/8"', 'Ø 3/4"', 'Ø 1"'
  barNumber: number;   // 3, 4, 5, 6, 8
  diameterMm: number;  // 9.5, 12.7, 15.9, 19.1, 25.4
  areaCm2: number;     // 0.71, 1.29, 1.99, 2.84, 5.10
  weightKgM: number;   // 0.56, 0.99, 1.55, 2.24, 3.97
}

export interface CalculationForceRow {
  item: string;
  description: string;
  shape: string;
  areaOrVolume: number;
  gamma: number;
  verticalForce: number;   // V (tn/m)
  horizontalForce: number; // H (tn/m)
  leverArmX: number;       // Brazo X desde el punto de giro (Puntera) (m)
  leverArmY: number;       // Brazo Y desde la base de zapata (m)
  momentResisting: number; // M_R = V * X (tn*m/m)
  momentOverturning: number;// M_O = H * Y (tn*m/m)
}

export interface EarthPressureResults {
  Ka: number;              // Active earth pressure coefficient
  Kp: number;              // Passive earth pressure coefficient
  Kae: number;             // Mononobe-Okabe seismic active coefficient
  deltaKae: number;        // Seismic active increment (Kae - Ka)
  
  // Forces
  P_active_static: number; // Static active force (tn/m)
  y_active_static: number; // Application height from footing base (m)
  
  P_surcharge: number;     // Surcharge force (tn/m)
  y_surcharge: number;     // Application height (m)
  
  P_water: number;         // Hydrostatic water force (tn/m)
  y_water: number;         // Application height (m)
  
  P_seismic_dynamic: number; // Dynamic seismic increment Delta_Pae (tn/m)
  y_seismic_dynamic: number; // Application height (~0.6*H) (m)
  
  P_passive: number;       // Passive resistance force at toe (tn/m)
  
  totalHorizontalDriving: number; // Total sliding force (tn/m)
}

export interface StabilityResults {
  sumVerticalForces: number;     // Sum V (tn/m)
  sumHorizontalForces: number;   // Sum H (tn/m)
  sumResistingMoments: number;   // Sum MR (tn*m/m)
  sumOverturningMoments: number; // Sum MO (tn*m/m)
  
  // Overturning Factor of Safety
  FS_overturning: number;
  FS_overturning_required: number;
  overturningPass: boolean;
  
  // Sliding Factor of Safety
  frictionForce: number;         // N * tan(delta_b)
  cohesionForce: number;         // B * ca
  totalResistingSliding: number; // friction + cohesion + passive
  FS_sliding: number;
  FS_sliding_required: number;
  slidingPass: boolean;
  
  // Resultant location & Eccentricity
  x_resultant: number;           // Distance from toe (m)
  eccentricity: number;          // e = B/2 - x_resultant (m)
  e_max_allowable: number;       // B / 6 (m)
  inMiddleThird: boolean;
  
  // Soil bearing pressures
  q_toe: number;                 // Soil pressure at toe (tn/m2)
  q_heel: number;                // Soil pressure at heel (tn/m2)
  q_max: number;                 // Max contact pressure (tn/m2)
  q_adm_tn_m2: number;           // Allowable soil capacity (tn/m2)
  bearingPass: boolean;
  
  // Settlement (Asentamiento elástico)
  elasticSettlementCm: number;
  settlementPass: boolean;
  
  // Status summary
  overallStabilityPass: boolean;
}

export interface RebarDesign {
  description: string;
  location: string;
  Mu: number;           // Factored moment (tn*m/m)
  Vu: number;           // Factored shear (tn/m)
  d: number;            // Effective depth (cm)
  b: number;            // Unit width = 100 cm
  As_calc: number;      // Calculated required steel area (cm2/m)
  As_min: number;       // Minimum steel area (cm2/m)
  As_design: number;    // As used for bar selection (cm2/m)
  barSelected: string;  // e.g. 'Ø 5/8"'
  spacingCm: number;    // e.g. 20 cm
  As_provided: number;  // Actual steel area provided (cm2/m)
  phiVc: number;        // Concrete shear strength (tn/m)
  shearPass: boolean;
}

export interface StructuralResults {
  // Stem / Pantalla
  stemBaseMoment_Mu: number;
  stemBaseShear_Vu: number;
  stemDesign: RebarDesign;
  
  // Cutoff bar (Bastones) at stem mid-height
  stemMidMoment_Mu: number;
  stemMidDesign: RebarDesign;
  cutoffHeightM: number;
  developmentLengthCm: number;
  
  // Temperature & Shrinkage steel in stem
  stemTempHorizFaceEarth: RebarDesign;
  stemTempHorizFaceExposed: RebarDesign;
  stemTempVertExposed: RebarDesign;
  
  // Footing Toe / Puntera
  toeMoment_Mu: number;
  toeShear_Vu: number;
  toeDesign: RebarDesign;
  
  // Footing Heel / Talón
  heelMoment_Mu: number;
  heelShear_Vu: number;
  heelDesign: RebarDesign;
  
  // Footing Longitudinal / Distribution steel
  footingDistributionSteel: RebarDesign;
  
  // Key / Dentellón (if present)
  keyDesign?: RebarDesign;
}

export interface QuantityTakeoff {
  concreteVolumeM3PerM: number;
  formworkAreaM2PerM: number;
  steelWeightKgPerM: number;
  steelBreakdown: {
    barType: string;
    lengthM: number;
    weightKg: number;
  }[];
  costPerMeterPEN: number; // Estimated cost in Peruvian Soles (S/.)
}

export interface FullWallAnalysis {
  project: ProjectInfo;
  geometry: GeometryData;
  soil: SoilData;
  surcharge: SurchargeLoadsData;
  seismic: SeismicE030Data;
  materials: MaterialsE060Data;
  
  earthPressures: EarthPressureResults;
  forcesTable: CalculationForceRow[];
  stabilityStatic: StabilityResults;
  stabilitySeismic?: StabilityResults;
  structural: StructuralResults;
  quantities: QuantityTakeoff;
}
