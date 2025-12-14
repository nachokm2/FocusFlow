import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Mic, MicOff, Volume2, Sparkles } from 'lucide-react';
import { geminiService } from '../services/geminiService';

// --- CHAT COMPONENT ---
export const AIChatModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [messages, setMessages] = useState<{role: 'user'|'model', content: string}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    let fullResponse = '';
    // Temporary message for streaming
    setMessages(prev => [...prev, { role: 'model', content: '' }]);

    try {
      // Map history for service (exclude the empty loading message)
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const stream = geminiService.streamChat(history, userMsg);

      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1].content = fullResponse;
          return newMsgs;
        });
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', content: "Lo siento, hubo un error." }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 w-full max-w-md h-[600px] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-4 border-b border-blue-500 dark:border-blue-700 flex justify-between items-center bg-gradient-to-r from-blue-600 to-cyan-500 text-white">
          <div className="flex items-center space-x-2">
            <Sparkles size={20} />
            <span className="font-bold">Coach de Productividad IA</span>
          </div>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded transition-colors"><X size={20}/></button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-slate-900">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 mt-20">
              <Sparkles className="mx-auto mb-2 text-blue-300" size={48} />
              <p>¡Pídeme ayuda con tu horario, motivación o para dividir tareas!</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl p-3 text-sm shadow-sm ${
                m.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-none border border-gray-100 dark:border-slate-600'
              }`}>
                {m.content || <span className="animate-pulse">Pensando...</span>}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <div className="flex items-center space-x-2">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Escribe tu mensaje..."
              className="flex-1 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white placeholder-gray-400"
            />
            <button 
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="bg-blue-600 disabled:opacity-50 text-white p-2.5 rounded-full hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- LIVE VOICE COMPONENT ---
export const LiveVoiceModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [active, setActive] = useState(false);
  const [visualizerHeight, setVisualizerHeight] = useState(20);
  const [error, setError] = useState<string | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (isOpen) {
      startSession();
    } else {
      endSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const startSession = async () => {
    try {
      setError(null);
      const { cleanup } = await geminiService.connectLive(
        (buffer) => {
          // Simple visualization simulation based on audio duration or random
          setVisualizerHeight(Math.random() * 50 + 20);
        },
        () => {
          endSession();
        }
      );
      cleanupRef.current = cleanup;
      setActive(true);
    } catch (e) {
      setError("Error al conectar con Live API. Verifica permisos o clave API.");
      console.error(e);
    }
  };

  const endSession = () => {
    if (cleanupRef.current) cleanupRef.current();
    setActive(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4">
      <div className="relative w-full max-w-sm aspect-[4/5] bg-gradient-to-br from-slate-900 to-blue-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col items-center justify-between py-12 text-white border border-white/10">
        
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
          <X size={24} />
        </button>

        <div className="text-center space-y-2">
           <h2 className="text-2xl font-bold tracking-wider">SESIÓN EN VIVO</h2>
           <p className="text-blue-200 text-sm">Gemini 2.5 Flash Native Audio</p>
        </div>

        <div className="flex-1 flex items-center justify-center w-full">
            {/* Visualizer Circle */}
            <div className={`relative flex items-center justify-center transition-all duration-300 ${active ? 'scale-100' : 'scale-90 opacity-50'}`}>
               <div className="absolute w-48 h-48 bg-cyan-500/20 rounded-full animate-ping" />
               <div className="absolute w-40 h-40 bg-blue-500/30 rounded-full animate-pulse" />
               <div 
                  className="relative w-32 h-32 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(6,182,212,0.5)] transition-all duration-100"
                  style={{ transform: `scale(${1 + visualizerHeight/200})` }}
               >
                 <Mic size={40} className="text-white" />
               </div>
            </div>
        </div>

        <div className="w-full px-8 text-center space-y-6">
           {error && <p className="text-red-300 text-sm bg-red-900/50 p-2 rounded border border-red-500/30">{error}</p>}
           
           <div className="flex justify-center gap-2">
             <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce delay-75"/>
             <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce delay-150"/>
             <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce delay-300"/>
           </div>

           <p className="font-medium text-lg text-cyan-100">Escuchando...</p>
           
           <button 
             onClick={onClose}
             className="w-full bg-white/10 hover:bg-white/20 border border-white/20 py-4 rounded-2xl font-bold tracking-wide transition-all text-sm uppercase"
           >
             TERMINAR SESIÓN
           </button>
        </div>
      </div>
    </div>
  );
};