// frontend/src/constants/themes.ts
/**
 * Comprehensive Theme System
 * 10+ professionally designed themes
 */

import type { ThemeConfig, ThemeColors, ThemeFonts } from '../types';

// ─── COLOR PALETTES ────────────────────────────────────────────────────────────

const colors = {
  midnight: {
    background: '#0a0a0f',
    surface: '#111118',
    primary: '#6366f1',
    secondary: '#8b5cf6',
    accent: '#06b6d4',
    text_primary: '#ffffff',
    text_secondary: '#94a3b8',
    text_muted: '#64748b',
    border: '#1e293b',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
  },
  obsidian: {
    background: '#0c0c0c',
    surface: '#161616',
    primary: '#f43f5e',
    secondary: '#fb7185',
    accent: '#f97316',
    text_primary: '#fafafa',
    text_secondary: '#a1a1aa',
    text_muted: '#71717a',
    border: '#27272a',
    success: '#22c55e',
    warning: '#eab308',
    error: '#dc2626',
  },
  ocean: {
    background: '#0c1929',
    surface: '#132337',
    primary: '#0ea5e9',
    secondary: '#38bdf8',
    accent: '#22d3ee',
    text_primary: '#f0f9ff',
    text_secondary: '#bae6fd',
    text_muted: '#7dd3fc',
    border: '#1e3a5f',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
  },
  forest: {
    background: '#052e16',
    surface: '#0a3622',
    primary: '#22c55e',
    secondary: '#4ade80',
    accent: '#a3e635',
    text_primary: '#f0fdf4',
    text_secondary: '#bbf7d0',
    text_muted: '#86efac',
    border: '#14532d',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
  },
  sunset: {
    background: '#1c0a1a',
    surface: '#2d1425',
    primary: '#ec4899',
    secondary: '#f472b6',
    accent: '#fb923c',
    text_primary: '#fff1f2',
    text_secondary: '#fce7f3',
    text_muted: '#fbcfe8',
    border: '#831843',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
  },
  aurora: {
    background: '#0f0a1a',
    surface: '#1a1225',
    primary: '#8b5cf6',
    secondary: '#a78bfa',
    accent: '#f472b6',
    text_primary: '#faf5ff',
    text_secondary: '#e9d5ff',
    text_muted: '#c4b5fd',
    border: '#3b0764',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
  },
  corporate: {
    background: '#ffffff',
    surface: '#f8fafc',
    primary: '#2563eb',
    secondary: '#3b82f6',
    accent: '#0ea5e9',
    text_primary: '#0f172a',
    text_secondary: '#475569',
    text_muted: '#94a3b8',
    border: '#e2e8f0',
    success: '#16a34a',
    warning: '#ca8a04',
    error: '#dc2626',
  },
  minimalist: {
    background: '#fafafa',
    surface: '#ffffff',
    primary: '#18181b',
    secondary: '#3f3f46',
    accent: '#71717a',
    text_primary: '#09090b',
    text_secondary: '#3f3f46',
    text_muted: '#71717a',
    border: '#e4e4e7',
    success: '#16a34a',
    warning: '#ca8a04',
    error: '#dc2626',
  },
  gradient: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    surface: 'rgba(255, 255, 255, 0.1)',
    primary: '#ffffff',
    secondary: 'rgba(255, 255, 255, 0.8)',
    accent: '#facc15',
    text_primary: '#ffffff',
    text_secondary: 'rgba(255, 255, 255, 0.8)',
    text_muted: 'rgba(255, 255, 255, 0.6)',
    border: 'rgba(255, 255, 255, 0.2)',
    success: '#4ade80',
    warning: '#facc15',
    error: '#f87171',
  },
  brutalist: {
    background: '#ffff00',
    surface: '#ffffff',
    primary: '#000000',
    secondary: '#333333',
    accent: '#ff0000',
    text_primary: '#000000',
    text_secondary: '#1a1a1a',
    text_muted: '#4a4a4a',
    border: '#000000',
    success: '#008000',
    warning: '#ff8000',
    error: '#ff0000',
  },
  pastel: {
    background: '#fef3f2',
    surface: '#fff7ed',
    primary: '#fb7185',
    secondary: '#fda4af',
    accent: '#fbbf24',
    text_primary: '#881337',
    text_secondary: '#be123c',
    text_muted: '#e11d48',
    border: '#fecdd3',
    success: '#16a34a',
    warning: '#ca8a04',
    error: '#dc2626',
  },
  monokai: {
    background: '#272822',
    surface: '#1e1f1c',
    primary: '#f92672',
    secondary: '#fd971f',
    accent: '#a6e22e',
    text_primary: '#f8f8f2',
    text_secondary: '#cfcfc2',
    text_muted: '#75715e',
    border: '#3e3d32',
    success: '#a6e22e',
    warning: '#e6db74',
    error: '#f92672',
  },
};

