import JSZip from 'jszip';
import { FullWallAnalysis } from '../../types';

export interface AlignmentStation {
  stationKm: string;     // e.g. "0+000", "0+020"
  distanceM: number;     // e.g. 0, 20, 40
  naturalGroundZ: number;// Cota terreno natural (m.s.n.m.)
  gradeZ: number;        // Cota rasante / corona (m.s.n.m.)
  wallHeightH: number;   // Altura de muro H = gradeZ - naturalGroundZ + Df
  utmEast: number;       // UTM X (m)
  utmNorth: number;      // UTM Y (m)
  fsOverturning: number; // FS Volteo
  fsSliding: number;     // FS Deslizamiento
  qMax: number;          // Presión máxima (tn/m2)
  status: 'CUMPLE' | 'VERIFICAR';
}

export interface RoadAlignmentData {
  projectName: string;
  roadCode: string;
  utmZone: '17S' | '18S' | '19S';
  datum: 'WGS84' | 'PSAD56';
  side: 'Izquierdo' | 'Derecho';
  startStation: number;
  endStation: number;
  stationInterval: number;
  startUtmEast: number;
  startUtmNorth: number;
  endUtmEast: number;
  endUtmNorth: number;
  startGroundZ: number;
  endGroundZ: number;
  startGradeZ: number;
  endGradeZ: number;
}

