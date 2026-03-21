// frontend/src/components/editor/InlineAIEditing.tsx
import { useState, useCallback } from 'react';
import { 
  Sparkles, Wand2, FileText, Scissors, Maximize2, 
  Languages, RotateCcw, ArrowRight, Lightbulb, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Block } from '../../types';

interface InlineAIEditingProps {
  selectedText: string;
  onApply: (result: string) => void;
  onClose: () => void;
  context?: string;
}

const QUICK_ACTIONS = [
  { id: 'rewrite', label: 'Rewrite', icon: Wand2, description: 'Rewrite with AI' },
  { id: 'shorten', label: 'Shorten', icon: Scissors, description: 'Make it shorter' },
  { id: 'expand', label: 'Expand', icon: Maximize2, description: 'Add more detail' },
  { id: 'simplify', label: 'Simplify', icon: FileText, description: 'Simplify language' },
  { id: 'formal', label: 'Formal', icon: FileText, description: 'Make more formal' },
  { id: 'casual', label: 'Casual', icon: FileText, description: 'Make more casual' },
];

const TRANSLATIONS = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'it', label: 'Italian' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
  { code: 'zh', label: 'Chinese' },
];

export default function InlineAIEditing({
  selectedText,
  onApply,
  onClose,
  context = '',
}: InlineAIEditingProps) {
  const [activeTab, setActiveTab] = useState<'quick' | 'translate' | 'custom'>('quick');
  const [isLoading, setIsLoading] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [translateTo, setTranslateTo] = useState('');
  const [result, setResult] = useState<string | null>(null);

  const handleQuickAction = useCallback(async (actionId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/ai/quick-action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          action: actionId,
          content: selectedText,
          context,
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setResult(data.result);
      }
    } catch (error) {
      console.error('AI action failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedText, context]);

  const handleTranslate = useCallback(async () => {
    if (!translateTo) return;
    setIsLoading(true);
    try {
      const response = await fetch('/api/ai/quick-action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          action: 'translate',
          content: selectedText,
          language: translateTo,
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setResult(data.result);
      }
    } catch (error) {
      console.error('Translation failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedText, translateTo]);

  const handleCustomPrompt = useCallback(async () => {
    if (!customPrompt.trim()) return;
    setIsLoading(true);
    try {
      const response = await fetch('/api/ai/edit-block', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          instruction: customPrompt,
          content: selectedText,
          context,
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setResult(data.content || data.result);
      }
    } catch (error) {
      console.error('Custom prompt failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedText, customPrompt, context]);

  const handleApply = () => {
    if (result) {
      onApply(result);
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="bg-[#1a1a2e] border border-white/10 rounded-xl shadow-2xl overflow-hidden w-[400px]"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span className="text-sm font-medium text-white">AI Editing</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-white/40 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Selected Text Preview */}
      <div className="px-4 py-2 bg-white/5 border-b border-white/10">
        <p className="text-xs text-white/40 truncate">
          Selected: "{selectedText.slice(0, 50)}{selectedText.length > 50 ? '...' : ''}"
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10">
        <button
          onClick={() => setActiveTab('quick')}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            activeTab === 'quick' 
              ? 'text-indigo-400 border-b-2 border-indigo-400' 
              : 'text-white/40 hover:text-white'
          }`}
        >
          Quick Actions
        </button>
        <button
          onClick={() => setActiveTab('translate')}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            activeTab === 'translate' 
              ? 'text-indigo-400 border-b-2 border-indigo-400' 
              : 'text-white/40 hover:text-white'
          }`}
        >
          Translate
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            activeTab === 'custom' 
              ? 'text-indigo-400 border-b-2 border-indigo-400' 
              : 'text-white/40 hover:text-white'
          }`}
        >
          Custom
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                <p className="text-sm text-white">{result}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleApply}
                  className="flex-1 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-500"
                >
                  Apply
                </button>
                <button
                  onClick={() => setResult(null)}
                  className="px-4 py-2 text-white/60 text-sm hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          ) : activeTab === 'quick' ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-2 gap-2"
            >
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action.id}
                  onClick={() => handleQuickAction(action.id)}
                  disabled={isLoading}
                  className="flex items-center gap-2 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50"
                >
                  <action.icon className="w-4 h-4 text-indigo-400" />
                  <span className="text-sm text-white">{action.label}</span>
                </button>
              ))}
            </motion.div>
          ) : activeTab === 'translate' ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <select
                value={translateTo}
                onChange={(e) => setTranslateTo(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
              >
                <option value="">Select language...</option>
                {TRANSLATIONS.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
              <button
                onClick={handleTranslate}
                disabled={!translateTo || isLoading}
                className="w-full py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-500 disabled:opacity-50"
              >
                {isLoading ? 'Translating...' : 'Translate'}
              </button>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Describe how you want to transform the text..."
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm resize-none"
                rows={3}
              />
              <button
                onClick={handleCustomPrompt}
                disabled={!customPrompt.trim() || isLoading}
                className="w-full py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-500 disabled:opacity-50"
              >
                {isLoading ? 'Processing...' : 'Apply'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}