// ─── FONT STACKS ───────────────────────────────────────────────────────────────

const fonts = {
  inter: {
    heading: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', monospace",
  },
  playfair: {
    heading: "'Playfair Display', Georgia, serif",
    body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', monospace",
  },
  roboto: {
    heading: "'Roboto Slab', Georgia, serif",
    body: "'Roboto', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'Roboto Mono', monospace",
  },
  bebas: {
    heading: "'Bebas Neue', Impact, sans-serif",
    body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  lora: {
    heading: "'Lora', Georgia, serif",
    body: "'Source Sans Pro', -apple-system, sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  poppins: {
    heading: "'Poppins', -apple-system, sans-serif",
    body: "'Poppins', -apple-system, sans-serif",
    mono: "'Fira Code', monospace",
  },
};

// ─── THEME DEFINITIONS ────────────────────────────────────────────────────────

export const themes: Record<string, ThemeConfig> = {
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    colors: colors.midnight,
    fonts: fonts.inter,
    mode: 'dark',
    gradients: ['linear-gradient(135deg, #0a0a0f 0%, #1a1a3e 100%)'],
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian',
    colors: colors.obsidian,
    fonts: fonts.inter,
    mode: 'dark',
    gradients: ['linear-gradient(135deg, #0c0c0c 0%, #1f1f1f 100%)'],
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean',
    colors: colors.ocean,
    fonts: fonts.inter,
    mode: 'dark',
    gradients: ['linear-gradient(135deg, #0c1929 0%, #1e3a5f 100%)'],
  },
  forest: {
    id: 'forest',
    name: 'Forest',
    colors: colors.forest,
    fonts: fonts.lora,
    mode: 'dark',
    gradients: ['linear-gradient(135deg, #052e16 0%, #14532d 100%)'],
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset',
    colors: colors.sunset,
    fonts: fonts.playfair,
    mode: 'dark',
    gradients: ['linear-gradient(135deg, #1c0a1a 0%, #831843 100%)'],
  },
  aurora: {
    id: 'aurora',
    name: 'Aurora',
    colors: colors.aurora,
    fonts: fonts.poppins,
    mode: 'dark',
    gradients: ['linear-gradient(135deg, #0f0a1a 0%, #3b0764 100%)'],
  },
  corporate: {
    id: 'corporate',
    name: 'Corporate',
    colors: colors.corporate,
    fonts: fonts.roboto,
    mode: 'light',
    gradients: ['linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)'],
  },
  minimalist: {
    id: 'minimalist',
    name: 'Minimalist',
    colors: colors.minimalist,
    fonts: fonts.inter,
    mode: 'light',
    gradients: ['linear-gradient(135deg, #fafafa 0%, #ffffff 100%)'],
  },
  gradient: {
    id: 'gradient',
    name: 'Gradient',
    colors: colors.gradient,
    fonts: fonts.inter,
    mode: 'dark',
    gradients: ['linear-gradient(135deg, #667eea 0%, #764ba2 100%)'],
    card: {
      background: 'rgba(255, 255, 255, 0.1)',
      border_radius: '16px',
      shadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
      padding: '32px',
    },
  },
  brutalist: {
    id: 'brutalist',
    name: 'Brutalist',
    colors: colors.brutalist,
    fonts: fonts.bebas,
    mode: 'light',
    gradients: [],
    card: {
      background: '#ffffff',
      border_radius: '0',
      shadow: '4px 4px 0 #000000',
      padding: '24px',
    },
  },
  pastel: {
    id: 'pastel',
    name: 'Pastel',
    colors: colors.pastel,
    fonts: fonts.poppins,
    mode: 'light',
    gradients: ['linear-gradient(135deg, #fef3f2 0%, #fff7ed 100%)'],
  },
  monokai: {
    id: 'monokai',
    name: 'Monokai',
    colors: colors.monokai,
    fonts: fonts.inter,
    mode: 'dark',
    gradients: ['linear-gradient(135deg, #272822 0%, #3e3d32 100%)'],
  },
};

