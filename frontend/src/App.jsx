/* eslint-disable react/prop-types, sonarjs/cognitive-complexity, sonarjs/no-nested-conditional */

import React, { useState, useEffect, useCallback, useRef, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Download, ChevronLeft, ChevronRight, Play, X,
  Trash2, Palette, Type, Layout,
  BarChart3, Clock, Image as ImageIcon,
  Layers, Zap, Target, Brain, Eye, Cpu, Activity, Network,
  ArrowRight,
  Loader2, AlertCircle, CheckCircle2, StickyNote, ChevronDown,
  Code2, MessageSquare
} from "lucide-react";
import Editor from "@monaco-editor/react";
import AIChatPanel from "./components/AIChatPanel";

// Custom Dropdown with Scrollbar
function CustomSelect({ value, onChange, options, label, disabled, className = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const triggerId = useId();

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {label && <label htmlFor={triggerId} className="text-white/70 text-sm font-medium block mb-2">{label}</label>}
      <button
        id={triggerId}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className="w-full bg-gray-900 border border-white/20 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 flex items-center justify-between disabled:opacity-50"
      >
        <span className="truncate">{selectedOption ? selectedOption.label : "Select..."}</span>
        <ChevronDown size={16} className={`ml-2 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-1 bg-gray-900 border border-white/20 rounded-xl shadow-xl max-h-60 overflow-hidden"
          >
            <div className="max-h-56 overflow-y-auto custom-scrollbar">
              {options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 text-sm hover:bg-indigo-600 transition-colors ${
                    value === option.value ? 'bg-indigo-600 text-white' : 'text-white'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const THEMES = {
  midnight: {
    name: "Midnight",
    editorBg: "bg-[#0a0a0f]",
    sidebarBg: "bg-[#111118]/90",
    toolbarBg: "bg-[#111118]/80",
    canvasBg: "bg-[#0d0d14]",
    thumbnailBg: "bg-[#18182a]",
    thumbnailActive: "ring-indigo-500",
    accent: "indigo",
    accentColor: "#6366f1",
  },
  obsidian: {
    name: "Obsidian",
    editorBg: "bg-[#0c0c0c]",
    sidebarBg: "bg-[#161616]/90",
    toolbarBg: "bg-[#161616]/80",
    canvasBg: "bg-[#0e0e0e]",
    thumbnailBg: "bg-[#1c1c1c]",
    thumbnailActive: "ring-rose-500",
    accent: "rose",
    accentColor: "#e11d48",
  },
  arctic: {
    name: "Arctic",
    editorBg: "bg-[#f0f4f8]",
    sidebarBg: "bg-white/80",
    toolbarBg: "bg-white/80",
    canvasBg: "bg-[#e8ecf0]",
    thumbnailBg: "bg-white",
    thumbnailActive: "ring-blue-500",
    accent: "blue",
    accentColor: "#2563eb",
  },
};

const DEFAULT_PRESENTATION = {
  title: "Welcome to DeckForge",
  theme: "midnight",
  slides: [
    {
      layout: "hero_center",
      gradient: "from-indigo-600 to-purple-700",
      content: {
        heading: "DeckForge",
        subheading: "AI-Powered Presentations That Inspire",
        image_query: "abstract neural network dark",
        speaker_notes: "Welcome your audience. Introduce the power of AI-driven presentations.",
      },
    },
    {
      layout: "hero_split",
      gradient: "from-blue-600 to-cyan-600",
      content: {
        heading: "Create in Seconds",
        subheading: "Type a topic. Get a stunning deck.",
        bullets: [
          "AI generates content & layouts",
          "11 professional slide templates",
          "Export to PowerPoint instantly",
        ],
        image_query: "modern presentation design",
        speaker_notes: "Explain how simple it is — one prompt creates a full presentation.",
      },
    },
    {
      layout: "three_column",
      gradient: "from-violet-600 to-fuchsia-700",
      content: {
        heading: "How It Works",
        columns: [
          { title: "Describe", body: "Enter your topic and audience", icon: "type" },
          { title: "Generate", body: "AI crafts perfect slides", icon: "zap" },
          { title: "Present", body: "Export or present live", icon: "play" },
        ],
        image_query: "workflow steps minimal",
        speaker_notes: "Walk through the three-step process.",
      },
    },
    {
      layout: "stats_grid",
      gradient: "from-emerald-600 to-teal-700",
      content: {
        heading: "Built for Impact",
        stats: [
          { value: "11+", label: "Layout Types" },
          { value: "< 30s", label: "Generation Time" },
          { value: "∞", label: "Possibilities" },
          { value: "1-Click", label: "PPTX Export" },
        ],
        image_query: "data visualization dashboard",
        speaker_notes: "Highlight the platform's capabilities with concrete numbers.",
      },
    },
    {
      layout: "closing",
      gradient: "from-indigo-800 to-purple-900",
      content: {
        heading: "Ready to Begin?",
        subheading: "Click the ✨ button above to generate your first AI deck",
        image_query: "rocket launch inspiration",
        speaker_notes: "Encourage the audience to try DeckForge right now.",
      },
    },
  ],
};

const ICON_MAP = {
  zap: Zap, target: Target, brain: Brain, eye: Eye,
  cpu: Cpu, activity: Activity, network: Network,
  layers: Layers, sparkles: Sparkles, play: Play,
  type: Type, layout: Layout, download: Download,
  clock: Clock, chart: BarChart3, image: ImageIcon,
};

const getIcon = (name, size = 24) => {
  const Icon = ICON_MAP[name?.toLowerCase()] || Zap;
  return <Icon size={size} />;
};

const HERO_BLOB_KEYS = Array.from({ length: 20 }, (_, i) => `hero-blob-${i}`);
const CLOSING_RING_KEYS = Array.from({ length: 6 }, (_, i) => `closing-ring-${i}`);
const MESH_COL_KEYS = Array.from({ length: 6 }, (_, i) => `mesh-col-${i}`);
const MESH_ROW_KEYS = Array.from({ length: 5 }, (_, i) => `mesh-row-${i}`);

function HeroCenterLayout({ content, gradient }) {
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col items-center justify-center p-[8%] text-center relative overflow-hidden`}>
      <div className="absolute inset-0 opacity-10">
        {HERO_BLOB_KEYS.map((blobKey) => (
          <div key={blobKey} className="absolute rounded-full bg-white/20" style={{
            width: `${Math.random() * 100 + 20}px`,
            height: `${Math.random() * 100 + 20}px`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            filter: 'blur(40px)',
          }} />
        ))}
      </div>
      <motion.h1
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className="text-[5vw] md:text-[3.5vw] font-black text-white leading-[1.1] tracking-tight relative z-10 drop-shadow-lg"
      >
        {content.heading}
      </motion.h1>
      {content.subheading && (
        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-[2vw] md:text-[1.4vw] text-white/80 mt-[2%] max-w-[70%] leading-relaxed relative z-10 font-light"
        >
          {content.subheading}
        </motion.p>
      )}
    </div>
  );
}

