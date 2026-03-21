import React, { useState, useEffect, useRef } from 'react';
import {
  Palette,
  Type,
  Image,
  Layout,
  Sparkles,
  ChevronDown,
  Check,
  Sliders,
} from 'lucide-react';
import type { CardBackground, CardLayout } from '../../types';
import { cn } from '../../utils';

interface PropertyPanelProps {
  card: {
    background?: CardBackground;
    layout?: CardLayout;
  } | null;
  onUpdateBackground?: (background: CardBackground) => void;
  onUpdateLayout?: (layout: CardLayout) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const LAYOUT_OPTIONS: { id: CardLayout; label: string; icon: React.ReactNode }[] = [
  { id: 'full', label: 'Full Width', icon: <Layout size={16} /> },
  { id: 'two-column', label: 'Two Column', icon: <Layout size={16} /> },
  { id: 'two-column-wide-left', label: 'Wide Left', icon: <Layout size={16} /> },
  { id: 'two-column-wide-right', label: 'Wide Right', icon: <Layout size={16} /> },
  { id: 'three-column', label: 'Three Column', icon: <Layout size={16} /> },
  { id: 'hero-image-left', label: 'Hero Left', icon: <Image size={16} /> },
  { id: 'hero-image-right', label: 'Hero Right', icon: <Image size={16} /> },
  { id: 'hero-image-top', label: 'Hero Top', icon: <Image size={16} /> },
  { id: 'hero-image-bottom', label: 'Hero Bottom', icon: <Image size={16} /> },
];

const BACKGROUND_COLORS = [
  { id: 'solid-dark', value: '#0a0a0f', label: 'Dark' },
  { id: 'solid-blue', value: '#1e3a8a', label: 'Blue' },
  { id: 'solid-purple', value: '#581c87', label: 'Purple' },
  { id: 'solid-emerald', value: '#064e3b', label: 'Emerald' },
  { id: 'solid-rose', value: '#881337', label: 'Rose' },
  { id: 'solid-amber', value: '#78350f', label: 'Amber' },
  { id: 'solid-slate', value: '#1e293b', label: 'Slate' },
  { id: 'solid-white', value: '#ffffff', label: 'White' },
];

const GRADIENT_PRESETS = [
  { id: 'midnight', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', label: 'Midnight' },
  { id: 'sunset', value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', label: 'Sunset' },
  { id: 'ocean', value: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', label: 'Ocean' },
  { id: 'forest', value: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', label: 'Forest' },
  { id: 'fire', value: 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)', label: 'Fire' },
  { id: 'aurora', value: 'linear-gradient(135deg, #00c6fb 0%, #005bea 100%)', label: 'Aurora' },
  { id: 'candy', value: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)', label: 'Candy' },
  { id: 'dusk', value: 'linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)', label: 'Dusk' },
];

export const PropertyPanel: React.FC<PropertyPanelProps> = ({
  card,
  onUpdateBackground,
  onUpdateLayout,
  isOpen = true,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'background' | 'layout' | 'style'>('background');
  const [bgType, setBgType] = useState<'solid' | 'gradient' | 'image'>('solid');
  const [customColor, setCustomColor] = useState('');
  const [customGradient, setCustomGradient] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    if (card?.background) {
      setBgType(card.background.type as 'solid' | 'gradient' | 'image');
    }
  }, [card?.background]);

  const handleBgTypeChange = (type: 'solid' | 'gradient' | 'image') => {
    setBgType(type);
    if (type === 'solid') {
      onUpdateBackground?.({ type: 'solid', value: '#0a0a0f' });
    } else if (type === 'gradient') {
      onUpdateBackground?.({ type: 'gradient', value: GRADIENT_PRESETS[0].value });
    } else {
      onUpdateBackground?.({ type: 'image', value: '' });
    }
  };

  const handleSolidColor = (color: string) => {
    onUpdateBackground?.({ type: 'solid', value: color });
  };

  const handleGradientSelect = (gradient: string) => {
    onUpdateBackground?.({ type: 'gradient', value: gradient });
  };

  const handleImageUrl = (url: string) => {
    onUpdateBackground?.({ type: 'image', value: url });
  };

  const handleCustomColor = () => {
    if (customColor) {
      onUpdateBackground?.({ type: 'solid', value: customColor });
    }
  };

  const handleCustomGradient = () => {
    if (customGradient) {
      onUpdateBackground?.({ type: 'gradient', value: customGradient });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="property-panel">
      <div className="property-panel-header">
        <h3>Properties</h3>
        <button onClick={onClose} className="close-btn" type="button">&times;</button>
      </div>

      <div className="property-panel-tabs">
        <button
          className={cn('tab', activeTab === 'background' && 'active')}
          onClick={() => setActiveTab('background')}
          type="button"
        >
          <Palette size={16} />
          Background
        </button>
        <button
          className={cn('tab', activeTab === 'layout' && 'active')}
          onClick={() => setActiveTab('layout')}
          type="button"
        >
          <Layout size={16} />
          Layout
        </button>
        <button
          className={cn('tab', activeTab === 'style' && 'active')}
          onClick={() => setActiveTab('style')}
          type="button"
        >
          <Sliders size={16} />
          Style
        </button>
      </div>

      <div className="property-panel-content">
        {activeTab === 'background' && (
          <div className="property-section">
            <div className="bg-type-selector">
              <button
                className={cn('bg-type-btn', bgType === 'solid' && 'active')}
                onClick={() => handleBgTypeChange('solid')}
                type="button"
              >
                Solid
              </button>
              <button
                className={cn('bg-type-btn', bgType === 'gradient' && 'active')}
                onClick={() => handleBgTypeChange('gradient')}
                type="button"
              >
                Gradient
              </button>
              <button
                className={cn('bg-type-btn', bgType === 'image' && 'active')}
                onClick={() => handleBgTypeChange('image')}
                type="button"
              >
                Image
              </button>
            </div>

            {bgType === 'solid' && (
              <>
                <div className="color-grid">
                  {BACKGROUND_COLORS.map((color) => (
                    <button
                      key={color.id}
                      className={cn(
                        'color-swatch',
                        card?.background?.value === color.value && 'selected'
                      )}
                      style={{ backgroundColor: color.value }}
                      onClick={() => handleSolidColor(color.value)}
                      title={color.label}
                      type="button"
                    >
                      {card?.background?.value === color.value && <Check size={12} />}
                    </button>
                  ))}
                </div>
                <div className="custom-input-group">
                  <input
                    type="color"
                    value={customColor || card?.background?.value || '#0a0a0f'}
                    onChange={(e) => setCustomColor(e.target.value)}
                    className="color-picker"
                  />
                  <input
                    type="text"
                    value={customColor}
                    onChange={(e) => setCustomColor(e.target.value)}
                    placeholder="Custom hex..."
                    className="text-input"
                  />
                  <button onClick={handleCustomColor} type="button">Apply</button>
                </div>
              </>
            )}

            {bgType === 'gradient' && (
              <>
                <div className="gradient-grid">
                  {GRADIENT_PRESETS.map((gradient) => (
                    <button
                      key={gradient.id}
                      className={cn(
                        'gradient-swatch',
                        card?.background?.value === gradient.value && 'selected'
                      )}
                      style={{ background: gradient.value }}
                      onClick={() => handleGradientSelect(gradient.value)}
                      title={gradient.label}
                      type="button"
                    >
                      {card?.background?.value === gradient.value && <Check size={12} />}
                    </button>
                  ))}
                </div>
                <div className="custom-input-group">
                  <input
                    type="text"
                    value={customGradient}
                    onChange={(e) => setCustomGradient(e.target.value)}
                    placeholder="Custom gradient CSS..."
                    className="text-input full"
                  />
                  <button onClick={handleCustomGradient} type="button">Apply</button>
                </div>
              </>
            )}

            {bgType === 'image' && (
              <div className="image-input-group">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Enter image URL..."
                  className="text-input full"
                />
                <button
                  onClick={() => handleImageUrl(imageUrl)}
                  type="button"
                  disabled={!imageUrl}
                >
                  Apply Image
                </button>
                <div className="image-search-hint">
                  <Sparkles size={14} />
                  <span>Tip: Use AI to generate images for your slides</span>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'layout' && (
          <div className="property-section">
            <h4>Card Layout</h4>
            <div className="layout-grid">
              {LAYOUT_OPTIONS.map((layout) => (
                <button
                  key={layout.id}
                  className={cn(
                    'layout-option',
                    card?.layout === layout.id && 'selected'
                  )}
                  onClick={() => onUpdateLayout?.(layout.id)}
                  type="button"
                >
                  {layout.icon}
                  <span>{layout.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'style' && (
          <div className="property-section">
            <h4>Card Style</h4>
            <p className="section-description">
              Customize fonts, spacing, and advanced styling options.
            </p>
            <div className="style-options">
              <div className="style-option">
                <label>Padding</label>
                <input type="range" min="0" max="100" defaultValue="40" />
              </div>
              <div className="style-option">
                <label>Border Radius</label>
                <input type="range" min="0" max="32" defaultValue="16" />
              </div>
              <div className="style-option">
                <label>Shadow</label>
                <select>
                  <option value="none">None</option>
                  <option value="sm">Small</option>
                  <option value="md">Medium</option>
                  <option value="lg">Large</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyPanel;
