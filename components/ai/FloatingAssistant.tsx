// components/ai/FloatingAssistant.tsx
"use client";
import { useState, useRef, useEffect } from "react";

export function FloatingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([
    { role: "ai", content: "Bonjour ! Je suis votre assistant financier IA. Comment puis-je vous aider aujourd'hui ?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: userMessage })
      });
      const data = await res.json();
      
      if (data.reply) {
        setMessages(prev => [...prev, { role: "ai", content: data.reply }]);
        if (data.refresh) {
          setTimeout(() => {
            window.location.reload();
          }, 1500); // Petit délai pour laisser l'utilisateur lire
        }
      } else {
        throw new Error("Pas de réponse");
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: "ai", content: "Désolé, une erreur est survenue." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50">
      {/* Bouton pour ouvrir/fermer */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-green-500 text-white flex items-center justify-center shadow-lg hover:bg-green-600 transition-all"
        style={{ boxShadow: "0 4px 20px rgba(34, 197, 94, 0.4)" }}
      >
        <span className="text-2xl">{isOpen ? "✕" : "🤖"}</span>
      </button>

      {/* Fenêtre de chat */}
      {isOpen && (
        <div className="fixed bottom-36 left-4 right-4 md:absolute md:bottom-16 md:left-auto md:right-0 md:w-80 h-96 bg-[#111a14] border border-[var(--border)] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fade-in origin-bottom-right">
          <div className="bg-[#162019] p-4 border-b border-[var(--border)] flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-lg">🤖</div>
            <div>
              <div className="text-sm font-bold text-white">Conseiller IA</div>
              <div className="text-[10px] text-green-400">En ligne</div>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div 
                  className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                    msg.role === "user" 
                      ? "bg-green-600 text-white rounded-br-sm" 
                      : "bg-[#1e2e22] text-gray-200 rounded-bl-sm"
                  }`}
                  style={{ whiteSpace: "pre-wrap" }}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="max-w-[80%] p-3 rounded-2xl text-sm bg-[#1e2e22] text-gray-400 rounded-bl-sm flex gap-1">
                  <span className="animate-bounce">.</span><span className="animate-bounce delay-100">.</span><span className="animate-bounce delay-200">.</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="p-3 border-t border-[var(--border)] bg-[#162019]">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Posez une question..."
                className="flex-1 bg-[#111a14] border border-[var(--border)] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-green-500 transition-colors"
                disabled={isLoading}
              />
              <button 
                type="submit" 
                disabled={isLoading || !input.trim()}
                className="bg-green-500 text-white p-2 rounded-xl hover:bg-green-600 disabled:opacity-50 transition-colors flex items-center justify-center w-10"
              >
                ↑
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
