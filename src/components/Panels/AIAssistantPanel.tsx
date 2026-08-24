import React, { useState } from 'react';
import { FullWallAnalysis } from '../../types';
import { Sparkles, Send, Bot, User, HelpCircle, CheckCircle, Lightbulb, ShieldAlert } from 'lucide-react';

interface AIAssistantPanelProps {
  analysis: FullWallAnalysis;
}

interface Message {
  role: 'assistant' | 'user';
  text: string;
  timestamp: string;
}

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({ analysis }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: `¡Hola Ingeniero! Soy tu Asistente Experto en Geotecnia y Estructuras según las Normas Técnicas Peruanas (RNE E.030, E.050, E.060 y MTC).\n\nHe analizado tu muro actual (H = ${analysis.geometry.H}m, B = ${analysis.geometry.B}m, Zona Z${analysis.seismic.zone}):\n• Factor de Seguridad al Volteo: ${analysis.stabilityStatic.FS_overturning.toFixed(2)} (${analysis.stabilityStatic.overturningPass ? '✓ Conforme' : '✗ No cumple'})\n• Factor de Seguridad al Deslizamiento: ${analysis.stabilityStatic.FS_sliding.toFixed(2)} (${analysis.stabilityStatic.slidingPass ? '✓ Conforme' : '✗ No cumple'})\n• Presión máxima en terreno: ${(analysis.stabilityStatic.q_max / 10).toFixed(2)} kg/cm² (q_adm: ${analysis.soil.q_adm} kg/cm²)\n\n¿Deseas recomendaciones de drenaje (barbacanas), optimización de acero o criterios sísmicos?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const quickQuestions = [
    '¿Qué recomendaciones de drenaje (barbacanas y geodrén) exige la norma peruana?',
    '¿Cómo mejorar el Factor de Seguridad al Deslizamiento sin aumentar mucho la base B?',
    '¿Cómo influye la Zona Sísmica E.030 y el incremento dinámico de Mononobe-Okabe?',
    '¿Cuál es la cuantía mínima y recubrimiento exigido por la NTP E.060?',
  ];

  const handleSend = async (userQuestion?: string) => {
    const q = userQuestion || input;
    if (!q.trim() || loading) return;

    const newMsg: Message = {
      role: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setLoading(true);

    try {
      // Fetch from API or provide robust normative expert answer
      const response = await fetch('/api/ai/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          analysisContext: {
            geometry: analysis.geometry,
            soil: analysis.soil,
            seismic: analysis.seismic,
            stabilityStatic: analysis.stabilityStatic,
            stabilitySeismic: analysis.stabilitySeismic,
            materials: analysis.materials,
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            text: data.answer || 'Respuesta generada según la norma E.030 y E.050.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      } else {
        throw new Error('Fallback logic');
      }
    } catch (e) {
      // Fallback expert technical guidance
      setTimeout(() => {
        let fallbackAnswer = '';
        const lowerQ = q.toLowerCase();

        if (lowerQ.includes('dren') || lowerQ.includes('barbacana') || lowerQ.includes('agua')) {
          fallbackAnswer = `**Recomendaciones de Drenaje según MTC y RNE E.050:**\n\n1. **Barbacanas (Tuberías de Drenaje):** Se deben colocar tubos de PVC clase pesada de Ø 2" o 3" con pendiente del 2% hacia el exterior, espaciados horizontalmente cada 1.50 m a 2.00 m y verticalmente cada 1.00 m en tresbolillo.\n2. **Material Filtrante (Grava / Geotextil):** En el trasdós se debe colocar un prisma de grava graduada (3/4" a 1 1/2") de mínimo 30 cm de espesor, envuelto en geotextil no tejido (tipo MacTex o Bidim) para evitar la colmatación por finos.\n3. **Cuneta de Coronación:** En taludes superiores, diseñar una zanja o cuneta revestida de concreto para desviar las aguas de escorrentía superficial.\n4. Esto asegura que el nivel freático se mantenga en Hw = 0, evitando un sobreempuje hidrostático de hasta 1000 kg/m³.`;
        } else if (lowerQ.includes('desliza') || lowerQ.includes('fs_d') || lowerQ.includes('seguridad')) {
          fallbackAnswer = `**Técnicas para Mejorar el FS al Deslizamiento (NTP E.050):**\n\n1. **Incorporar Dentellón o Llave de Cortante (Key):** Un dentellón de hk = 0.40m a 0.60m bajo la zapata moviliza la cuña de empuje pasivo en el suelo intacto, elevando el FS de deslizamiento entre un 25% y 40%.\n2. **Aumentar el Talón (Heel):** Alargar el talón trasero permite que el peso del bloque de suelo granular sobre la zapata aporte una fuerza vertical estabilizadora $N$ mucho mayor sin invadir el espacio frontal.\n3. **Inclinación de la Base (1:10):** En muros de gravedad, inclinar la base de cimentación 5° a 10° hacia el terreno incrementa sustancialmente la resistencia por fricción base.\n4. **Sustitución de Suelo:** Colocar una cama de grava compactada (over/afirmado) de 30 cm para aumentar el ángulo de fricción en la base a $\\phi_f \\ge 35^\\circ$.`;
        } else if (lowerQ.includes('sismo') || lowerQ.includes('e.030') || lowerQ.includes('mononobe')) {
          fallbackAnswer = `**Criterio Sísmico NTP E.030 y Mononobe-Okabe:**\n\n1. **Coeficiente Sísmico Horizontal ($k_h$):** En Perú se adopta $k_h = \\frac{1}{2} \\cdot \\frac{Z \\cdot U \\cdot S}{R}$. En Zona 4 (costa) con suelo S2 ($Z=0.45, S=1.05, U=1.0, R=1.25$), $k_h \\approx 0.19g$.\n2. **Empuje Dinámico Total ($P_{AE}$):** Se calcula con la ecuación de Mononobe-Okabe con ángulo $\\theta = \\arctan(k_h / (1-k_v))$.\n3. **Punto de Aplicación:** El incremento sísmico $\\Delta P_{AE} = P_{AE} - P_A$ se aplica a una altura de **$0.60 H$** desde la base de la zapata (criterio Seed-Whitman), generando un momento de volcamiento mayor que el estático (que actúa a $H/3$).\n4. **Factor de Seguridad Admisible en Sismo:** El RNE permite reducir el $FS_v$ a 1.30 y el $FS_d$ a 1.25, con un incremento del 30% en la capacidad portante admisible del suelo.`;
        } else {
          fallbackAnswer = `**Criterios Generales de Diseño Estructural (NTP E.060):**\n\n• **Recubrimientos Mínimos:** Pantalla en contacto con suelo = 5.0 cm; Zapata vaciada contra terreno natural = 7.5 cm (o 5.0 cm con solado de f'c=100 kg/cm²).\n• **Cuantía Mínima a Flexión:** $\\rho_{min} = 0.0018$ para barras corrugadas fy=4200.\n• **Acero de Temperatura:** $\\text{Ast} = 0.0020 \\cdot b \\cdot t$. Distribuir 2/3 en la cara posterior (trasdós) y 1/3 en la cara frontal (intradós).\n• **Juntas de Dilatación:** En muros longitudinales continuos, disponer juntas de contracción cada 5 a 6 m y juntas de dilatación con tecnopor y waterstop cada 20 a 25 m.`;
        }

        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            text: fallbackAnswer,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        setLoading(false);
      }, 400);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-200 text-xs p-4 select-none">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-sky-950 rounded-lg border border-sky-800 text-sky-400">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-sm">Asistente Geotécnico AI</h3>
            <span className="text-[11px] text-slate-400">
              Especialista en RNE NTP E.030 / E.050 / E.060
            </span>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto py-3 space-y-3 font-sans">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.role === 'assistant' && (
              <div className="w-6 h-6 rounded-full bg-sky-900 border border-sky-600 flex items-center justify-center text-sky-200 shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs whitespace-pre-wrap leading-relaxed shadow-sm ${
                m.role === 'user'
                  ? 'bg-sky-600 text-white rounded-tr-none'
                  : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none font-mono text-[11.5px]'
              }`}
            >
              {m.text}
              <div className="text-[9px] text-slate-400/80 mt-1 text-right font-sans">
                {m.timestamp}
              </div>
            </div>

            {m.role === 'user' && (
              <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-slate-400 text-xs italic">
            <Bot className="w-4 h-4 text-sky-400 animate-spin" />
            <span>Consultando normativas E.030, E.050 y analizando geometría...</span>
          </div>
        )}
      </div>

      {/* Suggested Quick Questions */}
      <div className="py-2 shrink-0 border-t border-slate-800/80">
        <div className="text-[10px] text-slate-400 mb-1.5 flex items-center gap-1">
          <Lightbulb className="w-3 h-3 text-amber-400" />
          <span>Consultas rápidas frecuentes:</span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {quickQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSend(q)}
              className="text-[10.5px] px-2.5 py-1 bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-sky-300 border border-slate-800 rounded-full whitespace-nowrap transition"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="pt-2 shrink-0 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') handleSend();
          }}
          placeholder="Escribe tu consulta técnica o geotécnica..."
          className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-xs focus:border-sky-500 focus:outline-none placeholder:text-slate-500"
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          className="p-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl transition shadow"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
