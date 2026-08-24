import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // AI Consultation Route for Peruvian NTP Civil Engineering
  app.post('/api/ai/consult', async (req, res) => {
    try {
      const { question, analysisContext } = req.body;
      const ai = getAIClient();

      if (!ai) {
        // Return structured expert response if no API key is provided
        return res.json({
          answer: `[Respuesta técnica según RNE NTP E.030 / E.050 / E.060]: Para el muro analizado con altura H=${analysisContext?.geometry?.H || 4.5}m en Zona Sísmica Z${analysisContext?.seismic?.zone || 4}, se recomienda verificar que el factor de seguridad al volteo sea ≥ 1.75 estático (≥ 1.30 sísmico) y deslizamiento ≥ 1.50 (≥ 1.25 sísmico). Colocar barbacanas de PVC Ø 2" @ 1.50m con geotextil filtrante en el trasdós para evitar presiones hidrostáticas.`
        });
      }

      const prompt = `Actúa como un Ingeniero Civil Colegiado en Perú (CIP), experto en diseño geotécnico y estructural de muros de contención según el Reglamento Nacional de Edificaciones (RNE), Normas Técnicas Peruanas:
- NTP E.020 (Cargas)
- NTP E.030 (Diseño Sismorresistente)
- NTP E.050 (Suelos y Cimentaciones)
- NTP E.060 (Concreto Armado)
- Manual de Carreteras MTC (Puentes y Muros)

El usuario tiene el siguiente modelo de muro de contención:
- Geometría: Altura H = ${analysisContext?.geometry?.H}m, Base B = ${analysisContext?.geometry?.B}m, Puntera b1 = ${analysisContext?.geometry?.b_1}m, hz = ${analysisContext?.geometry?.h_z}m.
- Suelo: γ = ${analysisContext?.soil?.gamma_s} tn/m³, φ = ${analysisContext?.soil?.phi}°, q_adm = ${analysisContext?.soil?.q_adm} kg/cm².
- Sismo: Zona Z${analysisContext?.seismic?.zone}, Perfil ${analysisContext?.seismic?.soilProfile}, U = ${analysisContext?.seismic?.useCategory}.
- Estabilidad Estática: FS_v = ${analysisContext?.stabilityStatic?.FS_overturning?.toFixed(2)}, FS_d = ${analysisContext?.stabilityStatic?.FS_sliding?.toFixed(2)}, q_max = ${(analysisContext?.stabilityStatic?.q_max / 10)?.toFixed(2)} kg/cm².

Pregunta del Ingeniero:
"${question}"

Proporciona una respuesta clara, concisa, técnica y directamente aplicable a la obra en Perú con referencias normativas puntuales.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return res.json({ answer: response.text });
    } catch (err: any) {
      console.error('Error in /api/ai/consult:', err);
      return res.status(500).json({
        answer: 'Error al consultar el servicio AI. Verifique su conexión y configuración normativa.',
        error: err.message,
      });
    }
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', app: 'GeoMuros NTP' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GeoMuros NTP Server running on http://localhost:${PORT}`);
  });
}

startServer();
