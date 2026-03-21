import React, { useState } from 'react';
import {
  Palette,
  Check,
  Sun,
  Moon,
  Contrast,
  Grid3X3,
  Sparkles,
} from 'lucide-react';
import { cn } from '../../utils';
import type { ThemeConfig } from '../../types';

interface ThemePickerProps {
  themes: ThemeConfig[];
  currentTheme: ThemeConfig;
  onSelect: (theme: ThemeConfig) => void;
}

const ThemeCard: React.FC<{
  theme: ThemeConfig;
  isSelected: boolean;
  onClick: () => void;
}> = ({ theme, isSelected, onClick }) => {
  const isDark = theme.mode === 'dark';

  return (
    <button
      className={cn('theme-card', isSelected && 'selected')}
      onClick={onClick}
      type="button"
    >
      <div
        className="theme-preview"
        style={{
          background: theme.mode === 'dark'
            ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
            : 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
        }}
      >
        <div className="preview-header" style={{ backgroundColor: theme.colors.primary }} />
        <div className="preview-content">
          <div className="preview-line" style={{ backgroundColor: theme.colors.text_primary }} />
          <div className="preview-line short" style={{ backgroundColor: theme.colors.text_secondary }} />
        </div>
        <div
          className="preview-accent"
          style={{ backgroundColor: theme.colors.accent }}
        />
      </div>
      <div className="theme-info">
        <span className="theme-name">{theme.name}</span>
        <span className="theme-mode">
          {theme.mode === 'dark' ? <Moon size={12} /> : <Sun size={12} />}
        </span>
      </div>
      {isSelected && <Check size={16} className="selected-check" />}
    </button>
  );
};

export const ThemePicker: React.FC<ThemePickerProps> = ({
  themes,
  currentTheme,
  onSelect,
}) => {
  const [filter, setFilter] = useState<'all' | 'dark' | 'light'>('all');

  const filteredThemes = themes.filter(theme => {
    if (filter === 'all') return true;
    return theme.mode === filter;
  });

  return (
    <div className="theme-picker">
      <div className="theme-picker-header">
        <h3>
          <Palette size={18} />
          Themes
        </h3>
        <div className="theme-filters">
          <button
            className={cn('filter-btn', filter === 'all' && 'active')}
            onClick={() => setFilter('all')}
            type="button"
          >
            All
          </button>
          <button
            className={cn('filter-btn', filter === 'dark' && 'active')}
            onClick={() => setFilter('dark')}
            type="button"
          >
            <Moon size={14} />
            Dark
          </button>
          <button
            className={cn('filter-btn', filter === 'light' && 'active')}
            onClick={() => setFilter('light')}
            type="button"
          >
            <Sun size={14} />
            Light
          </button>
        </div>
      </div>

      <div className="theme-grid">
        {filteredThemes.map(theme => (
          <ThemeCard
            key={theme.id}
            theme={theme}
            isSelected={theme.id === currentTheme.id}
            onClick={() => onSelect(theme)}
          />
        ))}
      </div>

      <div className="theme-picker-footer">
        <button className="create-theme-btn" type="button">
          <Sparkles size={16} />
          Create Custom Theme
        </button>
      </div>
    </div>
  );
};

export default ThemePicker;
