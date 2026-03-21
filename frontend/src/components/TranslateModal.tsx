import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Languages, Loader2, Check, AlertCircle } from 'lucide-react';
import { LANGUAGES } from '../../services/translation';

export default function TranslateModal({ 
  isOpen, 
  onClose, 
  onTranslate,
  currentLanguage = 'en' 
}) {
  const [targetLanguage, setTargetLanguage] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState('');

  const handleTranslate = async () => {
    if (!targetLanguage) {
      setError('Please select a target language');
      return;
    }

    setIsTranslating(true);
    setError('');

    try {
      await onTranslate(targetLanguage);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Translation failed');
    } finally {
      setIsTranslating(false);
    }
  };

  const groupedLanguages = {
    'Popular': ['en', 'es', 'fr', 'de', 'pt', 'zh', 'ja', 'ko'],
    'European': ['it', 'nl', 'pl', 'ru', 'uk', 'cs', 'tr', 'ar'],
    'Asian': ['ja', 'ko', 'zh', 'vi', 'th', 'id', 'hi'],
    'Other': LANGUAGES.filter(l => 
      !['Popular', 'European', 'Asian'].flatMap(g => 
        g === 'Popular' ? ['en', 'es', 'fr', 'de', 'pt', 'zh', 'ja', 'ko'] : 
        g === 'European' ? ['it', 'nl', 'pl', 'ru', 'uk', 'cs', 'tr', 'ar'] : 
        g === 'Asian' ? ['ja', 'ko', 'zh', 'vi', 'th', 'id', 'hi'] : []
      ).includes(l.code)
    ).map(l => l.code),
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-gray-900 border border-white/10 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                <Languages className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">Translate</h2>
                <p className="text-sm text-white/60">Translate your presentation to another language</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6">
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Current Language
                </label>
                <div className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white">
                  {LANGUAGES.find(l => l.code === currentLanguage)?.name || 'English'}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Translate to
                </label>
                <select
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Select a language</option>
                  {Object.entries(groupedLanguages).map(([group, codes]) => (
                    <optgroup key={group} label={group}>
                      {codes.filter(code => code !== currentLanguage).map((code) => {
                        const lang = LANGUAGES.find(l => l.code === code);
                        return lang ? (
                          <option key={code} value={code}>
                            {lang.name} ({lang.native})
                          </option>
                        ) : null;
                      })}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                <h4 className="text-sm font-medium text-white/60 mb-2">What will be translated:</h4>
                <ul className="text-sm text-white/80 space-y-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" />
                    All card titles and content
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" />
                    Speaker notes
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-400" />
                    Block text (headings, paragraphs, lists)
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 p-6 border-t border-white/10 bg-gray-900/50">
            <button
              onClick={onClose}
              className="px-4 py-2 text-white/60 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleTranslate}
              disabled={isTranslating || !targetLanguage}
              className="px-6 py-2 bg-indigo-500 text-white rounded-lg font-medium hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {isTranslating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Translating...
                </>
              ) : (
                <>
                  <Languages className="w-4 h-4" />
                  Translate
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