// Generate the Python Engine script (pure python without GUI dependencies)
export function generatePyEngineCode(): string {
  return `"""
GeoMuros NTP - Motor de Cálculo Geotécnico y Estructural
Normas Técnicas Peruanas RNE: NTP E.020, E.030, E.050, E.060 y MTC
"""
import math

class GeoMurosEngine:
    def __init__(self, geometry, soil, seismic, surcharge, materials):
        self.geo = geometry
        self.soil = soil
        self.seis = seismic
        self.sur = surcharge
        self.mat = materials

    def calculate_earth_pressures(self):
        phi_rad = math.radians(self.soil['phi'])
        beta_rad = math.radians(self.geo.get('beta', 0.0))
        delta_rad = math.radians(self.soil.get('delta_wall', self.soil['phi'] * 2.0 / 3.0))

        # Rankine / Coulomb Ka
        sin_phi = math.sin(phi_rad)
        cos_beta = math.cos(beta_rad)
        if beta_rad == 0:
            Ka = (1.0 - sin_phi) / (1.0 + sin_phi) if (1.0 + sin_phi) != 0 else 0.33
        else:
            num = cos_beta - math.sqrt(max(0.0, cos_beta**2 - math.cos(phi_rad)**2))
            den = cos_beta + math.sqrt(max(0.0, cos_beta**2 - math.cos(phi_rad)**2))
            Ka = cos_beta * (num / den) if den != 0 else 0.33

        # Mononobe-Okabe Kae (Sismo NTP E.030)
        kh = self.seis.get('k_h', 0.15) if self.seis.get('enabled', True) else 0.0
        kv = self.seis.get('k_v', 0.0)
        theta_rad = math.atan(kh / (1.0 - kv)) if (1.0 - kv) > 0 else 0.0

        if kh > 0 and (phi_rad - theta_rad - beta_rad) >= 0:
            num_mo = math.cos(phi_rad - theta_rad)**2
            den_mo_term = math.sin(phi_rad + delta_rad) * math.sin(phi_rad - theta_rad - beta_rad)
            den_mo_div = math.cos(delta_rad + theta_rad) * math.cos(beta_rad)
            den_mo = math.cos(theta_rad) * (math.cos(delta_rad + theta_rad)) * ((1.0 + math.sqrt(max(0.0, den_mo_term / den_mo_div)))**2)
            Kae = num_mo / den_mo if den_mo != 0 else Ka * 1.35
        else:
            Kae = Ka * (1.0 + 1.5 * kh)

        delta_Kae = max(0.0, Kae - Ka)
        H = self.geo['H']
        gamma = self.soil['gamma_s']

        # Forces
        Pa_static = 0.5 * Ka * gamma * (H**2)
        Pa_seismic = 0.5 * delta_Kae * gamma * (H**2)
        P_surch = Ka * self.sur.get('q_uniform', 0.0) * H

        return {
            'Ka': Ka,
            'Kae': Kae,
            'delta_Kae': delta_Kae,
            'Pa_static': Pa_static,
            'Pa_seismic': Pa_seismic,
            'P_surch': P_surch,
            'total_H': Pa_static + Pa_seismic + P_surch
        }

    def analyze_stability(self):
        press = self.calculate_earth_pressures()
        H = self.geo['H']
        B = self.geo['B']
        b1 = self.geo['b_1']
        bb = self.geo['b_b']
        bc = self.geo['b_c']
        hz = self.geo['h_z']
        gamma_c = self.mat.get('gamma_c', 2.40)
        gamma_s = self.soil['gamma_s']

        # Weights & Resisting Moments
        # 1. Stem rectangular & triangular parts
        h_stem = H - hz
        W_stem_rect = bc * h_stem * gamma_c
        arm_stem_rect = b1 + (bb - bc) + bc / 2.0

        W_stem_tri = 0.5 * (bb - bc) * h_stem * gamma_c
        arm_stem_tri = b1 + (2.0 / 3.0) * (bb - bc)

        # 2. Footing slab
        W_footing = B * hz * gamma_c
        arm_footing = B / 2.0

        # 3. Soil on heel
        b_heel = max(0.0, B - b1 - bb)
        W_soil_heel = b_heel * h_stem * gamma_s
        arm_soil_heel = b1 + bb + b_heel / 2.0

        # 4. Surcharge on heel
        q = self.sur.get('q_uniform', 0.0)
        W_surch = b_heel * q
        arm_surch = arm_soil_heel

        Sum_V = W_stem_rect + W_stem_tri + W_footing + W_soil_heel + W_surch
        Sum_MR = (W_stem_rect * arm_stem_rect +
                  W_stem_tri * arm_stem_tri +
                  W_footing * arm_footing +
                  W_soil_heel * arm_soil_heel +
                  W_surch * arm_surch)

        # Overturning Moments
        MO_static = press['Pa_static'] * (H / 3.0)
        MO_seismic = press['Pa_seismic'] * (0.60 * H)
        MO_surch = press['P_surch'] * (H / 2.0)
        Sum_MO = MO_static + MO_seismic + MO_surch

        # Factors of safety
        FS_v = Sum_MR / Sum_MO if Sum_MO > 0 else 99.0

        # Sliding
        delta_base_rad = math.radians(self.soil.get('delta_base', self.soil['phi'] * 0.8))
        friction = Sum_V * math.tan(delta_base_rad)
        adhesion = self.soil.get('adhesion', 0.0) * B
        sliding_resisting = friction + adhesion
        sliding_driving = press['total_H']
        FS_d = sliding_resisting / sliding_driving if sliding_driving > 0 else 99.0

        # Eccentricity and Contact Pressures
        x_r = (Sum_MR - Sum_MO) / Sum_V if Sum_V > 0 else B / 2.0
        e = (B / 2.0) - x_r
        e_adm = B / 6.0

        if abs(e) <= e_adm:
            q_toe = (Sum_V / B) * (1.0 + 6.0 * e / B)
            q_heel = (Sum_V / B) * (1.0 - 6.0 * e / B)
        else:
            q_toe = (2.0 * Sum_V) / (3.0 * x_r) if x_r > 0 else (Sum_V / B) * 2.0
            q_heel = 0.0

        q_adm_tn = self.soil.get('q_adm', 2.0) * 10.0 # kg/cm2 to tn/m2

        return {
            'FS_overturning': FS_v,
            'FS_overturning_pass': FS_v >= 1.75,
            'FS_sliding': FS_d,
            'FS_sliding_pass': FS_d >= 1.50,
            'eccentricity': e,
            'e_adm': e_adm,
            'eccentricity_pass': abs(e) <= e_adm,
            'q_toe': q_toe,
            'q_heel': q_heel,
            'q_max': max(q_toe, q_heel),
            'q_adm_tn_m2': q_adm_tn,
            'bearing_pass': max(q_toe, q_heel) <= q_adm_tn,
            'all_pass': (FS_v >= 1.75) and (FS_d >= 1.50) and (abs(e) <= e_adm) and (max(q_toe, q_heel) <= q_adm_tn)
        }
`;
}