// ─── THEME CATEGORIES ────────────────────────────────────────────────────────

export const themeCategories = {
  dark: ['midnight', 'obsidian', 'ocean', 'forest', 'sunset', 'aurora', 'monokai'],
  light: ['corporate', 'minimalist', 'pastel', 'brutalist'],
  special: ['gradient'],
};

// ─── HELPER FUNCTIONS ─────────────────────────────────────────────────────────

export function getTheme(themeId: string): ThemeConfig {
  return themes[themeId] || themes.midnight;
}

export function getThemeColors(themeId: string): ThemeColors {
  return themes[themeId]?.colors || themes.midnight.colors;
}

export function getContrastColor(hexColor: string): string {
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#000000' : '#ffffff';
}

export function hexToRgba(hex: string, alpha: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return `rgba(0, 0, 0, ${alpha})`;
  return `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})`;
}

export function adjustBrightness(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, Math.max(0, (num >> 16) + amt));
  const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
}

// ─── THEME CSS VARIABLE INJECTOR ─────────────────────────────────────────────

export function injectThemeCSS(theme: ThemeConfig): string {
  const { colors, fonts, mode } = theme;
  
  return `
    :root[data-theme="${theme.id}"] {
      --color-background: ${typeof colors.background === 'string' && colors.background.startsWith('linear') ? '#000' : colors.background};
      --color-surface: ${typeof colors.surface === 'string' && colors.surface.startsWith('linear') ? '#111' : colors.surface};
      --color-primary: ${colors.primary};
      --color-secondary: ${colors.secondary};
      --color-accent: ${colors.accent};
      --color-text-primary: ${colors.text_primary};
      --color-text-secondary: ${colors.text_secondary};
      --color-text-muted: ${colors.text_muted};
      --color-border: ${colors.border};
      --color-success: ${colors.success};
      --color-warning: ${colors.warning};
      --color-error: ${colors.error};
      --font-heading: ${fonts.heading};
      --font-body: ${fonts.body};
      --font-mono: ${fonts.mono};
      --mode: ${mode};
    }
  `;
}

// ─── DEFAULT THEME ───────────────────────────────────────────────────────────

export const DEFAULT_THEME = themes.midnight;

// ─── GRADIENT PRESETS ────────────────────────────────────────────────────────

export const gradientPresets = [
  { name: 'Midnight Purple', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { name: 'Ocean Blue', value: 'linear-gradient(135deg, #0c1929 0%, #1e3a5f 100%)' },
  { name: 'Sunset Orange', value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { name: 'Forest Green', value: 'linear-gradient(135deg, #052e16 0%, #14532d 100%)' },
  { name: 'Cool Gray', value: 'linear-gradient(135deg, #3f3f46 0%, #18181b 100%)' },
  { name: 'Warm Sand', value: 'linear-gradient(135deg, #d4a574 0%, #8b6914 100%)' },
  { name: 'Teal Dream', value: 'linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)' },
  { name: 'Rose Gold', value: 'linear-gradient(135deg, #f43f5e 0%, #fb923c 100%)' },
  { name: 'Deep Space', value: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a3e 100%)' },
  { name: 'Aurora', value: 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)' },
];

// ─── BRAND COLOR PRESETS ─────────────────────────────────────────────────────

export const brandColorPresets = [
  { name: 'DeckForge', colors: ['#6366f1', '#8b5cf6', '#06b6d4'] },
  { name: 'Vibrant', colors: ['#f43f5e', '#fb923c', '#facc15'] },
  { name: 'Professional', colors: ['#2563eb', '#0ea5e9', '#14b8a6'] },
  { name: 'Nature', colors: ['#16a34a', '#22c55e', '#a3e635'] },
  { name: 'Elegant', colors: ['#18181b', '#3f3f46', '#71717a'] },
  { name: 'Creative', colors: ['#ec4899', '#8b5cf6', '#06b6d4'] },
];
