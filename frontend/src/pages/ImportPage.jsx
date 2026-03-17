import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload, FileText, Globe, Link as LinkIcon, Loader2,
  AlertCircle, Check, ArrowRight, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_KEY = import.meta.env.VITE_BACKEND_API_ACCESS_KEY || '';

const IMPORT_SOURCES = [
  {
    id: 'text',
    label: 'Paste Text',
    icon: FileText,
    description: 'Paste your content and let AI structure it',
  },
  {
    id: 'url',
    label: 'From URL',
    icon: LinkIcon,
    description: 'Import from a webpage or article',
  },
  {
    id: 'pptx',
    label: 'PowerPoint',
    icon: Upload,
    description: 'Upload a .pptx file',
  },
  {
    id: 'pdf',
    label: 'PDF',
    icon: Upload,
    description: 'Upload a PDF document',
  },
];

export default function ImportPage() {
  const navigate = useNavigate();
  const [selectedSource, setSelectedSource] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Form states
  const [textContent, setTextContent] = useState('');
  const [urlContent, setUrlContent] = useState('');
  const [pptxFile, setPptxFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [title, setTitle] = useState('');
  
  const fileInputRef = useRef(null);

  const handleImport = async () => {
    if (!selectedSource) return;
    
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const headers = {
        'Content-Type': 'application/json',
      };
      if (API_KEY) headers['X-API-Key'] = API_KEY;

      let payload = {
        source_type: selectedSource,
        title: title || 'Imported Presentation',
      };

      if (selectedSource === 'text') {
        payload.content = textContent;
      } else if (selectedSource === 'url') {
        payload.content = urlContent;
      } else if (selectedSource === 'pptx') {
        if (!pptxFile) throw new Error('Please select a file');
        payload.content = await fileToBase64(pptxFile);
      } else if (selectedSource === 'pdf') {
        if (!pdfFile) throw new Error('Please select a file');
        payload.content = await fileToBase64(pdfFile);
      }

      const response = await fetch(`${API_BASE}/api/import`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'Import failed');
      }

      const data = await response.json();
      setSuccess(data);
      
      // Navigate to editor after short delay
      setTimeout(() => {
        navigate(`/editor/${data.id}`);
      }, 1500);
    } catch (err) {
      setError(err.message || 'Import failed');
    } finally {
      setLoading(false);
    }
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(',')[1]); // Remove data URL prefix
      reader.onerror = reject;
    });
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Import Content</h1>
          <p className="text-white/60">Convert existing content into a presentation</p>
        </div>

        {/* Source Selection */}
        {!selectedSource ? (
          <div className="grid grid-cols-2 gap-4">
            {IMPORT_SOURCES.map((source) => (
              <motion.button
                key={source.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedSource(source.id)}
                className="p-6 bg-white/5 border border-white/10 rounded-xl text-left hover:border-indigo-500/50 hover:bg-white/10 transition-all"
              >
                <source.icon size={32} className="text-indigo-400 mb-3" />
                <h3 className="text-white font-semibold mb-1">{source.label}</h3>
                <p className="text-white/40 text-sm">{source.description}</p>
              </motion.button>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => { setSelectedSource(null); setError(null); }}
                className="flex items-center gap-2 text-white/60 hover:text-white"
              >
                <X size={18} /> Cancel
              </button>
              <h2 className="text-xl font-semibold text-white">
                {IMPORT_SOURCES.find(s => s.id === selectedSource)?.label}
              </h2>
            </div>

            {/* Form */}
            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="text-white/60 text-sm mb-2 block">Presentation Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="My Presentation"
                  className="w-full bg-white/10 text-white px-4 py-3 rounded-lg border border-white/10 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Text Input */}
              {selectedSource === 'text' && (
                <div>
                  <label className="text-white/60 text-sm mb-2 block">Paste your text content</label>
                  <textarea
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    placeholder="Paste article, notes, or any text content here..."
                    rows={12}
                    className="w-full bg-white/10 text-white px-4 py-3 rounded-lg border border-white/10 focus:border-indigo-500 focus:outline-none resize-none"
                  />
                  <p className="text-white/40 text-xs mt-2">
                    AI will analyze and structure your content into slides
                  </p>
                </div>
              )}

              {/* URL Input */}
              {selectedSource === 'url' && (
                <div>
                  <label className="text-white/60 text-sm mb-2 block">Enter URL</label>
                  <input
                    type="url"
                    value={urlContent}
                    onChange={(e) => setUrlContent(e.target.value)}
                    placeholder="https://example.com/article"
                    className="w-full bg-white/10 text-white px-4 py-3 rounded-lg border border-white/10 focus:border-indigo-500 focus:outline-none"
                  />
                  <p className="text-white/40 text-xs mt-2">
                    AI will extract and summarize content from the webpage
                  </p>
                </div>
              )}

              {/* File Input - PPTX */}
              {selectedSource === 'pptx' && (
                <div>
                  <label className="text-white/60 text-sm mb-2 block">Upload PowerPoint</label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-500/50 hover:bg-white/5 transition-all"
                  >
                    {pptxFile ? (
                      <div className="flex items-center justify-center gap-2 text-green-400">
                        <Check size={24} />
                        <span>{pptxFile.name}</span>
                      </div>
                    ) : (
                      <>
                        <Upload size={32} className="mx-auto text-white/30 mb-2" />
                        <p className="text-white/60">Click to upload .pptx file</p>
                      </>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pptx"
                    onChange={(e) => setPptxFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </div>
              )}

              {/* File Input - PDF */}
              {selectedSource === 'pdf' && (
                <div>
                  <label className="text-white/60 text-sm mb-2 block">Upload PDF</label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-500/50 hover:bg-white/5 transition-all"
                  >
                    {pdfFile ? (
                      <div className="flex items-center justify-center gap-2 text-green-400">
                        <Check size={24} />
                        <span>{pdfFile.name}</span>
                      </div>
                    ) : (
                      <>
                        <Upload size={32} className="mx-auto text-white/30 mb-2" />
                        <p className="text-white/60">Click to upload .pdf file</p>
                      </>
                    )}
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </div>
              )}

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400"
                  >
                    <AlertCircle size={18} />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Success */}
              <AnimatePresence>
                {success && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400"
                  >
                    <Check size={18} />
                    Import successful! Redirecting to editor...
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit Button */}
              <button
                onClick={handleImport}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 rounded-xl text-white font-semibold transition-colors"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    Import <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
