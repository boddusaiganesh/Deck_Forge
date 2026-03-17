import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Download, Share2, Copy, Check, X,
  FileText, FilePlus, Globe, Link as LinkIcon,
  Loader2, AlertCircle, Eye, Edit, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_KEY = import.meta.env.VITE_BACKEND_API_ACCESS_KEY || '';

export default function SharePage() {
  const { shareId } = useParams();
  const navigate = useNavigate();
  const [presentation, setPresentation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!shareId) return;
    loadSharedPresentation();
  }, [shareId]);

  const loadSharedPresentation = async () => {
    try {
      setLoading(true);
      const headers = {};
      if (API_KEY) headers['X-API-Key'] = API_KEY;

      const response = await fetch(`${API_BASE}/api/share/${shareId}`, { headers });
      
      if (!response.ok) {
        throw new Error('Presentation not found or unavailable');
      }

      const data = await response.json();
      setPresentation(data);
    } catch (err) {
      setError(err.message || 'Failed to load presentation');
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = async () => {
    if (!presentation) return;
    
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (API_KEY) headers['X-API-Key'] = API_KEY;

      const response = await fetch(`${API_BASE}/api/export/pptx`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: presentation.title,
          theme: presentation.theme,
          slides: presentation.slides
        })
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${presentation.title || 'presentation'}.pptx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Export failed: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="animate-spin text-indigo-500 mx-auto mb-4" />
          <p className="text-white/60">Loading presentation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl text-white mb-2">Presentation Not Found</h2>
          <p className="text-white/60 mb-6">{error}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 rounded-lg text-white hover:bg-indigo-500"
          >
            <ArrowLeft size={18} /> Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (!presentation) return null;

  const gradients = [
    'from-indigo-600 to-purple-700',
    'from-blue-600 to-cyan-600',
    'from-violet-600 to-fuchsia-700',
    'from-emerald-600 to-teal-700',
    'from-rose-600 to-orange-600',
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Header */}
      <header className="h-14 bg-[#111118] border-b border-white/10 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 text-white/60 hover:text-white">
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-white font-medium truncate">{presentation.title}</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyLink}
            className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white text-sm"
          >
            <Download size={14} /> Export PPTX
          </button>
        </div>
      </header>

      {/* Presentation Content */}
      <div className="flex-1 flex">
        {/* Slides Sidebar */}
        <aside className="w-40 bg-[#111118] border-r border-white/10 p-2 space-y-2 overflow-y-auto">
          {presentation.slides?.map((slide, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`w-full rounded-lg overflow-hidden transition-all ${
                idx === currentSlide ? 'ring-2 ring-indigo-500' : 'opacity-50 hover:opacity-100'
              }`}
            >
              <div className="aspect-video bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center">
                <span className="text-white/40 text-xs">{idx + 1}</span>
              </div>
            </button>
          ))}
        </aside>

        {/* Main Slide View */}
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="w-full max-w-4xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.2 }}
                className="aspect-video rounded-2xl overflow-hidden shadow-2xl"
              >
                <SlideRenderer
                  slide={presentation.slides[currentSlide]}
                  theme={presentation.theme}
                />
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-6">
              <button
                onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
                disabled={currentSlide === 0}
                className="px-4 py-2 bg-white/10 rounded-lg text-white disabled:opacity-30"
              >
                Previous
              </button>
              <span className="text-white/60">
                {currentSlide + 1} / {presentation.slides?.length || 0}
              </span>
              <button
                onClick={() => setCurrentSlide(Math.min(presentation.slides.length - 1, currentSlide + 1))}
                disabled={currentSlide === presentation.slides.length - 1}
                className="px-4 py-2 bg-white/10 rounded-lg text-white disabled:opacity-30"
              >
                Next
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

// Simple slide renderer for shared view
function SlideRenderer({ slide, theme }) {
  const gradient = slide.gradient || 'from-indigo-600 to-purple-700';
  const content = slide.content || {};
  
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col items-center justify-center p-12 text-center`}>
      {content.heading && (
        <h1 className="text-5xl font-bold text-white mb-6">{content.heading}</h1>
      )}
      {content.subheading && (
        <p className="text-2xl text-white/80 mb-8">{content.subheading}</p>
      )}
      {content.bullets && (
        <div className="space-y-4 max-w-2xl">
          {content.bullets.map((bullet, i) => (
            <p key={i} className="text-xl text-white/70 flex items-center gap-3">
              <span className="text-indigo-400">•</span> {bullet}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