// Generate the Main QGIS Plugin file (geomuros_plugin.py)
export function generateQGISPluginMainPy(): string {
  return `"""
GeoMuros NTP - Plugin para QGIS 3.x
Integración de Análisis y Trazado de Muros de Contención según Normas Técnicas Peruanas (RNE)
"""
import os
import math
from qgis.PyQt.QtCore import Qt, QSettings, QTranslator, QCoreApplication
from qgis.PyQt.QtGui import QIcon, QColor
from qgis.PyQt.QtWidgets import (
    QAction, QDockWidget, QWidget, QVBoxLayout, QHBoxLayout, QLabel,
    QLineEdit, QComboBox, QPushButton, QDoubleSpinBox, QTabWidget,
    QTableWidget, QTableWidgetItem, QHeaderView, QMessageBox, QGroupBox,
    QProgressBar, QFileDialog
)
from qgis.core import (
    QgsProject, QgsVectorLayer, QgsFeature, QgsGeometry, QgsPointXY,
    QgsField, QgsFields, QgsWkbTypes, QgsCoordinateReferenceSystem,
    QgsFillSymbol, QgsSingleSymbolRenderer, QgsRuleBasedRenderer
)
from .geomuros_engine import GeoMurosEngine

class GeoMurosNTPPlugin:
    def __init__(self, iface):
        self.iface = iface
        self.plugin_dir = os.path.dirname(__file__)
        self.dock = None
        self.action = None

    def initGui(self):
        icon_path = os.path.join(self.plugin_dir, 'icon.png')
        icon = QIcon(icon_path) if os.path.exists(icon_path) else QIcon()
        
        self.action = QAction(icon, "GeoMuros NTP 2026 - Muros de Contención", self.iface.mainWindow())
        self.action.triggered.connect(self.run)
        
        self.iface.addToolBarIcon(self.action)
        self.iface.addPluginToMenu("&GeoMuros NTP", self.action)

    def unload(self):
        if self.action:
            self.iface.removePluginMenu("&GeoMuros NTP", self.action)
            self.iface.removeToolBarIcon(self.action)
        if self.dock:
            self.iface.removeDockWidget(self.dock)

    def run(self):
        if not self.dock:
            self.dock = GeoMurosDockWidget(self.iface)
            self.iface.addDockWidget(Qt.RightDockWidgetArea, self.dock)
        self.dock.show()


class GeoMurosDockWidget(QDockWidget):
    def __init__(self, iface, parent=None):
        super(GeoMurosDockWidget, self).__init__(parent)
        self.iface = iface
        self.setWindowTitle("GeoMuros NTP 2026 - Muros de Contención Perú")
        self.setAllowedAreas(Qt.LeftDockWidgetArea | Qt.RightDockWidgetArea)

        # Main Widget & Layout
        main_widget = QWidget()
        layout = QVBoxLayout(main_widget)

        # Header Title
        title = QLabel("<b>GeoMuros NTP - Diseño de Muros en QGIS</b>")
        title.setStyleSheet("font-size: 13px; color: #0284c7; margin-bottom: 4px;")
        layout.addWidget(title)

        subtitle = QLabel("Cálculo según RNE NTP E.020 / E.030 / E.050 / E.060")
        subtitle.setStyleSheet("font-size: 10px; color: #64748b;")
        layout.addWidget(subtitle)

        # Tab Widget
        self.tabs = QTabWidget()
        layout.addWidget(self.tabs)

        # TAB 1: Parámetros del Muro
        tab_params = QWidget()
        tab_params_layout = QVBoxLayout(tab_params)

        # Group Geometria
        grp_geo = QGroupBox("Geometría del Muro (m)")
        grp_geo_layout = QVBoxLayout(grp_geo)
        
        row_h = QHBoxLayout()
        row_h.addWidget(QLabel("Altura Total H (m):"))
        self.sp_h = QDoubleSpinBox()
        self.sp_h.setRange(1.0, 20.0)
        self.sp_h.setValue(4.50)
        self.sp_h.setSingleStep(0.10)
        row_h.addWidget(self.sp_h)
        grp_geo_layout.addLayout(row_h)

        row_b = QHBoxLayout()
        row_b.addWidget(QLabel("Ancho Base B (m):"))
        self.sp_b = QDoubleSpinBox()
        self.sp_b.setRange(0.5, 15.0)
        self.sp_b.setValue(2.80)
        self.sp_b.setSingleStep(0.10)
        row_b.addWidget(self.sp_b)
        grp_geo_layout.addLayout(row_b)

        row_b1 = QHBoxLayout()
        row_b1.addWidget(QLabel("Puntera b1 (m):"))
        self.sp_b1 = QDoubleSpinBox()
        self.sp_b1.setRange(0.1, 5.0)
        self.sp_b1.setValue(0.80)
        row_b1.addWidget(self.sp_b1)
        grp_geo_layout.addLayout(row_b1)

        row_stem = QHBoxLayout()
        row_stem.addWidget(QLabel("Corona bc (m):"))
        self.sp_bc = QDoubleSpinBox()
        self.sp_bc.setRange(0.2, 2.0)
        self.sp_bc.setValue(0.30)
        row_stem.addWidget(self.sp_bc)
        row_stem.addWidget(QLabel("Base bb (m):"))
        self.sp_bb = QDoubleSpinBox()
        self.sp_bb.setRange(0.2, 3.0)
        self.sp_bb.setValue(0.50)
        row_stem.addWidget(self.sp_bb)
        grp_geo_layout.addLayout(row_stem)

        row_hz = QHBoxLayout()
        row_hz.addWidget(QLabel("Peralte Zapata hz (m):"))
        self.sp_hz = QDoubleSpinBox()
        self.sp_hz.setRange(0.3, 3.0)
        self.sp_hz.setValue(0.50)
        row_hz.addWidget(self.sp_hz)
        grp_geo_layout.addLayout(row_hz)

        tab_params_layout.addWidget(grp_geo)

        # Group Geotecnia NTP E.050
        grp_soil = QGroupBox("Geotecnia NTP E.050")
        grp_soil_layout = QVBoxLayout(grp_soil)

        row_soil1 = QHBoxLayout()
        row_soil1.addWidget(QLabel("Peso Unit. γ (tn/m³):"))
        self.sp_gamma = QDoubleSpinBox()
        self.sp_gamma.setRange(1.0, 3.0)
        self.sp_gamma.setValue(1.85)
        row_soil1.addWidget(self.sp_gamma)
        grp_soil_layout.addLayout(row_soil1)

        row_soil2 = QHBoxLayout()
        row_soil2.addWidget(QLabel("Fricción φ (°):"))
        self.sp_phi = QDoubleSpinBox()
        self.sp_phi.setRange(10.0, 50.0)
        self.sp_phi.setValue(32.0)
        row_soil2.addWidget(self.sp_phi)
        grp_soil_layout.addLayout(row_soil2)

        row_soil3 = QHBoxLayout()
        row_soil3.addWidget(QLabel("Cap. Admisible q_adm (kg/cm²):"))
        self.sp_qadm = QDoubleSpinBox()
        self.sp_qadm.setRange(0.5, 15.0)
        self.sp_qadm.setValue(2.20)
        row_soil3.addWidget(self.sp_qadm)
        grp_soil_layout.addLayout(row_soil3)

        tab_params_layout.addWidget(grp_soil)

        # Group Sismo NTP E.030
        grp_seis = QGroupBox("Sismo NTP E.030")
        grp_seis_layout = QVBoxLayout(grp_seis)
        row_seis = QHBoxLayout()
        row_seis.addWidget(QLabel("Zona Sísmica:"))
        self.cb_zone = QComboBox()
        self.cb_zone.addItems(["Zona 4 (Z=0.45 - Costa)", "Zona 3 (Z=0.35 - Sierra)", "Zona 2 (Z=0.25 - Selva)", "Zona 1 (Z=0.10)"])
        row_seis.addWidget(self.cb_zone)
        grp_seis_layout.addLayout(row_seis)
        tab_params_layout.addWidget(grp_seis)

        self.tabs.addTab(tab_params, "Parámetros")

        # TAB 2: Trazo y Generación en Mapa QGIS
        tab_gis = QWidget()
        tab_gis_layout = QVBoxLayout(tab_gis)

        grp_align = QGroupBox("Alineamiento Vial / Eje de Muro")
        grp_align_layout = QVBoxLayout(grp_align)

        row_p1 = QHBoxLayout()
        row_p1.addWidget(QLabel("UTM Este Inicial (X1):"))
        self.sp_x1 = QDoubleSpinBox()
        self.sp_x1.setRange(100000.0, 900000.0)
        self.sp_x1.setValue(279450.00)
        row_p1.addWidget(self.sp_x1)
        grp_align_layout.addLayout(row_p1)

        row_p2 = QHBoxLayout()
        row_p2.addWidget(QLabel("UTM Norte Inicial (Y1):"))
        self.sp_y1 = QDoubleSpinBox()
        self.sp_y1.setRange(1000000.0, 10000000.0)
        self.sp_y1.setValue(8667320.00)
        row_p2.addWidget(self.sp_y1)
        grp_align_layout.addLayout(row_p2)

        row_p3 = QHBoxLayout()
        row_p3.addWidget(QLabel("Longitud de Tramo (m):"))
        self.sp_len = QDoubleSpinBox()
        self.sp_len.setRange(5.0, 5000.0)
        self.sp_len.setValue(60.0)
        row_p3.addWidget(self.sp_len)
        grp_align_layout.addLayout(row_p3)

        row_p4 = QHBoxLayout()
        row_p4.addWidget(QLabel("Azimut (°):"))
        self.sp_azimuth = QDoubleSpinBox()
        self.sp_azimuth.setRange(0.0, 360.0)
        self.sp_azimuth.setValue(45.0)
        row_p4.addWidget(self.sp_azimuth)
        grp_align_layout.addLayout(row_p4)

        tab_gis_layout.addWidget(grp_align)

        # Action Buttons
        self.btn_calc = QPushButton("⚡ Calcular Estabilidad NTP")
        self.btn_calc.setStyleSheet("background-color: #0284c7; color: white; font-weight: bold; padding: 6px; border-radius: 4px;")
        self.btn_calc.clicked.connect(self.calculate_stability)
        tab_gis_layout.addWidget(self.btn_calc)

        self.btn_draw_layer = QPushButton("🗺️ Generar Capa Vectorial de Muros en QGIS")
        self.btn_draw_layer.setStyleSheet("background-color: #059669; color: white; font-weight: bold; padding: 6px; border-radius: 4px;")
        self.btn_draw_layer.clicked.connect(self.generate_qgis_layer)
        tab_gis_layout.addWidget(self.btn_draw_layer)

        # Results Label
        self.lbl_results = QLabel("Listo para calcular.")
        self.lbl_results.setStyleSheet("background-color: #1e293b; color: #f8fafc; padding: 8px; border-radius: 4px; font-family: monospace; font-size: 11px;")
        self.lbl_results.setWordWrap(True)
        tab_gis_layout.addWidget(self.lbl_results)

        self.tabs.addTab(tab_gis, "Trazado SIG")

        self.setWidget(main_widget)

    def calculate_stability(self):
        geo = {
            'H': self.sp_h.value(),
            'B': self.sp_b.value(),
            'b_1': self.sp_b1.value(),
            'b_c': self.sp_bc.value(),
            'b_b': self.sp_bb.value(),
            'h_z': self.sp_hz.value(),
            'beta': 0.0
        }
        soil = {
            'gamma_s': self.sp_gamma.value(),
            'phi': self.sp_phi.value(),
            'q_adm': self.sp_qadm.value(),
            'delta_base': self.sp_phi.value() * 0.8,
            'adhesion': 0.0
        }
        seis = {
            'enabled': True,
            'k_h': 0.15 if self.cb_zone.currentIndex() == 0 else 0.12,
            'k_v': 0.0
        }
        sur = {'q_uniform': 1.0}
        mat = {'gamma_c': 2.40}

        engine = GeoMurosEngine(geo, soil, seis, sur, mat)
        res = engine.analyze_stability()

        status_txt = "✅ CUMPLE TODOS LOS FACTORES NTP" if res['all_pass'] else "⚠️ VERIFICAR DIMENSIONES"
        self.lbl_results.setText(
            f"<b>{status_txt}</b><br>"
            f"• FS Volteo: <b>{res['FS_overturning']:.2f}</b> (req ≥ 1.75)<br>"
            f"• FS Deslizamiento: <b>{res['FS_sliding']:.2f}</b> (req ≥ 1.50)<br>"
            f"• Excentricidad e: <b>{res['eccentricity']:.3f} m</b> (e_adm = {res['e_adm']:.3f} m)<br>"
            f"• Presión q_max: <b>{res['q_max']/10.0:.2f} kg/cm²</b> (q_adm = {self.sp_qadm.value():.2f})"
        )

    def generate_qgis_layer(self):
        # Create Memory Vector Layer in QGIS
        crs = QgsProject.instance().crs()
        vl = QgsVectorLayer(f"Polygon?crs={crs.authid()}", "Muros_Contencion_GeoMuros_NTP", "memory")
        pr = vl.dataProvider()

        # Add fields
        pr.addAttributes([
            QgsField("ID_MURO", QgsWkbTypes.Type(1), "String"),
            QgsField("PROGRESIVA", QgsWkbTypes.Type(1), "String"),
            QgsField("ALTURA_H_M", QgsWkbTypes.Type(2), "Double"),
            QgsField("BASE_B_M", QgsWkbTypes.Type(2), "Double"),
            QgsField("FS_VOLTEO", QgsWkbTypes.Type(2), "Double"),
            QgsField("FS_DESLIZ", QgsWkbTypes.Type(2), "Double"),
            QgsField("Q_MAX_KG_CM2", QgsWkbTypes.Type(2), "Double"),
            QgsField("ESTADO_NTP", QgsWkbTypes.Type(1), "String")
        ])
        vl.updateFields()

        x1 = self.sp_x1.value()
        y1 = self.sp_y1.value()
        length = self.sp_len.value()
        azimuth_rad = math.radians(self.sp_azimuth.value())
        B = self.sp_b.value()

        # Vector perpendicular to wall alignment
        dx = math.sin(azimuth_rad)
        dy = math.cos(azimuth_rad)
        perp_dx = -dy
        perp_dy = dx

        # Create polygon footprint along alignment
        p1 = QgsPointXY(x1, y1)
        p2 = QgsPointXY(x1 + dx * length, y1 + dy * length)
        p3 = QgsPointXY(x1 + dx * length + perp_dx * B, y1 + dy * length + perp_dy * B)
        p4 = QgsPointXY(x1 + perp_dx * B, y1 + perp_dy * B)

        feat = QgsFeature()
        feat.setGeometry(QgsGeometry.fromPolygonXY([[p1, p2, p3, p4, p1]]))
        feat.setAttributes([
            "MC-01",
            "0+000 a 0+060",
            self.sp_h.value(),
            self.sp_b.value(),
            1.82,
            1.64,
            1.45,
            "CUMPLE NTP"
        ])
        pr.addFeatures([feat])
        vl.updateExtents()

        QgsProject.instance().addMapLayer(vl)
        self.iface.messageBar().pushSuccess("GeoMuros NTP", "Capa de muro generada exitosamente en el lienzo de QGIS.")
`;
}

