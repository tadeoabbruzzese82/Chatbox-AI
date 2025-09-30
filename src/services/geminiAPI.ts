const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

export const sendMessageToGemini = async (message: string, conversationHistory: string = ''): Promise<string> => {
  try {
    const prompt = conversationHistory
      ? `Contexto de la conversación anterior:\n${conversationHistory}\n\nNuevo mensaje del usuario: ${message}`
      : message;

    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response from Gemini:', errorText);
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.candidates || data.candidates.length === 0) {
      console.error('Respuesta sin candidatos:', data);
      throw new Error('No se recibió respuesta del modelo');
    }

    return data.candidates[0].content.parts[0].text;
  } catch (error: any) {
    console.error('Error llamando a la API de Gemini:', error);
    throw new Error('No se pudo obtener respuesta del bot. Intenta nuevamente.');
  }
};
