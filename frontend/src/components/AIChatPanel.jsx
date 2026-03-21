import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, Bot, Loader2, MessageSquare } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function AIChatPanel({ 
  isOpen, 
  onClose, 
  slideIndex, 
  slideHtml, 
  slideCss, 
  theme,
  onApplyChanges 
}) {
  const [messages, setMessages] = useState([
    { 
      role: "assistant", 
      content: "Hi! I'm here to help refine this slide. Tell me what you'd like to change — e.g., 'Make the heading bigger', 'Add a gradient background', or 'Change the colors to blue'." 
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/code/refine`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slide_index: slideIndex,
          instruction: userMessage,
          current_html: slideHtml,
          current_css: slideCss,
          theme: theme || "midnight"
        })
      });

      if (!res.ok) {
        throw new Error("Refinement failed");
      }

      const data = await res.json();

      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "I've updated the slide based on your request. The changes have been applied to the editor." 
      }]);

      if (onApplyChanges) {
        onApplyChanges(data.html, data.css);
      }

    } catch (err) {
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "Sorry, I couldn't refine the slide. Please try again." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-4 right-4 w-80 h-96 bg-[#1a1a2e] rounded-2xl border border-white/10 shadow-2xl flex flex-col z-50 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#16162a]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-pink-600/20 flex items-center justify-center">
            <Bot size={16} className="text-pink-400" />
          </div>
          <div>
            <h3 className="text-white text-sm font-semibold">AI Refiner</h3>
            <p className="text-white/40 text-[10px]">Slide {slideIndex + 1}</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="text-white/40 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        {messages.map((msg, i) => (
          <div 
            key={i} 
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div 
              className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                msg.role === "user" 
                  ? "bg-indigo-600 text-white" 
                  : "bg-white/5 text-white/80"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/5 rounded-xl px-3 py-2 flex items-center gap-2">
              <Loader2 size={14} className="text-pink-400 animate-spin" />
              <span className="text-white/60 text-sm">Refining...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Describe your change..."
            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-white/30 focus:outline-none focus:border-pink-500"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-2 bg-pink-600 hover:bg-pink-500 disabled:bg-pink-600/40 disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            <Send size={16} className="text-white" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
