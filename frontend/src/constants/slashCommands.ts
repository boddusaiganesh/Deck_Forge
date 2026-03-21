// frontend/src/constants/slashCommands.ts
/**
 * Slash Command definitions for block insertion
 */

import type { SlashCommand, SlashCommandCategory, Block } from '../types';

export const slashCommands: SlashCommandCategory[] = [
  {
    category: 'Basic',
    items: [
      { id: 'text', title: 'Text', description: 'Plain text block', icon: 'Type', category: 'basic', command: 'text' },
      { id: 'heading-1', title: 'Heading 1', description: 'Large heading', icon: 'Heading1', category: 'basic', command: 'heading-1' },
      { id: 'heading-2', title: 'Heading 2', description: 'Medium heading', icon: 'Heading2', category: 'basic', command: 'heading-2' },
      { id: 'heading-3', title: 'Heading 3', description: 'Small heading', icon: 'Heading3', category: 'basic', command: 'heading-3' },
      { id: 'bulleted-list', title: 'Bullet List', description: 'Unordered list', icon: 'List', category: 'basic', command: 'bulleted-list' },
      { id: 'numbered-list', title: 'Numbered List', description: 'Ordered list', icon: 'ListOrdered', category: 'basic', command: 'numbered-list' },
      { id: 'quote', title: 'Quote', description: 'Block quote', icon: 'Quote', category: 'basic', command: 'quote' },
      { id: 'divider', title: 'Divider', description: 'Horizontal divider', icon: 'Minus', category: 'basic', command: 'divider' },
    ],
  },
  {
    category: 'Media',
    items: [
      { id: 'image', title: 'Image', description: 'Upload or find an image', icon: 'Image', category: 'media', command: 'image' },
      { id: 'ai-image', title: 'AI Image', description: 'Generate image with AI', icon: 'Sparkles', category: 'media', command: 'ai-image' },
      { id: 'video', title: 'Video', description: 'Embed YouTube, Vimeo', icon: 'Video', category: 'media', command: 'video' },
      { id: 'embed', title: 'Embed', description: 'Embed any URL', icon: 'Globe', category: 'media', command: 'embed' },
    ],
  },
  {
    category: 'Data',
    items: [
      { id: 'chart', title: 'Chart', description: 'Bar, line, pie chart', icon: 'BarChart3', category: 'data', command: 'chart' },
      { id: 'table', title: 'Table', description: 'Data table', icon: 'Table', category: 'data', command: 'table' },
      { id: 'stat', title: 'Stats', description: 'Statistics cards', icon: 'TrendingUp', category: 'data', command: 'stat' },
      { id: 'timeline', title: 'Timeline', description: 'Timeline/roadmap', icon: 'Clock', category: 'data', command: 'timeline' },
      { id: 'comparison', title: 'Comparison', description: 'Side-by-side comparison', icon: 'Columns', category: 'data', command: 'comparison' },
    ],
  },
  {
    category: 'Layout',
    items: [
      { id: 'columns', title: 'Columns', description: 'Multi-column layout', icon: 'Columns', category: 'layout', command: 'columns' },
      { id: 'icon-grid', title: 'Icon Grid', description: 'Grid of icons with labels', icon: 'Grid3x3', category: 'layout', command: 'icon-grid' },
    ],
  },
  {
    category: 'Callouts',
    items: [
      { id: 'callout', title: 'Callout', description: 'Highlighted callout box', icon: 'AlertCircle', category: 'callouts', command: 'callout' },
    ],
  },
  {
    category: 'Advanced',
    items: [
      { id: 'code', title: 'Code Block', description: 'Syntax-highlighted code', icon: 'Code', category: 'advanced', command: 'code' },
      { id: 'equation', title: 'Equation', description: 'LaTeX math equation', icon: 'Calculator', category: 'advanced', command: 'equation' },
      { id: 'button', title: 'Button', description: 'Call-to-action button', icon: 'MousePointerClick', category: 'advanced', command: 'button' },
    ],
  },
  {
    category: 'AI',
    items: [
      { id: 'ai', title: 'AI Block', description: 'AI generated content', icon: 'Sparkles', category: 'ai', command: 'ai' },
    ],
  },
];

export function getAllCommands(): SlashCommand[] {
  return slashCommands.flatMap(cat => cat.items);
}

export function getCommandById(id: string): SlashCommand | undefined {
  return getAllCommands().find(cmd => cmd.id === id);
}

export function searchCommands(query: string): SlashCommand[] {
  const lower = query.toLowerCase();
  return getAllCommands().filter(
    cmd =>
      cmd.title.toLowerCase().includes(lower) ||
      cmd.description.toLowerCase().includes(lower) ||
      cmd.category.toLowerCase().includes(lower)
  );
}

// ─── BLOCK CREATION ────────────────────────────────────────────────────────────

export function createBlockFromCommand(command: SlashCommand): Partial<Block> {
  switch (command.command) {
    case 'text':
      return { type: 'text', content: '', properties: {}, style: { alignment: 'left' } };
    case 'heading-1':
      return { type: 'heading', content: '', properties: { level: 1 }, style: {} };
    case 'heading-2':
      return { type: 'heading', content: '', properties: { level: 2 }, style: {} };
    case 'heading-3':
      return { type: 'heading', content: '', properties: { level: 3 }, style: {} };
    case 'bulleted-list':
      return { type: 'bulleted-list', content: '', properties: {}, style: {} };
    case 'numbered-list':
      return { type: 'numbered-list', content: '', properties: {}, style: {} };
    case 'quote':
      return { type: 'quote', content: '', properties: { attribution: '' }, style: {} };
    case 'divider':
      return { type: 'divider', content: '', properties: {}, style: {} };
    case 'image':
      return { type: 'image', content: '', properties: { url: '', alt: '' }, style: {} };
    case 'ai-image':
      return { type: 'ai-image', content: '', properties: { url: '', ai_prompt: '' }, style: {} };
    case 'video':
      return { type: 'video', content: '', properties: { video_url: '', video_provider: 'youtube' }, style: {} };
    case 'embed':
      return { type: 'embed', content: '', properties: { embed_url: '' }, style: {} };
    case 'chart':
      return { type: 'chart', content: '', properties: { chart_type: 'bar', data: null }, style: {} };
    case 'table':
      return { type: 'table', content: '', properties: { headers: [], rows: [] }, style: {} };
    case 'stat':
      return { type: 'stat', content: '', properties: { stats: [] }, style: {} };
    case 'timeline':
      return { type: 'timeline', content: '', properties: { timeline_items: [] }, style: {} };
    case 'comparison':
      return { type: 'comparison', content: '', properties: { comparison_columns: [] }, style: {} };
    case 'columns':
      return { type: 'columns', content: '', properties: { column_count: 2 }, style: {} };
    case 'icon-grid':
      return { type: 'icon-grid', content: '', properties: { icons: [] }, style: {} };
    case 'callout':
      return { type: 'callout', content: '', properties: { variant: 'info', icon: '💡' }, style: {} };
    case 'code':
      return { type: 'code', content: '', properties: { language: 'javascript' }, style: {} };
    case 'equation':
      return { type: 'equation', content: '', properties: {}, style: {} };
    case 'button':
      return { type: 'button', content: 'Click me', properties: { url: '' }, style: {} };
    case 'ai':
      return { type: 'ai', content: '', properties: {}, style: {} };
    default:
      return { type: 'text', content: '', properties: {}, style: {} };
  }
}
