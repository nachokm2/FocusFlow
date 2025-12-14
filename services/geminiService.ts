import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { AudioUtils } from './audioUtils';

// Models
const MODEL_CHAT = 'gemini-3-pro-preview';
const MODEL_FAST = 'gemini-2.5-flash-lite-latest';
const MODEL_LIVE = 'gemini-2.5-flash-native-audio-preview-09-2025';

class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  // --- Fast AI: Quick Tasks ---
  async getQuickMotivation(userName: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: MODEL_FAST,
        contents: `Da una frase motivacional muy corta y contundente de 1 oración en español para ${userName}, que está intentando ser productivo hoy.`,
      });
      return response.text || "¡Sigue adelante!";
    } catch (error) {
      console.error("Fast AI Error:", error);
      return "¡Tú puedes!";
    }
  }

  async analyzeTask(taskTitle: string): Promise<{ difficulty: string; points: number; subtasks: { title: string; points: number }[] }> {
    try {
      const prompt = `
        Analiza la tarea: "${taskTitle}".
        1. Determina la dificultad (Fácil, Media, Difícil, Épica).
        2. Asigna puntos de experiencia (XP) a la tarea principal.
        3. Desglosa en 3-5 pasos (subtareas) y asigna puntos pequeños (5-20 XP) a cada una.
        
        Devuelve SOLO un JSON con este formato:
        {
          "difficulty": "string",
          "points": number,
          "subtasks": [
            { "title": "string", "points": number }
          ]
        }
      `;

      const response = await this.ai.models.generateContent({
        model: MODEL_FAST,
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      
      const text = response.text || "{}";
      return JSON.parse(text);
    } catch (error) {
      console.error("Error analyzing task:", error);
      return {
        difficulty: "Media",
        points: 30,
        subtasks: [
            { title: "Primer paso", points: 10 },
            { title: "Finalizar", points: 10 }
        ]
      };
    }
  }

  // --- Chat Bot ---
  async *streamChat(history: { role: string; content: string }[], message: string) {
    const chat = this.ai.chats.create({
      model: MODEL_CHAT,
      history: history.map(h => ({ role: h.role, parts: [{ text: h.content }] })),
      config: {
        systemInstruction: "Eres FocusFlow AI, un coach de productividad. Sé conciso, alentador y útil. Responde siempre en español."
      }
    });

    const result = await chat.sendMessageStream({ message });
    for await (const chunk of result) {
      yield chunk.text;
    }
  }

  // --- Live API ---
  async connectLive(
    onAudioData: (buffer: AudioBuffer) => void,
    onClose: () => void
  ): Promise<{ session: any; inputContext: AudioContext; cleanup: () => void }> {
    
    let nextStartTime = 0;
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const inputAudioContext = new AudioContext({ sampleRate: 16000 });
    const outputAudioContext = new AudioContext({ sampleRate: 24000 });
    
    // Resume contexts if suspended (browser policy)
    if (inputAudioContext.state === 'suspended') await inputAudioContext.resume();
    if (outputAudioContext.state === 'suspended') await outputAudioContext.resume();

    const outputNode = outputAudioContext.createGain();
    outputNode.connect(outputAudioContext.destination);
    
    const sources = new Set<AudioBufferSourceNode>();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const sessionPromise = this.ai.live.connect({
      model: MODEL_LIVE,
      callbacks: {
        onopen: () => {
          console.log("Live Session Opened");
          const source = inputAudioContext.createMediaStreamSource(stream);
          const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
          
          scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
            const pcmBlob = AudioUtils.createBlob(inputData);
            sessionPromise.then((session) => {
              session.sendRealtimeInput({ media: pcmBlob });
            });
          };
          
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputAudioContext.destination);
        },
        onmessage: async (message: LiveServerMessage) => {
           const base64EncodedAudioString = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
           if (base64EncodedAudioString) {
             nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
             const audioBuffer = await AudioUtils.decodeAudioData(
               AudioUtils.decode(base64EncodedAudioString),
               outputAudioContext,
               24000,
               1
             );
             
             const source = outputAudioContext.createBufferSource();
             source.buffer = audioBuffer;
             source.connect(outputNode);
             source.addEventListener('ended', () => sources.delete(source));
             source.start(nextStartTime);
             nextStartTime += audioBuffer.duration;
             sources.add(source);
             
             // Callback for visualization if needed, but here we handle playback directly
             onAudioData(audioBuffer); 
           }
           
           if (message.serverContent?.interrupted) {
             sources.forEach(s => { s.stop(); sources.delete(s); });
             nextStartTime = 0;
           }
        },
        onclose: () => {
          console.log("Live Session Closed");
          onClose();
        },
        onerror: (err) => {
          console.error("Live Session Error", err);
          onClose();
        }
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
        },
        systemInstruction: "Eres un compañero de responsabilidad de productividad enérgico. Mantén las respuestas cortas, motivadoras y habla siempre en español."
      }
    });

    const session = await sessionPromise;

    return {
      session,
      inputContext: inputAudioContext,
      cleanup: () => {
        stream.getTracks().forEach(t => t.stop());
        inputAudioContext.close();
        outputAudioContext.close();
        session.close();
      }
    };
  }
}

export const geminiService = new GeminiService();