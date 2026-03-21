import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Layout, Palette, Image as ImageIcon, Type, AlignLeft, AlignCenter, AlignRight, Columns, Layers } from 'lucide-react';

const LAYOUTS = [
  { id: 'full', name: 'Full Width', icon: AlignLeft, description: 'Single column, full width' },
  { id: 'two-column', name: 'Two Column', icon: Columns, description: 'Split into two columns' },
  { id: 'two-column-wide-left', name: 'Wide Left', icon: Columns, description: '60% left, 40% right' },
  { id: 'two-column-wide-right', name: 'Wide Right', icon: Columns, description: '40% left, 60% right' },
  { id: 'three-column', name: 'Three Column', icon: Layers, description: 'Three equal columns' },
  { id: 'hero-image-left', name: 'Image Left', icon: ImageIcon, description: 'Image on left side' },
  { id: 'hero-image-right', name: 'Image Right', icon: ImageIcon, description: 'Image on right side' },
  { id: 'hero-image-top', name: 'Image Top', icon: ImageIcon, description: 'Image at top' },
  { id: 'hero-image-bottom', name: 'Image Bottom', icon: ImageIcon, description: 'Image at bottom' },
  { id: 'hero-image-full', name: 'Full Background', icon: ImageIcon, description: 'Full image background' },
];

const BACKGROUND_TYPES = [
  { id: 'solid', name: 'Solid Color', icon: Palette },
  { id: 'gradient', name: 'Gradient', icon: Layers },
  { id: 'image', name: 'Image', icon: ImageIcon },
];

const GRADIENT_PRESETS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
];

const SOLID_COLORS = [
  '#0a0a0f', '#1a1a2e', '#16213e', '#0f3460',
  '#1a1a2e', '#2d2d44', '#3d3d5c', '#4a4a6a',
  '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
  '#ec4899', '#f43f5e', '#ef4444', '#f97316',
];

export default function CardSettings({ card, onClose, onUpdate }) {
  const [activeTab, setActiveTab] = useState('layout');
  const [bgType, setBgType] = useState(card?.background?.type || 'solid');
  const [bgColor, setBgColor] = useState(card?.background?.value || '#0a0a0f');
  const [gradient, setGradient] = useState(card?.background?.value || GRADIENT_PRESETS[0]);
  const [imageUrl, setImageUrl] = useState(card?.background?.value || '');

  const handleLayoutChange = (layoutId) => {
    onUpdate({ layout: layoutId });
  };

  const handleBackgroundChange = () => {
    let value = bgColor;
    if (bgType === 'gradient') {
      value = gradient;
    } else if (bgType === 'image') {
      value = imageUrl;
    }
    onUpdate({
      background: {
        type: bgType,
        value: value,
      }
    });
  };

  if (!card) return null;

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      className="fixed right-0 top-0 h-full w-80 bg-gray-900 border-l border-white/10 shadow-xl z-50 flex flex-col"
    >
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <h2 className="text-lg font-semibold text-white">Card Settings</h2>
        <button
          onClick={onClose}
          className="p-2 text-white/60 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex border-b border-white/10">
        <button
          onClick={() => setActiveTab('layout')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'layout'
              ? 'text-indigo-400 border-b-2 border-indigo-400'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <Layout className="w-4 h-4 mx-auto mb-1" />
          Layout
        </button>
        <button
          onClick={() => setActiveTab('background')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'background'
              ? 'text-indigo-400 border-b-2 border-indigo-400'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <Palette className="w-4 h-4 mx-auto mb-1" />
          Background
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'layout' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-white/80 mb-3">Choose Layout</h3>
              <div className="grid grid-cols-2 gap-2">
                {LAYOUTS.map((layout) => (
                  <button
                    key={layout.id}
                    onClick={() => handleLayoutChange(layout.id)}
                    className={`p-3 rounded-lg border-2 transition-all text-left ${
                      card.layout === layout.id
                        ? 'border-indigo-500 bg-indigo-500/10'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <layout.icon className="w-5 h-5 text-white/60 mb-2" />
                    <p className="text-xs font-medium text-white">{layout.name}</p>
                    <p className="text-xs text-white/40 mt-1">{layout.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'background' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-white/80 mb-3">Background Type</h3>
              <div className="flex gap-2">
                {BACKGROUND_TYPES.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setBgType(type.id)}
                    className={`flex-1 p-3 rounded-lg border-2 transition-all ${
                      bgType === type.id
                        ? 'border-indigo-500 bg-indigo-500/10'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <type.icon className="w-5 h-5 text-white/60 mx-auto mb-2" />
                    <p className="text-xs font-medium text-white">{type.name}</p>
                  </button>
                ))}
              </div>
            </div>

            {bgType === 'solid' && (
              <div>
                <h3 className="text-sm font-medium text-white/80 mb-3">Choose Color</h3>
                <div className="grid grid-cols-8 gap-2">
                  {SOLID_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => {
                        setBgColor(color);
                        setBgType('solid');
                      }}
                      className={`w-8 h-8 rounded-lg border-2 transition-all ${
                        bgColor === color && bgType === 'solid'
                          ? 'border-white scale-110'
                          : 'border-transparent hover:border-white/30'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => {
                    setBgColor(e.target.value);
                    setBgType('solid');
                  }}
                  className="w-full mt-3 h-10 rounded cursor-pointer"
                />
              </div>
            )}

            {bgType === 'gradient' && (
              <div>
                <h3 className="text-sm font-medium text-white/80 mb-3">Choose Gradient</h3>
                <div className="grid grid-cols-4 gap-2">
                  {GRADIENT_PRESETS.map((g, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setGradient(g);
                        setBgType('gradient');
                      }}
                      className={`w-full h-12 rounded-lg border-2 transition-all ${
                        gradient === g && bgType === 'gradient'
                          ? 'border-white scale-105'
                          : 'border-transparent hover:border-white/30'
                      }`}
                      style={{ background: g }}
                    />
                  ))}
                </div>
              </div>
            )}

            {bgType === 'image' && (
              <div>
                <h3 className="text-sm font-medium text-white/80 mb-3">Image URL</h3>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setBgType('image');
                  }}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {imageUrl && (
                  <div className="mt-3 rounded-lg overflow-hidden">
                    <img
                      src={imageUrl}
                      alt="Background preview"
                      className="w-full h-32 object-cover"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x200?text=Invalid+URL';
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleBackgroundChange}
          className="w-full py-2 bg-indigo-500 text-white rounded-lg font-medium hover:bg-indigo-600 transition-colors"
        >
          Apply Changes
        </button>
      </div>
    </motion.div>
  );
}