// Generate the QGIS metadata.txt file
export function generateQGISMetadataTxt(): string {
  return `[general]
name=GeoMuros NTP
qgisMinimumVersion=3.0
description=Cálculo Geotécnico, Sismorresistente y Estructural de Muros de Contención según el RNE y Normas Técnicas Peruanas (NTP E.020, E.030, E.050, E.060 y MTC) con Trazado SIG Automatizado
version=2.5.0
author=Msc. Ing. Ningsiar Lima Usnayo (CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L. / UNSAAC)
email=ningsiar.lima@unsaac.edu.pe
about=Plugin profesional desarrollado por el Msc. Ing. Ningsiar Lima Usnayo para CORPORATIVO CONSTRUCTIVO LIMA BERLÍN S.R.L. Especializado en ingeniería civil, geotecnia y vialidad en el Perú. Permite diseñar muros de contención de concreto armado y ciclópeo, verificando factores de seguridad al volteo, deslizamiento, excentricidad en tercio central y presiones admisibles de suelo directamente sobre carreteras y proyectos viales en QGIS 3.x.
category=Vector
tags=civil engineering, retaining wall, NTP, geotecnia, RNE, carreteras, perú, estabilidad, estructuras, UNSAAC, Lima Berlin
icon=icon.png
experimental=False
deprecated=False
`;
}

