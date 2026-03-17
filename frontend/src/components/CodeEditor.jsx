// frontend/src/components/CodeEditor.jsx
// Monaco Editor component for Code Mode

import React, { useState, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, Eye, Sparkles, RotateCcw, Check } from 'lucide-react';

const editorOptions = {
  minimap: { enabled: false },
  fontSize: 14,
  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
  lineNumbers: 'on',
  roundedSelection: true,
  scrollBeyondLastLine: false,
  automaticLayout: true,
  tabSize: 2,
  wordWrap: 'on',
  padding: { top: 16, bottom: 16 },
};

const themes = {
  midnight: {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '6b7280' },
      { token: 'keyword', foreground: '818cf8' },
      { token: 'string', background: '1e1b4b' },
    ],
    colors: {
      'editor.background': '#0f0f1a',
      'editor.foreground': '#ffffff',
      'editor.lineHighlightBackground': '#1e1b4b',
      'editorCursor.foreground': '#6366f1',
      'editor.selectionBackground': '#312e81',
    },
  },
  arctic: {
    base: 'vs',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#ffffff',
      'editor.foreground': '#0f172a',
      'editor.lineHighlightBackground': '#f1f5f9',
      'editorCursor.foreground': '#2563eb',
      'editor.selectionBackground': '#dbeafe',
    },
  },
  noir: {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#000000',
      'editor.foreground': '#ffffff',
      'editor.lineHighlightBackground': '#171717',
      'editorCursor.foreground': '#ffffff',
    },
  },
};

function CodeEditor({ 
  html, 
  css, 
  onHtmlChange, 
  onCssChange, 
  onRefine,
  theme = 'midnight',
  isGenerating = false 
}) {
  const [activeTab, setActiveTab] = useState('html');
  const [hasChanges, setHasChanges] = useState(false);

  const handleHtmlChange = useCallback((value) => {
    onHtmlChange(value);
    setHasChanges(true);
  }, [onHtmlChange]);

  const handleCssChange = useCallback((value) => {
    onCssChange(value);
    setHasChanges(true);
  }, [onCssChange]);

  const handleReset = () => {
    // This would reset to original - can be implemented
    setHasChanges(false);
  };

  return (
    <div className="flex flex-col h-full bg-[#0f0f1a] rounded-xl overflow-hidden border border-white/10">
      {/* Tab Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#111118] border-b border-white/10">
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab('html')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'html' 
                ? 'bg-indigo-600 text-white' 
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Code2 size={14} />
            HTML
          </button>
          <button
            onClick={() => setActiveTab('css')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'css' 
                ? 'bg-indigo-600 text-white' 
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Code2 size={14} />
            CSS
          </button>
        </div>

        <div className="flex items-center gap-2">
          {hasChanges && (
            <button
              onClick={handleReset}
              className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"
              title="Reset changes"
            >
              <RotateCcw size={14} />
            </button>
          )}
          <button
            onClick={onRefine}
            disabled={isGenerating}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white text-xs font-medium rounded-lg transition-colors"
          >
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent" />
                Refining...
              </>
            ) : (
              <>
                <Sparkles size={14} />
                AI Refine
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 min-h-0">
        <AnimatePresence mode="wait">
          {activeTab === 'html' && (
            <motion.div
              key="html-editor"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <Editor
                height="100%"
                language="html"
                value={html}
                onChange={handleHtmlChange}
                theme={themes[theme]?.base || 'vs-dark'}
                options={editorOptions}
              />
            </motion.div>
          )}
          {activeTab === 'css' && (
            <motion.div
              key="css-editor"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full"
            >
              <Editor
                height="100%"
                language="css"
                value={css}
                onChange={handleCssChange}
                theme={themes[theme]?.base || 'vs-dark'}
                options={editorOptions}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#111118] border-t border-white/10 text-xs text-white/40">
        <span>
          {activeTab.toUpperCase()} • {activeTab === 'html' ? html.length : css.length} chars
        </span>
        {hasChanges && (
          <span className="flex items-center gap-1 text-amber-400">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Unsaved changes
          </span>
        )}
      </div>
    </div>
  );
}

export default CodeEditor;
