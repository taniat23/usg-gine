import { GoogleGenAI } from "@google/genai";
import { ReportData } from "../types";

export const generateConclusion = async (data: ReportData): Promise<string> => {
  // Retrieve API Key from Local Storage (configured by user in UI)
  const apiKey = localStorage.getItem('gemini_api_key');

  if (!apiKey) {
    return "⚠️ Error: No se ha configurado la API Key de IA. Por favor, haz clic en el botón de configuración (engranaje) y pega tu llave de Google Gemini.";
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Actúa como un radiólogo ginecológico experto.
    Analiza los siguientes datos de un ultrasonido transvaginal y redacta una "CONCLUSIÓN DIAGNÓSTICA" profesional, concisa y precisa en Español.
    
    Datos del Paciente:
    - Edad: ${data.patientAge}
    - Motivo: ${data.indication}
    - FUM: ${data.lastPeriod}

    Útero:
    - Posición: ${data.uterus.position}
    - Dimensiones: ${data.uterus.dimensions.length} x ${data.uterus.dimensions.height} x ${data.uterus.dimensions.width} mm (Vol: ${data.uterus.dimensions.volume} cc)
    - Miometrio: ${data.uterus.myometrium}
    - Endometrio: ${data.uterus.endometriumThickness} mm, ${data.uterus.endometriumAppearance}

    Ovario Derecho:
    - Visible: ${data.rightOvary.visible ? 'Sí' : 'No'}
    - Dimensiones: ${data.rightOvary.dimensions.length} x ${data.rightOvary.dimensions.height} x ${data.rightOvary.dimensions.width} mm (Vol: ${data.rightOvary.dimensions.volume} cc)
    - Aspecto: ${data.rightOvary.appearance} ${data.rightOvary.notes}

    Ovario Izquierdo:
    - Visible: ${data.leftOvary.visible ? 'Sí' : 'No'}
    - Dimensiones: ${data.leftOvary.dimensions.length} x ${data.leftOvary.dimensions.height} x ${data.leftOvary.dimensions.width} mm (Vol: ${data.leftOvary.dimensions.volume} cc)
    - Aspecto: ${data.leftOvary.appearance} ${data.leftOvary.notes}

    Compartimento Posterior / Otros:
    - Fondo de Saco (Douglas): ${data.douglasPouch}
    - Fondos de Saco Vaginales: ${data.vaginalFornix}
    - Torus Uterino / Ligamentos Uterosacros: ${data.torusUterinus}
    - Vejiga: ${data.bladder}

    INSTRUCCIONES DE SALIDA:
    1. Redacta en formato de lista numerada o párrafo técnico breve.
    2. Si todo es normal, concluye "Estudio ecográfico dentro de límites normales".
    3. Si hay hallazgos patológicos (ej. endometriosis en torus, líquido libre, quistes), resáltalos claramente.
    4. Usa terminología médica estándar (IOTA para ovarios, IDEA para endometriosis profunda si aplica).
    5. NO inventes información que no esté en los datos.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No se pudo generar la conclusión.";
  } catch (error: any) {
    console.error("Error generating conclusion:", error);
    if (error.message?.includes('403') || error.message?.includes('API key')) {
      return "Error de Permisos: La API Key es inválida o ha expirado. Verifica tu configuración.";
    }
    return "Error al conectar con el servicio de IA. Por favor verifica tu conexión a internet.";
  }
};