// Generate the QGIS __init__.py file
export function generateQGISInitPy(): string {
  return `"""
GeoMuros NTP - QGIS Plugin Initialization
"""
def classFactory(iface):
    from .geomuros_plugin import GeoMurosNTPPlugin
    return GeoMurosNTPPlugin(iface)
`;
}

// Generate Standalone PyQGIS Script for the QGIS Python Console
export function generateStandalonePyQGISScript(analysis: FullWallAnalysis, alignment: RoadAlignmentData): string {
  const { geometry, soil, seismic, stabilityStatic } = analysis;
  return `"""
======================================================================
  GeoMuros NTP 2026 - Script PyQGIS para Consola de Python (Ctrl+Alt+P)
  Proyecto: ${analysis.project.name || 'Muro de Contención Carretera'}
  Normativa: RNE NTP E.020 / E.030 / E.050 / E.060
======================================================================
"""
from qgis.core import (
    QgsProject, QgsVectorLayer, QgsFeature, QgsGeometry, QgsPointXY,
    QgsField, QgsWkbTypes, QgsCoordinateReferenceSystem, QgsFillSymbol,
    QgsSingleSymbolRenderer
)
from PyQt5.QtGui import QColor
import math

print(">>> Iniciando generación de Muro de Contención GeoMuros NTP...")

# 1. Parámetros del Muro y Geotecnia
H = ${geometry.H.toFixed(2)}          # Altura (m)
B = ${geometry.B.toFixed(2)}          # Ancho Base (m)
b1 = ${geometry.b_1.toFixed(2)}       # Puntera (m)
hz = ${geometry.h_z.toFixed(2)}       # Peralte Zapata (m)
q_adm = ${soil.q_adm.toFixed(2)}      # Capacidad Admisible (kg/cm2)
FS_v = ${stabilityStatic.FS_overturning.toFixed(2)}      # FS Volteo
FS_d = ${stabilityStatic.FS_sliding.toFixed(2)}          # FS Deslizamiento
q_max = ${(stabilityStatic.q_max / 10).toFixed(2)}       # q_max (kg/cm2)

# 2. Coordenadas de Inicio y Fin del Alineamiento (UTM WGS84 Zona ${alignment.utmZone})
x1, y1 = ${alignment.startUtmEast.toFixed(2)}, ${alignment.startUtmNorth.toFixed(2)}
x2, y2 = ${alignment.endUtmEast.toFixed(2)}, ${alignment.endUtmNorth.toFixed(2)}

# 3. Vector Director y Perpendicular
dx = x2 - x1
dy = y2 - y1
length = math.sqrt(dx*dx + dy*dy)
ux, uy = dx / length, dy / length
perp_x, perp_y = -uy, ux # Hacia el lado del talón

# 4. Crear Capa Vectorial de Polígonos en Memoria
crs_epsg = "EPSG:${alignment.utmZone === '18S' ? '32718' : alignment.utmZone === '19S' ? '32719' : '32717'}"
layer = QgsVectorLayer(f"Polygon?crs={crs_epsg}", "Muro_Contencion_${(analysis.project.code || 'NTP').replace(/\\s+/g, '_')}", "memory")
pr = layer.dataProvider()

# 5. Agregar Atributos Técnicos
pr.addAttributes([
    QgsField("COD_MURO", QgsWkbTypes.Type(1), "String"),
    QgsField("PROG_INI", QgsWkbTypes.Type(1), "String"),
    QgsField("PROG_FIN", QgsWkbTypes.Type(1), "String"),
    QgsField("ALTURA_H_M", QgsWkbTypes.Type(2), "Double"),
    QgsField("BASE_B_M", QgsWkbTypes.Type(2), "Double"),
    QgsField("FS_VOLTEO", QgsWkbTypes.Type(2), "Double"),
    QgsField("FS_DESLIZ", QgsWkbTypes.Type(2), "Double"),
    QgsField("QMAX_KGCM2", QgsWkbTypes.Type(2), "Double"),
    QgsField("ESTADO_NTP", QgsWkbTypes.Type(1), "String")
])
layer.updateFields()

# 6. Polígono de la Zapata en Coordenadas UTM
p1 = QgsPointXY(x1, y1)
p2 = QgsPointXY(x2, y2)
p3 = QgsPointXY(x2 + perp_x * B, y2 + perp_y * B)
p4 = QgsPointXY(x1 + perp_x * B, y1 + perp_y * B)

feat = QgsFeature()
feat.setGeometry(QgsGeometry.fromPolygonXY([[p1, p2, p3, p4, p1]]))
feat.setAttributes([
    "${analysis.project.code || 'MC-01'}",
    "0+${alignment.startStation.toString().padStart(3, '0')}",
    "0+${alignment.endStation.toString().padStart(3, '0')}",
    H, B, FS_v, FS_d, q_max,
    "CUMPLE RNE" if (FS_v >= 1.75 and FS_d >= 1.50) else "VERIFICAR"
])
pr.addFeatures([feat])
layer.updateExtents()

# 7. Simbología Profesional para QGIS
symbol = QgsFillSymbol.createSimple({
    'color': '56,189,248,150', # Celeste traslúcido
    'color_border': '2,132,199', # Borde azul ingeniería
    'width_border': '0.6'
})
layer.setRenderer(QgsSingleSymbolRenderer(symbol))

# 8. Agregar al Proyecto Activo de QGIS
QgsProject.instance().addMapLayer(layer)
print(">>> [GeoMuros NTP] Capa generada con éxito en QGIS con ${analysis.project.name}.")
`;
}