function HeroSplitLayout({ content, gradient }) {
  return (
    <div className="w-full h-full flex">
      <div className="w-[42%] h-full bg-white flex flex-col justify-center p-[5%] relative">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <h1 className="text-[3vw] md:text-[2.2vw] font-extrabold text-gray-900 leading-[1.15] tracking-tight">
            {content.heading}
          </h1>
          {content.subheading && (
            <p className="text-[1.3vw] md:text-[1vw] text-gray-500 mt-[4%] leading-relaxed font-medium">
              {content.subheading}
            </p>
          )}
          {content.bullets && (
            <div className="mt-[6%] space-y-[6%]">
              {content.bullets.map((b, i) => (
                <motion.div key={b} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }} className="flex items-start gap-[3%]">
                  <div className="w-[8%] aspect-square rounded-md bg-gray-100 flex items-center justify-center flex-shrink-0 mt-[1%]">
                    <div className="w-[40%] aspect-square rounded-full bg-indigo-500" />
                  </div>
                  <p className="text-[1.1vw] md:text-[0.85vw] text-gray-700 font-medium leading-snug">{b}</p>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
      <div className={`w-[58%] h-full bg-gradient-to-br ${gradient} relative overflow-hidden flex items-center justify-center`}>
        {content.image_url ? (
          <img src={content.image_url} alt="" className="absolute inset-0 w-full h-full object-cover opacity-70" />
        ) : (
          <NeuralMeshSVG />
        )}
        <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-black/20" />
      </div>
    </div>
  );
}

function ContentBulletsLayout({ content, gradient }) {
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} flex relative overflow-hidden`}>
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '30px 30px'
        }} />
      </div>
      <div className="w-full h-full flex flex-col justify-center p-[6%] relative z-10">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="text-[3vw] md:text-[2.2vw] font-extrabold text-white leading-tight tracking-tight mb-[2%]">
          {content.heading}
        </motion.h1>
        {content.subheading && (
          <p className="text-[1.3vw] md:text-[1vw] text-white/70 mb-[4%] font-medium">{content.subheading}</p>
        )}
        {content.bullets && (
          <div className="space-y-[3%] max-w-[70%]">
            {content.bullets.map((b, i) => (
              <motion.div key={b} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                className="flex items-center gap-[2%] bg-white/10 backdrop-blur-sm rounded-xl p-[2%] border border-white/10">
                <div className="w-[5%] aspect-square rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                  <ArrowRight size={14} className="text-white" />
                </div>
                <p className="text-[1.2vw] md:text-[0.9vw] text-white font-medium">{b}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TwoColumnLayout({ content, gradient }) {
  const cols = content.columns || [
    { title: "Column 1", body: "Content here", icon: "zap" },
    { title: "Column 2", body: "Content here", icon: "target" },
  ];
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col p-[6%] relative overflow-hidden`}>
      <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="text-[2.8vw] md:text-[2vw] font-extrabold text-white mb-[5%] tracking-tight">
        {content.heading}
      </motion.h1>
      <div className="flex-1 grid grid-cols-2 gap-[4%]">
        {cols.slice(0, 2).map((col, i) => (
          <motion.div key={col.title} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.15 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-[8%] border border-white/15 flex flex-col">
            <div className="w-[20%] aspect-square rounded-xl bg-white/20 flex items-center justify-center mb-[6%] text-white">
              {getIcon(col.icon, 28)}
            </div>
            <h3 className="text-[1.6vw] md:text-[1.2vw] font-bold text-white mb-[3%]">{col.title}</h3>
            <p className="text-[1.1vw] md:text-[0.85vw] text-white/70 leading-relaxed">{col.body}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ThreeColumnLayout({ content, gradient }) {
  const cols = content.columns || [];
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col p-[6%] relative overflow-hidden`}>
      <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="text-[2.8vw] md:text-[2vw] font-extrabold text-white mb-[5%] tracking-tight text-center">
        {content.heading}
      </motion.h1>
      <div className="flex-1 grid grid-cols-3 gap-[3%]">
        {cols.slice(0, 3).map((col, i) => (
          <motion.div key={col.title} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.12 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-[8%] border border-white/15 flex flex-col items-center text-center">
            <div className="w-[28%] aspect-square rounded-2xl bg-white/20 flex items-center justify-center mb-[8%] text-white">
              {getIcon(col.icon, 30)}
            </div>
            <h3 className="text-[1.4vw] md:text-[1.05vw] font-bold text-white mb-[4%]">{col.title}</h3>
            <p className="text-[1vw] md:text-[0.78vw] text-white/70 leading-relaxed">{col.body}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ImageFullLayout({ content, gradient }) {
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} relative overflow-hidden flex items-end`}>
      {content.image_url && (
        <img src={content.image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      <div className="relative z-10 p-[6%] w-full">
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          className="text-[3.5vw] md:text-[2.5vw] font-extrabold text-white leading-tight tracking-tight drop-shadow-xl">
          {content.heading}
        </motion.h1>
        {content.subheading && (
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-[1.4vw] md:text-[1.05vw] text-white/80 mt-[1.5%] max-w-[60%] font-medium">
            {content.subheading}
          </motion.p>
        )}
      </div>
    </div>
  );
}

function QuoteLayout({ content, gradient }) {
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col items-center justify-center p-[8%] text-center relative overflow-hidden`}>
      <div className="absolute top-[8%] left-[8%] text-white/10 text-[12vw] font-serif leading-none">"</div>
      <motion.blockquote initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="text-[2.4vw] md:text-[1.7vw] text-white font-medium leading-relaxed max-w-[75%] relative z-10 italic">
        "{content.quote_text || content.heading}"
      </motion.blockquote>
      {content.quote_author && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="text-[1.2vw] md:text-[0.9vw] text-white/60 mt-[3%] font-semibold tracking-wide uppercase">
          — {content.quote_author}
        </motion.p>
      )}
    </div>
  );
}

function StatsGridLayout({ content, gradient }) {
  const stats = content.stats || [];
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col p-[6%] relative overflow-hidden`}>
      <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="text-[2.8vw] md:text-[2vw] font-extrabold text-white mb-[5%] tracking-tight text-center">
        {content.heading}
      </motion.h1>
      <div className={`flex-1 grid gap-[3%] ${stats.length <= 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
        {stats.map((stat, i) => (
          <motion.div key={`${stat.value}-${stat.label}`} initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.15 + i * 0.1 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/15 flex flex-col items-center justify-center p-[5%]">
            <span className="text-[3.5vw] md:text-[2.5vw] font-black text-white tracking-tight">
              {stat.value}
            </span>
            <span className="text-[1vw] md:text-[0.78vw] text-white/60 mt-[4%] uppercase tracking-widest font-semibold">
              {stat.label}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function TimelineLayout({ content, gradient }) {
  const items = content.timeline_items || [];
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col p-[6%] relative overflow-hidden`}>
      <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="text-[2.8vw] md:text-[2vw] font-extrabold text-white mb-[5%] tracking-tight">
        {content.heading}
      </motion.h1>
      <div className="flex-1 flex items-center">
        <div className="w-full relative">
          <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-white/20 -translate-y-1/2" />
          <div className="flex justify-between relative z-10">
            {items.map((item, i) => (
              <motion.div key={`${item.year}-${item.event}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.12 }} className="flex flex-col items-center max-w-[18%]">
                <div className="w-[1.2vw] h-[1.2vw] rounded-full bg-white shadow-lg shadow-white/30 mb-[20%]" />
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-[15%] border border-white/15 text-center">
                  <span className="text-[1.2vw] md:text-[0.9vw] font-bold text-white block">{item.year}</span>
                  <span className="text-[0.9vw] md:text-[0.7vw] text-white/70 mt-[5%] block leading-snug">{item.event}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ComparisonLayout({ content, gradient }) {
  const comp = content.comparison || { left: { title: "Option A", bullets: [] }, right: { title: "Option B", bullets: [] } };
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col p-[6%] relative overflow-hidden`}>
      <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="text-[2.8vw] md:text-[2vw] font-extrabold text-white mb-[4%] tracking-tight text-center">
        {content.heading}
      </motion.h1>
      <div className="flex-1 grid grid-cols-2 gap-[3%]">
        {[comp.left, comp.right].map((side, i) => (
          <motion.div key={side.title} initial={{ opacity: 0, x: i === 0 ? -30 : 30 }}
            animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.15 }}
            className={`rounded-2xl p-[6%] border flex flex-col ${
              i === 0
                ? 'bg-white/5 border-white/10'
                : 'bg-white/15 border-white/20'
            }`}>
            <h3 className="text-[1.6vw] md:text-[1.2vw] font-bold text-white mb-[5%] text-center">
              {side.title}
            </h3>
            <div className="space-y-[4%]">
              {(side.bullets || []).map((b, j) => (
                <div key={b} className="flex items-start gap-[3%]">
                  <div className={`w-[6%] aspect-square rounded-full mt-[2%] flex-shrink-0 ${
                    i === 0 ? 'bg-white/30' : 'bg-white/50'
                  }`} />
                  <p className="text-[1vw] md:text-[0.78vw] text-white/80 leading-relaxed">{b}</p>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ClosingLayout({ content, gradient }) {
  return (
    <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col items-center justify-center p-[8%] text-center relative overflow-hidden`}>
      <div className="absolute inset-0">
        {CLOSING_RING_KEYS.map((ringKey, i) => (
          <motion.div key={ringKey} className="absolute rounded-full"
            animate={{ scale: [1, 1.2, 1], opacity: [0.05, 0.1, 0.05] }}
            transition={{ duration: 4, delay: i * 0.5, repeat: Infinity }}
            style={{
              width: `${20 + i * 15}%`, height: `${20 + i * 15}%`,
              left: `${50 - (10 + i * 7.5)}%`, top: `${50 - (10 + i * 7.5)}%`,
              border: '1px solid rgba(255,255,255,0.1)',
            }} />
        ))}
      </div>
      <motion.h1 initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="text-[4.5vw] md:text-[3.2vw] font-black text-white leading-[1.1] tracking-tight relative z-10">
        {content.heading}
      </motion.h1>
      {content.subheading && (
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="text-[1.6vw] md:text-[1.15vw] text-white/70 mt-[3%] max-w-[60%] relative z-10 font-light">
          {content.subheading}
        </motion.p>
      )}
    </div>
  );
}

function NeuralMeshSVG() {
  return (
    <svg viewBox="0 0 400 300" className="w-[70%] h-[70%] opacity-30">
      {MESH_COL_KEYS.map((_, i) =>
        MESH_ROW_KEYS.map((__, j) => (
          <g key={`${MESH_COL_KEYS[i]}-${MESH_ROW_KEYS[j]}`}>
            <circle cx={40 + i * 65} cy={30 + j * 60} r="5" fill="white" opacity="0.8" />
            {i < 5 && <line x1={45 + i * 65} y1={30 + j * 60} x2={100 + i * 65} y2={30 + j * 60} stroke="white" strokeWidth="0.5" opacity="0.3" />}
            {j < 4 && <line x1={40 + i * 65} y1={35 + j * 60} x2={40 + i * 65} y2={85 + j * 60} stroke="white" strokeWidth="0.5" opacity="0.3" />}
          </g>
        ))
      )}
    </svg>
  );
}

const LAYOUT_MAP = {
  hero_center: HeroCenterLayout,
  hero_split: HeroSplitLayout,
  content_bullets: ContentBulletsLayout,
  two_column: TwoColumnLayout,
  three_column: ThreeColumnLayout,
  image_full: ImageFullLayout,
  quote: QuoteLayout,
  stats_grid: StatsGridLayout,
  timeline: TimelineLayout,
  comparison: ComparisonLayout,
  closing: ClosingLayout,
};

function SlideRenderer({ slide, theme = "midnight" }) {
  // Handle code-mode slides
  if (slide.mode === "code" && slide.code_content) {
    return <CodeSlidePreview html={slide.code_content.html} css={slide.code_content.css} theme={theme} />;
  }
  
  // Template mode slides
  const LayoutComponent = LAYOUT_MAP[slide.layout] || ContentBulletsLayout;
  return <LayoutComponent content={slide.content} gradient={slide.gradient} />;
}

function sanitizeCodeSlidePayload(html, css) {
  const rawHtml = typeof html === "string" ? html : "";
  const rawCss = typeof css === "string" ? css : "";

  let cleanedHtml = rawHtml
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .trim();

  // Remove leaked CSS declarations that may appear as plain text inside HTML.
  cleanedHtml = cleanedHtml
    .replace(/(?:html\s*,\s*body|\.slide(?:[\s\w\.,:#>\-*]+)?|table)\s*\{[^{}]*\}/gi, "")
    .replace(/\\n/g, " ")
    .trim();

  // Drop leaked CSS preambles before real HTML tags.
  const firstTagIndex = cleanedHtml.indexOf("<");
  if (firstTagIndex > 0) {
    const prefix = cleanedHtml.slice(0, firstTagIndex);
    if (["html, body", ".slide", "table-layout", "overflow-wrap", "max-width"].some((t) => prefix.includes(t))) {
      cleanedHtml = cleanedHtml.slice(firstTagIndex);
    }
  }

  cleanedHtml = cleanedHtml.replace(/^\s*(?:[^<{]+\{[^{}]*\}\s*)+/, "").trim();

  // If html is still CSS-like text, discard it.
  if (!cleanedHtml.includes("<") && cleanedHtml.includes("{") && cleanedHtml.includes("}")) {
    cleanedHtml = "";
  }

  if (!cleanedHtml) {
    cleanedHtml = "<div class='slide'></div>";
  } else if (!/<div[\s>]/i.test(cleanedHtml)) {
    cleanedHtml = `<div class=\"slide\">${cleanedHtml}</div>`;
  }

  const cleanedCss = rawCss.replace(/<\/?style[^>]*>/gi, "").trim();

  return {
    html: cleanedHtml,
    css: cleanedCss,
  };
}

// Code Mode Slide Preview Component
function CodeSlidePreview({ html, css, theme = "midnight" }) {
  const iframeRef = useRef(null);
  const sanitized = sanitizeCodeSlidePayload(html, css);
  const fitGuardCss = `
    html, body {
      width: 1280px;
      height: 720px;
      overflow: hidden !important;
    }
    .slide {
      width: 100%;
      height: 100%;
      max-width: 100%;
      max-height: 100%;
      overflow: hidden;
    }
    .slide, .slide * {
      box-sizing: border-box;
      max-width: 100%;
    }
    .slide h1, .slide h2, .slide h3,
    .slide p, .slide li, .slide span {
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .slide img, .slide svg, .slide canvas, .slide video {
      max-width: 100% !important;
      max-height: 100% !important;
      height: auto;
    }
    .slide pre, .slide code {
      white-space: pre-wrap;
      word-break: break-word;
    }
    .slide table {
      width: 100%;
      table-layout: fixed;
    }
  `;
  
  const tokens = {
    midnight: { bg: '#0f0f1a', text: '#ffffff', accent: '#6366f1' },
    arctic: { bg: '#f8fafc', text: '#0f172a', accent: '#2563eb' },
    noir: { bg: '#000000', text: '#ffffff', accent: '#ffffff' },
    ember: { bg: '#1a0a0a', text: '#fff5f0', accent: '#ff6b35' },
    forest: { bg: '#0a1a0f', text: '#f0fdf4', accent: '#22c55e' },
  };
  
  const t = tokens[theme] || tokens.midnight;
  
  const fullHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: 'Inter', sans-serif; 
          background: ${t.bg}; 
          color: ${t.text};
          width: 1280px; height: 720px;
          overflow: hidden;
        }
        .slide { width: 100%; height: 100%; position: relative; }
        ${sanitized.css}
        ${fitGuardCss}
      </style>
    </head>
    <body>
      <div class="slide">${sanitized.html}</div>
    </body>
    </html>
  `;

  return (
    <iframe
      ref={iframeRef}
      srcDoc={fullHtml}
      className="w-full h-full border-0"
      sandbox="allow-same-origin"
      title="Code Slide Preview"
    />
  );
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const API_ACCESS_KEY = import.meta.env.VITE_BACKEND_API_ACCESS_KEY || "";

function getApiHeaders(includeJson = true) {
  const headers = {};
  if (includeJson) {
    headers["Content-Type"] = "application/json";
  }
  if (API_ACCESS_KEY) {
    headers["X-API-Key"] = API_ACCESS_KEY;
  }
  return headers;
}

async function apiGenerate(topic, numSlides, audience, style, model) {
  const res = await fetch(`${API_BASE}/api/generate`, {
    method: "POST",
    headers: getApiHeaders(true),
    body: JSON.stringify({ topic, num_slides: numSlides, audience, style, model }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || "Generation failed");
  }
  return res.json();
}

async function apiExportPptx(presentation) {
  const res = await fetch(`${API_BASE}/api/export/pptx`, {
    method: "POST",
    headers: getApiHeaders(true),
    body: JSON.stringify(presentation),
  });
  if (!res.ok) throw new Error("Export failed");
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${presentation.title || "presentation"}.pptx`;
  a.click();
  URL.revokeObjectURL(url);
}

function AIModal({ isOpen, onClose, onGenerate, isGenerating }) {
  const [topic, setTopic] = useState("");
  const [numSlides, setNumSlides] = useState(10);
  const [audience, setAudience] = useState("general");
  const [style, setStyle] = useState("modern");
  const [selectedModel, setSelectedModel] = useState("");
  const [availableModels, setAvailableModels] = useState([]);
  const [loadingModels, setLoadingModels] = useState(false);

  useEffect(() => {
    if (isOpen && availableModels.length === 0) {
      setLoadingModels(true);
      fetch(`${API_BASE}/api/models`, { headers: getApiHeaders(false) })
        .then(res => {
          if (!res.ok) {
            throw new Error("Failed to fetch models");
          }
          return res.json();
        })
        .then(data => {
          setAvailableModels(data);
          if (data.length > 0) {
            setSelectedModel(data[0].name);
          }
        })
        .catch(err => {
          console.error("Failed to load models:", err);
          setSelectedModel("gemini-1.5-flash");
        })
        .finally(() => setLoadingModels(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGenerate = () => {
    if (!topic.trim()) return;
    onGenerate(topic, numSlides, audience, style, selectedModel);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && !isGenerating && onClose()}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        className="bg-[#1a1a2e] rounded-2xl border border-white/10 p-8 max-w-lg w-full shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-white font-bold text-lg">AI Deck Generator</h2>
              <p className="text-white/50 text-sm">Describe your presentation topic</p>
            </div>
          </div>
          {!isGenerating && (
            <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
              <X size={20} />
            </button>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="topic-input" className="text-white/70 text-sm font-medium block mb-2">Topic *</label>
            <textarea id="topic-input" value={topic} onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. The Future of Quantum Computing for tech executives..."
              className="w-full h-24 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none text-sm"
              disabled={isGenerating} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <CustomSelect
              label="Model"
              value={selectedModel}
              onChange={setSelectedModel}
              disabled={isGenerating || loadingModels}
              options={
                loadingModels
                  ? [{ value: "", label: "Loading..." }]
                  : (availableModels.length > 0
                      ? availableModels.map(m => ({ value: m.name, label: m.display_name }))
                      : [{ value: "gemini-1.5-flash", label: "gemini-1.5-flash" }])
              }
            />
            <CustomSelect
              label="Slides"
              value={numSlides}
              onChange={(val) => setNumSlides(Number(val))}
              disabled={isGenerating}
              options={[5, 8, 10, 12, 15].map(n => ({ value: n, label: `${n} slides` }))}
            />
            <CustomSelect
              label="Audience"
              value={audience}
              onChange={setAudience}
              disabled={isGenerating}
              options={["general", "executives", "technical", "students", "investors"].map(a => ({ 
                value: a, 
                label: a.charAt(0).toUpperCase() + a.slice(1) 
              }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <CustomSelect
              label="Style"
              value={style}
              onChange={setStyle}
              disabled={isGenerating}
              options={["modern", "minimal", "bold", "corporate", "creative"].map(s => ({ 
                value: s, 
                label: s.charAt(0).toUpperCase() + s.slice(1) 
              }))}
            />
          </div>

          <button onClick={handleGenerate} disabled={!topic.trim() || isGenerating}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 text-sm">
            {isGenerating ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Generating your deck...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate Presentation
              </>
            )}
          </button>
        </div>

        {isGenerating && (
          <div className="mt-4">
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div className="h-full bg-indigo-500 rounded-full"
                initial={{ width: "0%" }}
                animate={{ width: "90%" }}
                transition={{ duration: 25, ease: "easeOut" }} />
            </div>
            <p className="text-white/40 text-xs mt-2 text-center">AI is crafting your slides — this takes 15-30 seconds</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function PresentationMode({ slides, startIndex, onExit }) {
  const [idx, setIdx] = useState(startIndex);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onExit();
      if (e.key === "ArrowRight" || e.key === " ") setIdx(i => Math.min(i + 1, slides.length - 1));
      if (e.key === "ArrowLeft") setIdx(i => Math.max(i - 1, 0));
    };
    globalThis.addEventListener("keydown", handleKey);
    return () => globalThis.removeEventListener("keydown", handleKey);
  }, [slides.length, onExit]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center cursor-none"
      onClick={() => setIdx(i => Math.min(i + 1, slides.length - 1))}>
      <div className="w-full h-full max-h-screen aspect-video">
        <AnimatePresence mode="wait">
          <motion.div key={idx} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.3 }} className="w-full h-full">
            <SlideRenderer slide={slides[idx]} />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md rounded-full px-4 py-2 flex items-center gap-4 opacity-0 hover:opacity-100 transition-opacity cursor-default">
        <span className="text-white/60 text-sm font-mono">{idx + 1} / {slides.length}</span>
        <button onClick={(e) => { e.stopPropagation(); onExit(); }}
          className="text-white/60 hover:text-white transition-colors">
          <X size={16} />
        </button>
      </div>
    </motion.div>
  );
}

export default function App() {
  const [presentation, setPresentation] = useState(DEFAULT_PRESENTATION);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [editorTheme, setEditorTheme] = useState("midnight");
  const [showAIModal, setShowAIModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPresentMode, setIsPresentMode] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [toast, setToast] = useState(null);
  const [direction, setDirection] = useState(0);
  
  // v2 Features
  const [generationMode, setGenerationMode] = useState("template"); // template | code
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [editingSlideIndex, setEditingSlideIndex] = useState(null);
  const [slideHtml, setSlideHtml] = useState("");
  const [slideCss, setSlideCss] = useState("");
  const [showChatPanel, setShowChatPanel] = useState(false);
  const [activeEditorTab, setActiveEditorTab] = useState("html");

  const theme = THEMES[editorTheme];
  const slides = presentation.slides;
  const slide = slides[currentSlide] || slides[0];
  const isDark = editorTheme !== "arctic";

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if (showAIModal || isPresentMode) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        setDirection(1);
        setCurrentSlide(i => Math.min(i + 1, slides.length - 1));
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        setDirection(-1);
        setCurrentSlide(i => Math.max(i - 1, 0));
      }
    };
    globalThis.addEventListener("keydown", handleKey);
    return () => globalThis.removeEventListener("keydown", handleKey);
  }, [slides.length, showAIModal, isPresentMode]);

  const handleGenerate = async (topic, numSlides, audience, style, model) => {
    setIsGenerating(true);
    try {
      const res = await fetch(`${API_BASE}/api/generate`, {
        method: "POST",
        headers: getApiHeaders(true),
        body: JSON.stringify({ 
          topic, 
          num_slides: numSlides, 
          audience, 
          style, 
          model,
          mode: generationMode 
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Unknown error" }));
        throw new Error(err.detail || "Generation failed");
      }
      const data = await res.json();
      setPresentation(data);
      setCurrentSlide(0);
      setShowAIModal(false);
      setGenerationMode(data.mode || "template");
      showToast(`Generated ${data.slides.length} slides for "${data.title}" (${data.mode} mode)`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = async () => {
    try {
      showToast("Exporting to PowerPoint...");
      await apiExportPptx(presentation);
      showToast("Download started!");
    } catch {
      showToast("Export failed — is the backend running?", "error");
    }
  };

  const deleteSlide = (idx) => {
    if (slides.length <= 1) return;
    const next = [...slides];
    next.splice(idx, 1);
    setPresentation(p => ({ ...p, slides: next }));
    if (currentSlide >= next.length) setCurrentSlide(next.length - 1);
    showToast("Slide deleted");
  };

  const goTo = (idx) => {
    setDirection(idx > currentSlide ? 1 : -1);
    setCurrentSlide(idx);
  };

  return (
    <div className={`h-screen flex flex-col ${theme.editorBg} transition-colors duration-300`}>
      <header className={`h-14 flex-shrink-0 ${theme.toolbarBg} backdrop-blur-xl border-b ${isDark ? 'border-white/5' : 'border-black/10'} flex items-center justify-between px-4 z-30`}>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Layers size={14} className="text-white" />
            </div>
            <span className={`font-bold text-sm tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
              DeckForge
            </span>
          </div>
          <div className={`h-5 w-px ${isDark ? 'bg-white/10' : 'bg-black/10'}`} />
          <span className={`text-xs font-medium truncate max-w-[200px] ${isDark ? 'text-white/50' : 'text-gray-500'}`}>
            {presentation.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex items-center gap-1 p-1 bg-white/5 rounded-lg border border-white/10">
            <button
              onClick={() => setGenerationMode("template")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                generationMode === "template" 
                  ? "bg-indigo-600 text-white" 
                  : "text-white/60 hover:text-white"
              }`}
            >
              <Layout size={12} />
              Template
            </button>
            <button
              onClick={() => setGenerationMode("code")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                generationMode === "code" 
                  ? "bg-pink-600 text-white" 
                  : "text-white/60 hover:text-white"
              }`}
            >
              <Code2 size={12} />
              Code
            </button>
          </div>

          <button onClick={() => {
            const keys = Object.keys(THEMES);
            const next = keys[(keys.indexOf(editorTheme) + 1) % keys.length];
            setEditorTheme(next);
          }} className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-white/5 text-white/50 hover:text-white' : 'hover:bg-black/5 text-gray-500 hover:text-gray-900'}`}
            title="Switch editor theme">
            <Palette size={16} />
          </button>

          <button onClick={() => setShowNotes(!showNotes)}
            className={`p-2 rounded-lg transition-colors ${showNotes ? 'bg-indigo-600/20 text-indigo-400' : isDark ? 'hover:bg-white/5 text-white/50 hover:text-white' : 'hover:bg-black/5 text-gray-500 hover:text-gray-900'}`}
            title="Speaker notes">
            <StickyNote size={16} />
          </button>

          {presentation.mode === "code" && (
            <>
              <button onClick={() => setShowCodeEditor(!showCodeEditor)}
                className={`p-2 rounded-lg transition-colors ${showCodeEditor ? 'bg-pink-600/20 text-pink-400' : isDark ? 'hover:bg-white/5 text-white/50 hover:text-white' : 'hover:bg-black/5 text-gray-500 hover:text-gray-900'}`}
                title="Code Editor">
                <Code2 size={16} />
              </button>
              <button onClick={() => setShowChatPanel(!showChatPanel)}
                className={`p-2 rounded-lg transition-colors ${showChatPanel ? 'bg-pink-600/20 text-pink-400' : isDark ? 'hover:bg-white/5 text-white/50 hover:text-white' : 'hover:bg-black/5 text-gray-500 hover:text-gray-900'}`}
                title="AI Chat">
                <MessageSquare size={16} />
              </button>
            </>
          )}

          <div className={`h-5 w-px ${isDark ? 'bg-white/10' : 'bg-black/10'}`} />

          <button onClick={() => setShowAIModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors">
            <Sparkles size={14} />
            <span className="hidden sm:inline">Generate</span>
          </button>

          <button onClick={handleExport}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              isDark ? 'bg-white/5 hover:bg-white/10 text-white/80' : 'bg-black/5 hover:bg-black/10 text-gray-700'
            }`}>
            <Download size={14} />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button onClick={() => setIsPresentMode(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              isDark ? 'bg-white/5 hover:bg-white/10 text-white/80' : 'bg-black/5 hover:bg-black/10 text-gray-700'
            }`}>
            <Play size={14} />
            <span className="hidden sm:inline">Present</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className={`w-48 xl:w-56 flex-shrink-0 ${theme.sidebarBg} backdrop-blur-xl border-r ${isDark ? 'border-white/5' : 'border-black/10'} flex flex-col`}>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {slides.map((s, idx) => (
              <motion.div
                key={s.id || `${s.layout}-${s.content?.heading || "slide"}`}
                onClick={() => goTo(idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    goTo(idx);
                  }
                }}
                role="button"
                tabIndex={0}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className={`w-full group relative rounded-xl overflow-hidden transition-all ${
                  idx === currentSlide
                    ? `ring-2 ${theme.thumbnailActive} shadow-lg`
                    : `ring-1 ${isDark ? 'ring-white/5 hover:ring-white/15' : 'ring-black/10 hover:ring-black/20'}`
                }`}>
                <div className="aspect-video w-full overflow-hidden rounded-xl">
                  <div className="w-full h-full transform scale-100 origin-top-left pointer-events-none">
                    <SlideRenderer slide={s} />
                  </div>
                </div>
                <div className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                  idx === currentSlide
                    ? 'bg-indigo-600 text-white'
                    : isDark ? 'bg-black/50 text-white/60' : 'bg-white/80 text-gray-600'
                }`}>
                  {idx + 1}
                </div>
                {slides.length > 1 && (
                  <button onClick={(e) => { e.stopPropagation(); deleteSlide(idx); }}
                    className="absolute top-1.5 right-1.5 p-1 rounded bg-red-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600">
                    <Trash2 size={10} />
                  </button>
                )}
              </motion.div>
            ))}
          </div>

          <div className={`p-3 border-t ${isDark ? 'border-white/5' : 'border-black/10'}`}>
            <div className={`text-center text-[10px] font-medium ${isDark ? 'text-white/30' : 'text-gray-400'}`}>
              {slides.length} slide{slides.length === 1 ? '' : 's'} · Use ← → keys
            </div>
          </div>
        </aside>

        <main className={`flex-1 flex flex-col items-center justify-center p-4 md:p-8 ${theme.canvasBg} relative overflow-hidden`}>
          <div className="absolute inset-0 opacity-[0.015]">
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, ${isDark ? 'white' : 'black'} 0.5px, transparent 0)`,
              backgroundSize: '20px 20px',
            }} />
          </div>

          <div className="w-full max-w-5xl relative z-10">
            <div className={`h-1 rounded-full mb-4 overflow-hidden ${isDark ? 'bg-white/5' : 'bg-black/5'}`}>
              <motion.div className="h-full bg-indigo-500 rounded-full"
                animate={{ width: `${((currentSlide + 1) / slides.length) * 100}%` }}
                transition={{ duration: 0.3 }} />
            </div>

            <div className="aspect-video w-full rounded-2xl overflow-hidden slide-shadow relative">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div key={currentSlide}
                  custom={direction}
                  initial={{ opacity: 0, x: direction >= 0 ? 80 : -80 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction >= 0 ? -80 : 80 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="absolute inset-0">
                  <SlideRenderer slide={slide} />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-1.5">
                {slides.map((_, idx) => (
                  <button key={slides[idx].id || `${slides[idx].layout}-${slides[idx].content?.heading || "slide"}-dot`} onClick={() => goTo(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === currentSlide
                        ? `w-8 bg-indigo-500`
                        : `w-1.5 ${isDark ? 'bg-white/15 hover:bg-white/30' : 'bg-black/15 hover:bg-black/30'}`
                    }`} />
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className={`text-xs font-mono font-medium ${isDark ? 'text-white/40' : 'text-gray-400'}`}>
                  {currentSlide + 1} / {slides.length}
                </span>
                <div className="flex gap-1.5">
                  <button onClick={() => goTo(Math.max(0, currentSlide - 1))}
                    disabled={currentSlide === 0}
                    className={`p-2 rounded-lg transition-all disabled:opacity-20 disabled:cursor-not-allowed ${
                      isDark ? 'bg-white/5 hover:bg-white/10 text-white/70' : 'bg-black/5 hover:bg-black/10 text-gray-600'
                    }`}>
                    <ChevronLeft size={16} />
                  </button>
                  <button onClick={() => goTo(Math.min(slides.length - 1, currentSlide + 1))}
                    disabled={currentSlide === slides.length - 1}
                    className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-all disabled:opacity-20 disabled:cursor-not-allowed">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {showNotes && slide.content.speaker_notes && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className={`w-full max-w-5xl mt-4 rounded-xl p-4 border ${
                  isDark ? 'bg-white/5 border-white/10' : 'bg-white border-black/10'
                }`}>
                <div className="flex items-center gap-2 mb-2">
                  <StickyNote size={12} className={isDark ? 'text-white/40' : 'text-gray-400'} />
                  <span className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-gray-400'}`}>
                    Speaker Notes
                  </span>
                </div>
                <p className={`text-sm leading-relaxed ${isDark ? 'text-white/60' : 'text-gray-600'}`}>
                  {slide.content.speaker_notes}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Code Editor Panel */}
        {showCodeEditor && presentation.mode === "code" && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 450, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="h-full bg-[#0a0a0f] border-l border-white/10 flex flex-col"
          >
            <div className="flex items-center justify-between p-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Code2 size={16} className="text-pink-400" />
                <span className="text-white text-sm font-medium">Code Editor</span>
              </div>
              <button 
                onClick={() => setShowCodeEditor(false)}
                className="p-1 text-white/40 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Slide selector */}
              <div className="p-3 border-b border-white/5">
                <select 
                  value={editingSlideIndex ?? currentSlide}
                  onChange={(e) => {
                    const idx = Number(e.target.value);
                    setEditingSlideIndex(idx);
                    const s = slides[idx];
                    if (s?.code_content) {
                      setSlideHtml(s.code_content.html || "");
                      setSlideCss(s.code_content.css || "");
                    }
                  }}
                  className="w-full bg-gray-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
                >
                  {slides.map((s, i) => (
                    <option key={s.id || `${s.layout}-${s.content?.heading || "slide"}-option`} value={i}>
                      Slide {i + 1}: {s.code_content?.metadata?.heading || `Slide ${i + 1}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Editor Tabs */}
              <div className="flex border-b border-white/10">
                <button
                  onClick={() => setActiveEditorTab("html")}
                  className={`flex-1 py-2 text-sm font-medium transition-colors ${
                    activeEditorTab === "html" 
                      ? "text-pink-400 border-b-2 border-pink-400" 
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  HTML
                </button>
                <button
                  onClick={() => setActiveEditorTab("css")}
                  className={`flex-1 py-2 text-sm font-medium transition-colors ${
                    activeEditorTab === "css" 
                      ? "text-pink-400 border-b-2 border-pink-400" 
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  CSS
                </button>
              </div>

              {/* Code Editor */}
              <div className="flex-1 min-h-0">
                <Editor
                  height="100%"
                  language={activeEditorTab}
                  theme="vs-dark"
                  value={activeEditorTab === "html" ? slideHtml : slideCss}
                  onChange={(val) => {
                    if (activeEditorTab === "html") {
                      setSlideHtml(val || "");
                    } else {
                      setSlideCss(val || "");
                    }
                  }}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    fontFamily: "'JetBrains Mono', monospace",
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                  }}
                />
              </div>

              {/* Action buttons */}
              <div className="p-3 border-t border-white/10 flex gap-2">
                <button 
                  onClick={() => {
                    const idx = editingSlideIndex ?? currentSlide;
                    const s = slides[idx];
                    if (s?.code_content) {
                      setSlideHtml(s.code_content.html || "");
                      setSlideCss(s.code_content.css || "");
                      showToast("Reset to original!");
                    }
                  }}
                  className="px-3 py-2 bg-white/5 hover:bg-white/10 text-white/70 text-sm font-medium rounded-lg"
                >
                  Reset
                </button>
                <button 
                  onClick={() => {
                    const idx = editingSlideIndex ?? currentSlide;
                    const currentSlideData = slides[idx];
                    const updated = [...slides];
                    updated[idx] = {
                      ...currentSlideData,
                      code_content: {
                        html: slideHtml,
                        css: slideCss,
                        metadata: currentSlideData.code_content?.metadata || {
                          heading: "Edited Slide",
                          speaker_notes: "",
                          image_urls: []
                        }
                      }
                    };
                    setPresentation(p => ({ ...p, slides: updated }));
                    showToast("Slide updated!");
                  }}
                  className="flex-1 py-2 bg-pink-600 hover:bg-pink-500 text-white text-sm font-medium rounded-lg"
                >
                  Apply Changes
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showAIModal && (
          <AIModal isOpen={showAIModal} onClose={() => !isGenerating && setShowAIModal(false)}
            onGenerate={handleGenerate} isGenerating={isGenerating} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isPresentMode && (
          <PresentationMode slides={slides} startIndex={currentSlide}
            onExit={() => setIsPresentMode(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showChatPanel && presentation.mode === "code" && (
          <AIChatPanel 
            isOpen={showChatPanel}
            onClose={() => setShowChatPanel(false)}
            slideIndex={currentSlide}
            slideHtml={slideHtml}
            slideCss={slideCss}
            theme={presentation.theme}
            onApplyChanges={(html, css) => {
              setSlideHtml(html);
              setSlideCss(css);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-6 right-6 z-[60] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl border backdrop-blur-xl ${
              toast.type === "error"
                ? 'bg-red-500/20 border-red-500/30 text-red-200'
                : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-200'
            }`}>
            {toast.type === "error" ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            <span className="text-sm font-medium">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
