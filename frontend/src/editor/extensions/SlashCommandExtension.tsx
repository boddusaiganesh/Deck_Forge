// frontend/src/editor/extensions/SlashCommandExtension.tsx
import { Extension } from '@tiptap/core';
import { ReactRenderer, NodeViewWrapper } from '@tiptap/react';
import Suggestion from '@tiptap/suggestion';
import { forwardRef, useState, useEffect, useImperativeHandle } from 'react';
import tippy from 'tippy.js';
import {
  Type, Heading1, Heading2, Heading3, List, ListOrdered,
  Quote, Minus, Image, Video, Globe, BarChart3, Table,
  TrendingUp, Clock, Columns, Grid3X3, AlertCircle, Code,
  Calculator, MousePointerClick, Sparkles, X, ArrowUp
} from 'lucide-react';

const COMMAND_ITEMS = [
  { category: 'Basic', items: [
    { title: 'Text', icon: Type, description: 'Plain text block', command: 'text' },
    { title: 'Heading 1', icon: Heading1, description: 'Large heading', command: 'heading-1' },
    { title: 'Heading 2', icon: Heading2, description: 'Medium heading', command: 'heading-2' },
    { title: 'Heading 3', icon: Heading3, description: 'Small heading', command: 'heading-3' },
    { title: 'Bullet List', icon: List, description: 'Unordered list', command: 'bullet-list' },
    { title: 'Numbered List', icon: ListOrdered, description: 'Ordered list', command: 'numbered-list' },
    { title: 'Quote', icon: Quote, description: 'Block quote', command: 'quote' },
    { title: 'Divider', icon: Minus, description: 'Horizontal divider', command: 'divider' },
  ]},
  { category: 'Media', items: [
    { title: 'Image', icon: Image, description: 'Upload or find an image', command: 'image' },
    { title: 'AI Image', icon: Sparkles, description: 'Generate image with AI', command: 'ai-image' },
    { title: 'Video', icon: Video, description: 'Embed YouTube, Vimeo', command: 'video' },
    { title: 'Embed', icon: Globe, description: 'Embed any URL', command: 'embed' },
  ]},
  { category: 'Data', items: [
    { title: 'Chart', icon: BarChart3, description: 'Bar, line, pie chart', command: 'chart' },
    { title: 'Table', icon: Table, description: 'Data table', command: 'table' },
    { title: 'Stats', icon: TrendingUp, description: 'Statistics cards', command: 'stat' },
    { title: 'Timeline', icon: Clock, description: 'Timeline/roadmap', command: 'timeline' },
    { title: 'Comparison', icon: Columns, description: 'Side-by-side comparison', command: 'comparison' },
  ]},
  { category: 'Layout', items: [
    { title: 'Columns', icon: Columns, description: 'Multi-column layout', command: 'columns' },
    { title: 'Icon Grid', icon: Grid3X3, description: 'Grid of icons with labels', command: 'icon-grid' },
    { title: 'Spacer', icon: ArrowUp, description: 'Add vertical spacing', command: 'spacer' },
  ]},
  { category: 'Callouts', items: [
    { title: 'Callout', icon: AlertCircle, description: 'Highlighted callout box', command: 'callout' },
  ]},
  { category: 'Advanced', items: [
    { title: 'Code Block', icon: Code, description: 'Syntax-highlighted code', command: 'code-block' },
    { title: 'Equation', icon: Calculator, description: 'LaTeX math equation', command: 'equation' },
    { title: 'Button', icon: MousePointerClick, description: 'Call-to-action button', command: 'button' },
  ]},
  { category: 'AI', items: [
    { title: 'AI Write', icon: Sparkles, description: 'Let AI write content', command: 'ai-write' },
  ]},
];

export const SlashCommandExtension = Extension.create({
  name: 'slashCommand',
  
  addOptions() {
    return {
      suggestion: {
        char: '/',
        command: ({ editor, range, props }: any) => {
          props.command({ editor, range });
        },
      },
    };
  },
  
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        char: this.options.suggestion.char,
        command: this.options.suggestion.command,
        items: ({ query }: { query: string }) => {
          if (!query) return COMMAND_ITEMS.flatMap(cat => cat.items);
          const lower = query.toLowerCase();
          return COMMAND_ITEMS.flatMap(cat => cat.items).filter(
            item => item.title.toLowerCase().includes(lower) ||
                    item.description.toLowerCase().includes(lower) ||
                    item.category.toLowerCase().includes(lower)
          );
        },
        render: () => {
          let component: any;
          let popup: any;
          
          return {
            onStart: (props) => {
              component = new ReactRenderer(SlashCommandList, {
                props,
                editor: props.editor,
              });
              
              popup = tippy('body', {
                getReferenceClientRect: props.clientRect,
                appendTo: () => document.body,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: 'manual',
                placement: 'bottom-start',
              });
            },
            onUpdate(props) {
              component.updateProps(props);
              popup[0].setProps({
                getReferenceClientRect: props.clientRect,
              });
            },
            onKeyDown(props) {
              if (props.event.key === 'Escape') {
                popup[0].hide();
                return true;
              }
              return component.ref?.onKeyDown(props);
            },
            onExit() {
              popup[0].destroy();
              component.destroy();
            },
          };
        },
      }),
    ];
  },
});

interface SlashCommandListProps {
  items: any[];
  command: (item: any) => void;
  editor: any;
}

export const SlashCommandList = forwardRef<{ onKeyDown: (props: any) => boolean }, SlashCommandListProps>(
  ({ items, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);
    
    useEffect(() => setSelectedIndex(0), [items]);
    
    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }: { event: KeyboardEvent }) => {
        if (event.key === 'ArrowUp') {
          setSelectedIndex((selectedIndex + items.length - 1) % items.length);
          return true;
        }
        if (event.key === 'ArrowDown') {
          setSelectedIndex((selectedIndex + 1) % items.length);
          return true;
        }
        if (event.key === 'Enter') {
          const item = items[selectedIndex];
          if (item) {
            command(item);
            return true;
          }
        }
        return false;
      },
    }));
    
    const groupedItems = items.reduce((acc: any[], item) => {
      const category = COMMAND_ITEMS.find(cat => 
        cat.items.some((i: any) => i.command === item.command)
      )?.category || 'Other';
      const existing = acc.find(g => g.category === category);
      if (existing) {
        existing.items.push(item);
      } else {
        acc.push({ category, items: [item] });
      }
      return acc;
    }, []);
    
    return (
      <div className="bg-[#1a1a2e] border border-white/10 rounded-xl shadow-2xl overflow-hidden min-w-[280px] max-h-[400px] overflow-auto">
        {groupedItems.map((group, groupIdx) => (
          <div key={group.category}>
            {groupIdx > 0 && <div className="border-t border-white/10" />}
            <div className="px-3 py-1.5 text-xs text-white/40 font-medium uppercase tracking-wider">
              {group.category}
            </div>
            {group.items.map((item: any, idx: number) => {
              const globalIdx = items.indexOf(item);
              const Icon = item.icon;
              return (
                <button
                  key={item.command}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-left transition-colors ${
                    selectedIndex === globalIdx
                      ? 'bg-indigo-600 text-white'
                      : 'text-white/70 hover:bg-white/5'
                  }`}
                  onClick={() => command(item)}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    selectedIndex === globalIdx ? 'bg-white/20' : 'bg-white/5'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">{item.title}</div>
                    <div className="text-xs text-white/50">{item.description}</div>
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    );
  }
);

SlashCommandList.displayName = 'SlashCommandList';