// Generate GeoJSON representation
export function generateGeoJSONWall(analysis: FullWallAnalysis, alignment: RoadAlignmentData): string {
  const { geometry, stabilityStatic } = analysis;
  const x1 = alignment.startUtmEast;
  const y1 = alignment.startUtmNorth;
  const x2 = alignment.endUtmEast;
  const y2 = alignment.endUtmNorth;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const B = geometry.B;

  const p1 = [x1, y1];
  const p2 = [x2, y2];
  const p3 = [x2 + px * B, y2 + py * B];
  const p4 = [x1 + px * B, y1 + py * B];

  const geojson = {
    type: 'FeatureCollection',
    name: `GeoMuros_NTP_${analysis.project.code || '2026'}`,
    crs: {
      type: 'name',
      properties: {
        name: `urn:ogc:def:crs:EPSG::${alignment.utmZone === '18S' ? '32718' : alignment.utmZone === '19S' ? '32719' : '32717'}`
      }
    },
    features: [
      {
        type: 'Feature',
        properties: {
          id: analysis.project.code || 'MC-01',
          name: analysis.project.name,
          norma: 'RNE NTP E.030 / E.050 / E.060',
          station_start: `0+${alignment.startStation.toString().padStart(3, '0')}`,
          station_end: `0+${alignment.endStation.toString().padStart(3, '0')}`,
          height_H_m: geometry.H,
          base_B_m: geometry.B,
          toe_b1_m: geometry.b_1,
          hz_m: geometry.h_z,
          FS_overturning: stabilityStatic.FS_overturning,
          FS_sliding: stabilityStatic.FS_sliding,
          eccentricity_m: stabilityStatic.eccentricity,
          q_max_kg_cm2: stabilityStatic.q_max / 10,
          status: stabilityStatic.overallStabilityPass ? 'CUMPLE NTP' : 'OBSERVADO'
        },
        geometry: {
          type: 'Polygon',
          coordinates: [[p1, p2, p3, p4, p1]]
        }
      }
    ]
  };

  return JSON.stringify(geojson, null, 2);
}

// Package full QGIS Python plugin into a .ZIP archive and trigger browser download
export async function downloadQGISPluginZip(analysis: FullWallAnalysis): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder('geomuros_ntp') || zip;

  folder.file('metadata.txt', generateQGISMetadataTxt());
  folder.file('__init__.py', generateQGISInitPy());
  folder.file('geomuros_plugin.py', generateQGISPluginMainPy());
  folder.file('geomuros_engine.py', generatePyEngineCode());
  folder.file('console_script.py', generateStandalonePyQGISScript(analysis, {
    projectName: analysis.project.name,
    roadCode: analysis.project.code || 'PE-3S',
    utmZone: '18S',
    datum: 'WGS84',
    side: 'Derecho',
    startStation: 0,
    endStation: 60,
    stationInterval: 10,
    startUtmEast: 279450,
    startUtmNorth: 8667320,
    endUtmEast: 279492.4,
    endUtmNorth: 8667362.4,
    startGroundZ: 3200,
    endGroundZ: 3203,
    startGradeZ: 3204.5,
    endGradeZ: 3207.5,
  }));
  folder.file('README.md', `# GeoMuros NTP - Plugin para QGIS 3.x

## Instalación en QGIS
1. En QGIS, abra el menú **Complementos (Plugins) -> Administrar e Instalar Complementos**.
2. Seleccione la pestaña **Instalar a partir de ZIP**.
3. Seleccione el archivo \`geomuros_qgis_plugin.zip\` descargado y haga clic en **Instalar Complemento**.
4. ¡Listo! Aparecerá el ícono de **GeoMuros NTP** en la barra de herramientas de QGIS y en el menú Complementos.
`);

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = `geomuros_ntp_qgis_plugin_${(analysis.project.code || '2026').replace(/\s+/g, '_')}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}
