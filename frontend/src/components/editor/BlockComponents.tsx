import React, { useState, forwardRef, useImperativeHandle } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  List, ListOrdered, AlignLeft, AlignCenter, AlignRight,
  Quote, Code, Heading1, Heading2, Heading3,
  Minus, Type, Image as ImageIcon, Link2, Table,
  BarChart, GitBranch, Calculator, Play, MousePointer,
  Trash2, Plus, X, Clock, GitCompare,
} from 'lucide-react';

interface RichTextBlockProps {
  content?: string;
  onChange?: (content: string) => void;
  placeholder?: string;
  alignment?: string;
}

export const RichTextBlock = forwardRef<{ getContent: () => string; setContent: (html: string) => void; focus: () => void }, RichTextBlockProps>(
  ({ content = '', onChange, placeholder = 'Start typing...', alignment = 'left' }, ref) => {
    const editor = useEditor({
      extensions: [
        StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
        Placeholder.configure({ placeholder }),
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        Underline,
      ],
      content: content || '',
      onUpdate: ({ editor: e }) => {
        onChange?.(e.getHTML());
      },
    });

    useImperativeHandle(ref, () => ({
      getContent: () => editor?.getHTML() || '',
      setContent: (html: string) => editor?.commands.setContent(html),
      focus: () => editor?.commands.focus(),
    }));

    const buttons = [
      { icon: Bold, action: () => editor?.chain().focus().toggleBold().run(), active: editor?.isActive('bold') },
      { icon: Italic, action: () => editor?.chain().focus().toggleItalic().run(), active: editor?.isActive('italic') },
      { icon: UnderlineIcon, action: () => editor?.chain().focus().toggleUnderline().run(), active: editor?.isActive('underline') },
      { icon: Strikethrough, action: () => editor?.chain().focus().toggleStrike().run(), active: editor?.isActive('strike') },
      { type: 'divider' },
      { icon: Heading1, action: () => editor?.chain().focus().toggleHeading({ level: 1 }).run(), active: editor?.isActive('heading', { level: 1 }) },
      { icon: Heading2, action: () => editor?.chain().focus().toggleHeading({ level: 2 }).run(), active: editor?.isActive('heading', { level: 2 }) },
      { icon: Heading3, action: () => editor?.chain().focus().toggleHeading({ level: 3 }).run(), active: editor?.isActive('heading', { level: 3 }) },
      { type: 'divider' },
      { icon: List, action: () => editor?.chain().focus().toggleBulletList().run(), active: editor?.isActive('bulletList') },
      { icon: ListOrdered, action: () => editor?.chain().focus().toggleOrderedList().run(), active: editor?.isActive('orderedList') },
      { icon: Quote, action: () => editor?.chain().focus().toggleBlockquote().run(), active: editor?.isActive('blockquote') },
      { type: 'divider' },
      { icon: AlignLeft, action: () => editor?.chain().focus().setTextAlign('left').run(), active: editor?.isActive({ textAlign: 'left' }) },
      { icon: AlignCenter, action: () => editor?.chain().focus().setTextAlign('center').run(), active: editor?.isActive({ textAlign: 'center' }) },
      { icon: AlignRight, action: () => editor?.chain().focus().setTextAlign('right').run(), active: editor?.isActive({ textAlign: 'right' }) },
    ];

    return (
      <div className="rich-text-block">
        <div className="flex items-center gap-1 p-2 border-b border-white/10 flex-wrap bg-white/5 rounded-t-lg">
          {buttons.map((btn, i) =>
            btn.type === 'divider' ? (
              <div key={i} className="w-px h-5 bg-white/10 mx-1" />
            ) : (
              <button key={i} type="button" onClick={btn.action}
                className={`p-1.5 rounded transition-colors ${btn.active ? 'bg-indigo-500/20 text-indigo-400' : 'text-white/60 hover:text-white hover:bg-white/10'}`}>
                <btn.icon className="w-4 h-4" />
              </button>
            )
          )}
        </div>
        <div className="prose prose-invert max-w-none p-4 min-h-[100px] focus:outline-none">
          <EditorContent editor={editor} />
        </div>
      </div>
    );
  }
);

interface HeadingBlockProps {
  level?: number;
  text?: string;
  onChange?: (data: { text: string; level: number }) => void;
}

export const HeadingBlock: React.FC<HeadingBlockProps> = ({ level = 1, text = '', onChange }) => {
  const sizes: Record<number, string> = { 1: 'text-4xl', 2: 'text-3xl', 3: 'text-2xl', 4: 'text-xl' };
  return (
    <input
      type="text"
      value={text || ''}
      onChange={(e) => onChange?.({ text: e.target.value, level })}
      className={`w-full bg-transparent font-bold text-white focus:outline-none ${sizes[level] || 'text-2xl'}`}
      placeholder={`Heading ${level}`}
    />
  );
};

interface ListItem {
  text: string;
}

interface BulletListBlockProps {
  items?: ListItem[];
  onChange?: (data: { items: ListItem[] }) => void;
}

export const BulletListBlock: React.FC<BulletListBlockProps> = ({ items = [], onChange }) => {
  const addItem = () => onChange?.({ items: [...items, { text: '' }] });
  const updateItem = (index: number, text: string) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], text };
    onChange?.({ items: newItems });
  };
  const removeItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onChange?.({ items: newItems });
  };

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="text-indigo-400">•</span>
          <input
            type="text"
            value={item.text}
            onChange={(e) => updateItem(i, e.target.value)}
            className="flex-1 bg-transparent text-white/80 focus:outline-none"
            placeholder="List item..."
          />
          <button onClick={() => removeItem(i)} className="text-white/30 hover:text-red-400">
            <X size={14} />
          </button>
        </div>
      ))}
      <button onClick={addItem} className="flex items-center gap-1 text-white/40 hover:text-white text-sm">
        <Plus size={14} /> Add item
      </button>
    </div>
  );
};

interface NumberedListBlockProps {
  items?: ListItem[];
  onChange?: (data: { items: ListItem[] }) => void;
}

export const NumberedListBlock: React.FC<NumberedListBlockProps> = ({ items = [], onChange }) => {
  const addItem = () => onChange?.({ items: [...items, { text: '' }] });
  const updateItem = (index: number, text: string) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], text };
    onChange?.({ items: newItems });
  };
  const removeItem = (index: number) => onChange?.({ items: items.filter((_, i) => i !== index) });

  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="text-indigo-400 w-6 text-right">{i + 1}.</span>
          <input
            type="text"
            value={item.text}
            onChange={(e) => updateItem(i, e.target.value)}
            className="flex-1 bg-transparent text-white/80 focus:outline-none"
            placeholder="List item..."
          />
          <button onClick={() => removeItem(i)} className="text-white/30 hover:text-red-400">
            <X size={14} />
          </button>
        </div>
      ))}
      <button onClick={addItem} className="flex items-center gap-1 text-white/40 hover:text-white text-sm">
        <Plus size={14} /> Add item
      </button>
    </div>
  );
};

interface ImageBlockProps {
  url?: string;
  alt?: string;
  searchQuery?: string;
  onChange?: (data: { url: string; alt: string }) => void;
  onSearch?: (query: string) => void;
}

export const ImageBlock: React.FC<ImageBlockProps> = ({ url = '', alt = '', searchQuery = '', onChange, onSearch }) => {
  const [query, setQuery] = useState(searchQuery);

  const handleSearch = () => {
    onSearch?.(query);
  };

  return (
    <div className="space-y-3">
      {url ? (
        <div className="relative group">
          <img src={url} alt={alt} className="w-full h-64 object-cover rounded-lg" />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button onClick={() => onChange?.({ url: '', alt })} className="p-2 bg-red-500 rounded-lg text-white">
              <Trash2 size={16} />
            </button>
          </div>
          <input
            type="text"
            value={alt}
            onChange={(e) => onChange?.({ url, alt: e.target.value })}
            className="mt-2 w-full bg-white/10 text-white/80 text-sm px-3 py-2 rounded"
            placeholder="Image caption..."
          />
        </div>
      ) : (
        <div className="border-2 border-dashed border-white/20 rounded-lg p-8 text-center">
          <ImageIcon className="w-12 h-12 mx-auto text-white/30 mb-3" />
          <div className="flex gap-2 max-w-md mx-auto">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for images..."
              className="flex-1 bg-white/10 text-white px-4 py-2 rounded-lg"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button onClick={handleSearch} className="bg-indigo-600 px-4 py-2 rounded-lg text-white">
              Search
            </button>
          </div>
          <p className="text-white/40 text-sm mt-2">or paste an image URL</p>
        </div>
      )}
    </div>
  );
};

interface ChartBlockProps {
  chartType?: string;
  data?: { labels: string[]; datasets: Array<{ label: string; values: number[] }> };
  onChange?: (data: Record<string, unknown>) => void;
}

export const ChartBlock: React.FC<ChartBlockProps> = ({ chartType = 'bar', data = { labels: [], datasets: [] }, onChange }) => {
  const [labels, setLabels] = useState(data.labels.join(', '));
  const [values, setValues] = useState(data.datasets[0]?.values.join(', ') || '');

  const updateData = () => {
    onChange?.({
      chart_type: chartType,
      chart_data: {
        labels: labels.split(',').map(l => l.trim()).filter(Boolean),
        datasets: [{
          label: 'Data',
          values: values.split(',').map(v => parseFloat(v.trim()) || 0).filter(Boolean),
        }]
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-white/60 text-xs">Labels (comma separated)</label>
          <input type="text" value={labels} onChange={(e) => setLabels(e.target.value)} onBlur={updateData}
            className="w-full bg-white/10 text-white px-3 py-2 rounded mt-1" placeholder="Q1, Q2, Q3, Q4" />
        </div>
        <div>
          <label className="text-white/60 text-xs">Values (comma separated)</label>
          <input type="text" value={values} onChange={(e) => setValues(e.target.value)} onBlur={updateData}
            className="w-full bg-white/10 text-white px-3 py-2 rounded mt-1" placeholder="10, 25, 30, 45" />
        </div>
      </div>
    </div>
  );
};

interface TableBlockProps {
  headers?: string[];
  rows?: string[][];
  onChange?: (data: { headers: string[]; rows: string[][] }) => void;
}

export const TableBlock: React.FC<TableBlockProps> = ({ headers = [], rows = [], onChange }) => {
  const addColumn = () => onChange?.({ headers: [...headers, 'Header'], rows: rows.map(r => [...r, '']) });
  const addRow = () => onChange?.({ headers, rows: [...rows, headers.map(() => '')] });
  const updateCell = (rowIdx: number, colIdx: number, value: string) => {
    const newRows = rows.map((row, i) => {
      if (i === rowIdx) {
        const newRow = [...row];
        newRow[colIdx] = value;
        return newRow;
      }
      return row;
    });
    onChange?.({ headers, rows: newRows });
  };
  const updateHeader = (colIdx: number, value: string) => {
    const newHeaders = [...headers];
    newHeaders[colIdx] = value;
    onChange?.({ headers: newHeaders, rows });
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="border border-white/20 p-2">
                <input value={h} onChange={(e) => updateHeader(i, e.target.value)}
                  className="w-full bg-transparent text-white font-bold text-center focus:outline-none" />
              </th>
            ))}
            <th className="border border-white/20 p-2">
              <button onClick={addColumn} className="text-white/40 hover:text-white">
                <Plus size={14} />
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx}>
              {row.map((cell, colIdx) => (
                <td key={colIdx} className="border border-white/20 p-2">
                  <input value={cell} onChange={(e) => updateCell(rowIdx, colIdx, e.target.value)}
                    className="w-full bg-transparent text-white/80 text-center focus:outline-none" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={addRow} className="mt-2 flex items-center gap-1 text-white/40 hover:text-white text-sm">
        <Plus size={14} /> Add row
      </button>
    </div>
  );
};

interface QuoteBlockProps {
  quoteText?: string;
  author?: string;
  onChange?: (data: { quote_text: string; author: string }) => void;
}

export const QuoteBlock: React.FC<QuoteBlockProps> = ({ quoteText = '', author = '', onChange }) => (
  <div className="relative">
    <div className="absolute -top-4 -left-2 text-6xl text-white/10 font-serif">"</div>
    <textarea
      value={quoteText}
      onChange={(e) => onChange?.({ quote_text: e.target.value, author })}
      className="w-full bg-transparent text-2xl text-white/90 font-serif italic focus:outline-none pl-8 pr-4 py-4 resize-none"
      placeholder="Enter quote..."
      rows={3}
    />
    <input
      type="text"
      value={author}
      onChange={(e) => onChange?.({ quote_text: quoteText, author: e.target.value })}
      className="w-full bg-transparent text-white/60 text-right focus:outline-none pl-8"
      placeholder="— Author"
    />
  </div>
);

interface CodeBlockProps {
  code?: string;
  language?: string;
  onChange?: (data: { code: string; code_language: string }) => void;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code = '', language = 'javascript', onChange }) => (
  <div className="bg-[#1e1e1e] rounded-lg overflow-hidden">
    <div className="flex items-center justify-between px-4 py-2 bg-white/5">
      <select
        value={language}
        onChange={(e) => onChange?.({ code, code_language: e.target.value })}
        className="bg-transparent text-white/60 text-sm focus:outline-none"
      >
        <option value="javascript">JavaScript</option>
        <option value="python">Python</option>
        <option value="typescript">TypeScript</option>
        <option value="html">HTML</option>
        <option value="css">CSS</option>
        <option value="json">JSON</option>
        <option value="sql">SQL</option>
      </select>
    </div>
    <textarea
      value={code}
      onChange={(e) => onChange?.({ code: e.target.value, code_language: language })}
      className="w-full bg-[#1e1e1e] text-white/80 font-mono p-4 focus:outline-none resize-none"
      placeholder="// Enter code..."
      rows={8}
    />
  </div>
);

interface CalloutBlockProps {
  variant?: string;
  title?: string;
  text?: string;
  onChange?: (data: { variant: string; title: string; text: string }) => void;
}

export const CalloutBlock: React.FC<CalloutBlockProps> = ({ variant = 'info', title = '', text = '', onChange }) => {
  const variants: Record<string, { bg: string; border: string; icon: string; title: string }> = {
    info: { bg: 'bg-blue-500/20', border: 'border-blue-500/30', icon: '💡', title: 'Info' },
    warning: { bg: 'bg-yellow-500/20', border: 'border-yellow-500/30', icon: '⚠️', title: 'Warning' },
    success: { bg: 'bg-green-500/20', border: 'border-green-500/30', icon: '✅', title: 'Success' },
    error: { bg: 'bg-red-500/20', border: 'border-red-500/30', icon: '❌', title: 'Error' },
    tip: { bg: 'bg-purple-500/20', border: 'border-purple-500/30', icon: '💡', title: 'Tip' },
  };
  const v = variants[variant] || variants.info;

  return (
    <div className={`${v.bg} border ${v.border} rounded-lg p-4`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{v.icon}</span>
        <input
          value={title}
          onChange={(e) => onChange?.({ variant, title: e.target.value, text })}
          className="bg-transparent text-white font-bold focus:outline-none"
          placeholder={v.title}
        />
      </div>
      <textarea
        value={text}
        onChange={(e) => onChange?.({ variant, title, text: e.target.value })}
        className="w-full bg-transparent text-white/80 focus:outline-none resize-none"
        placeholder="Callout message..."
        rows={2}
      />
      <div className="flex gap-2 mt-3">
        {Object.keys(variants).map(k => (
          <button key={k} onClick={() => onChange?.({ variant: k, title, text })}
            className={`px-2 py-1 rounded text-xs ${variant === k ? 'bg-white/20' : 'bg-white/5'}`}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
};

interface DividerBlockProps {
  style?: string;
  onChange?: (data: { style: string }) => void;
}

export const DividerBlock: React.FC<DividerBlockProps> = ({ style = 'solid', onChange }) => (
  <div className="py-4">
    {style === 'solid' && <hr className="border-white/20" />}
    {style === 'dashed' && <hr className="border-white/20 border-dashed" />}
    {style === 'dotted' && <hr className="border-white/20 border-dotted" />}
    {style === 'space' && <div className="h-8" />}
    <div className="flex gap-2 mt-2">
      {['solid', 'dashed', 'dotted', 'space'].map(s => (
        <button key={s} onClick={() => onChange?.({ style: s })}
          className={`px-2 py-1 rounded text-xs ${style === s ? 'bg-white/20' : 'bg-white/5'}`}>
          {s}
        </button>
      ))}
    </div>
  </div>
);

interface SpacerBlockProps {
  height?: number;
  onChange?: (data: { height: number }) => void;
}

export const SpacerBlock: React.FC<SpacerBlockProps> = ({ height = 32, onChange }) => (
  <div className="py-2">
    <div className="bg-white/5 rounded border border-white/10 flex items-center justify-center" style={{ height }}>
      <span className="text-white/40 text-xs">Spacer: {height}px</span>
    </div>
    <input
      type="range"
      min={8}
      max={128}
      value={height}
      onChange={(e) => onChange?.({ height: parseInt(e.target.value) })}
      className="w-full mt-2"
    />
  </div>
);

interface StatItem {
  value: string;
  label: string;
}

interface StatCardBlockProps {
  stats?: StatItem[];
  onChange?: (data: { stats: StatItem[] }) => void;
}

export const StatCardBlock: React.FC<StatCardBlockProps> = ({ stats = [], onChange }) => {
  const addStat = () => onChange?.({ stats: [...stats, { value: '0', label: 'Label' }] });
  const updateStat = (index: number, field: keyof StatItem, val: string) => {
    const newStats = [...stats];
    newStats[index] = { ...newStats[index], [field]: val };
    onChange?.({ stats: newStats });
  };
  const removeStat = (index: number) => onChange?.({ stats: stats.filter((_, i) => i !== index) });

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white/5 rounded-lg p-4 text-center">
            <input
              value={stat.value}
              onChange={(e) => updateStat(i, 'value', e.target.value)}
              className="w-full bg-transparent text-3xl font-bold text-white text-center focus:outline-none"
              placeholder="0"
            />
            <input
              value={stat.label}
              onChange={(e) => updateStat(i, 'label', e.target.value)}
              className="w-full bg-transparent text-white/60 text-sm text-center focus:outline-none mt-1"
              placeholder="Label"
            />
            <button onClick={() => removeStat(i)} className="text-white/30 hover:text-red-400 text-xs mt-2">
              Remove
            </button>
          </div>
        ))}
      </div>
      <button onClick={addStat} className="flex items-center gap-1 text-white/40 hover:text-white text-sm">
        <Plus size={14} /> Add stat
      </button>
    </div>
  );
};

interface TimelineItem {
  date: string;
  title: string;
  description: string;
}

interface TimelineBlockProps {
  items?: TimelineItem[];
  onChange?: (data: { items: TimelineItem[] }) => void;
}

export const TimelineBlock: React.FC<TimelineBlockProps> = ({ items = [], onChange }) => {
  const addItem = () => onChange?.({ items: [...items, { date: '2024', title: 'Event', description: '' }] });
  const updateItem = (index: number, field: keyof TimelineItem, val: string) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: val };
    onChange?.({ items: newItems });
  };
  const removeItem = (index: number) => onChange?.({ items: items.filter((_, i) => i !== index) });

  return (
    <div className="space-y-4">
      <div className="relative">
        <div className="absolute top-0 bottom-0 left-4 w-px bg-white/20" />
        {items.map((item, i) => (
          <div key={i} className="relative pl-10 pb-4">
            <div className="absolute left-2 w-4 h-4 rounded-full bg-indigo-500 border-4 border-black" />
            <div className="bg-white/5 rounded-lg p-3">
              <input
                value={item.date}
                onChange={(e) => updateItem(i, 'date', e.target.value)}
                className="bg-transparent text-indigo-400 text-sm font-bold focus:outline-none"
                placeholder="Year"
              />
              <input
                value={item.title}
                onChange={(e) => updateItem(i, 'title', e.target.value)}
                className="w-full bg-transparent text-white font-medium focus:outline-none mt-1"
                placeholder="Event title"
              />
              <input
                value={item.description}
                onChange={(e) => updateItem(i, 'description', e.target.value)}
                className="w-full bg-transparent text-white/60 text-sm focus:outline-none mt-1"
                placeholder="Description"
              />
              <button onClick={() => removeItem(i)} className="text-white/30 hover:text-red-400 text-xs mt-2">
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <button onClick={addItem} className="flex items-center gap-1 text-white/40 hover:text-white text-sm">
        <Plus size={14} /> Add timeline item
      </button>
    </div>
  );
};

interface ComparisonData {
  title: string;
  items: string[];
}

interface ComparisonBlockProps {
  left?: ComparisonData;
  right?: ComparisonData;
  onChange?: (data: { left: ComparisonData; right: ComparisonData }) => void;
}

export const ComparisonBlock: React.FC<ComparisonBlockProps> = ({ 
  left = { title: 'Option A', items: [] }, 
  right = { title: 'Option B', items: [] }, 
  onChange 
}) => {
  const updateSide = (side: 'left' | 'right', field: keyof ComparisonData, value: string | string[]) => {
    if (side === 'left') onChange?.({ left: { ...left, [field]: value }, right });
    else onChange?.({ left, right: { ...right, [field]: value } });
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      {(['left', 'right'] as const).map(side => {
        const data = side === 'left' ? left : right;
        const updateItems = (items: string[]) => onChange?.({ 
          left: side === 'left' ? { ...left, items } : left, 
          right: side === 'right' ? { ...right, items } : right 
        });
        return (
          <div key={side} className={`rounded-lg p-4 ${side === 'left' ? 'bg-white/5' : 'bg-indigo-500/20'}`}>
            <input
              value={data.title}
              onChange={(e) => updateSide(side, 'title', e.target.value)}
              className={`w-full bg-transparent font-bold text-center focus:outline-none ${side === 'left' ? 'text-white' : 'text-indigo-300'}`}
              placeholder={side === 'left' ? 'Option A' : 'Option B'}
            />
            <div className="mt-3 space-y-2">
              {(data.items || []).map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${side === 'left' ? 'bg-white/30' : 'bg-indigo-400'}`} />
                  <input
                    value={item}
                    onChange={(e) => {
                      const newItems = [...data.items];
                      newItems[i] = e.target.value;
                      updateItems(newItems);
                    }}
                    className="flex-1 bg-transparent text-white/80 text-sm focus:outline-none"
                  />
                </div>
              ))}
              <button
                onClick={() => updateItems([...data.items, ''])}
                className="text-white/40 hover:text-white text-xs"
              >
                + Add item
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface VideoBlockProps {
  url?: string;
  provider?: string;
  onChange?: (data: { url: string; provider: string }) => void;
}

export const VideoBlock: React.FC<VideoBlockProps> = ({ url = '', provider = '', onChange }) => {
  const detectProvider = (url: string) => {
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
    if (url.includes('vimeo')) return 'vimeo';
    return 'upload';
  };

  const getEmbedUrl = (url: string, provider: string) => {
    if (provider === 'youtube') {
      const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/);
      return match ? `https://www.youtube.com/embed/${match[1]}` : '';
    }
    if (provider === 'vimeo') {
      const match = url.match(/vimeo\.com\/(\d+)/);
      return match ? `https://player.vimeo.com/video/${match[1]}` : '';
    }
    return url;
  };

  return (
    <div className="space-y-3">
      <input
        type="text"
        value={url}
        onChange={(e) => {
          const p = detectProvider(e.target.value);
          onChange?.({ url: e.target.value, provider: p });
        }}
        className="w-full bg-white/10 text-white px-4 py-2 rounded-lg"
        placeholder="Paste YouTube or Vimeo URL..."
      />
      {url && (
        <div className="aspect-video rounded-lg overflow-hidden bg-black">
          <iframe
            src={getEmbedUrl(url, provider)}
            className="w-full h-full"
            allowFullScreen
            title="Video"
          />
        </div>
      )}
    </div>
  );
};

interface ButtonBlockProps {
  text?: string;
  url?: string;
  variant?: string;
  onChange?: (data: { text: string; url: string; variant: string }) => void;
}

export const ButtonBlock: React.FC<ButtonBlockProps> = ({ text = 'Click me', url = '#', variant = 'primary', onChange }) => {
  const variants: Record<string, string> = {
    primary: 'bg-indigo-600 hover:bg-indigo-500 text-white',
    secondary: 'bg-white/10 hover:bg-white/20 text-white',
    outline: 'border border-white/30 hover:bg-white/10 text-white',
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <input
          value={text}
          onChange={(e) => onChange?.({ text: e.target.value, url, variant })}
          className="flex-1 bg-white/10 text-white px-4 py-2 rounded-lg"
          placeholder="Button text..."
        />
        <input
          value={url}
          onChange={(e) => onChange?.({ text, url: e.target.value, variant })}
          className="flex-1 bg-white/10 text-white px-4 py-2 rounded-lg"
          placeholder="https://..."
        />
      </div>
      <div className="flex gap-2">
        {Object.keys(variants).map(v => (
          <button
            key={v}
            onClick={() => onChange?.({ text, url, variant: v })}
            className={`px-4 py-2 rounded-lg ${variants[v]} ${variant === v ? 'ring-2 ring-white/30' : ''}`}
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
};

interface EmbedBlockProps {
  url?: string;
  onChange?: (data: { embed_url: string }) => void;
}

export const EmbedBlock: React.FC<EmbedBlockProps> = ({ url = '', onChange }) => (
  <div className="space-y-3">
    <input
      type="text"
      value={url}
      onChange={(e) => onChange?.({ embed_url: e.target.value })}
      className="w-full bg-white/10 text-white px-4 py-2 rounded-lg"
      placeholder="Paste embed URL (Twitter, Figma, etc.)..."
    />
    {url && (
      <div className="bg-white/5 rounded-lg p-4 min-h-[200px] flex items-center justify-center">
        <p className="text-white/40">Embed preview</p>
      </div>
    )}
  </div>
);

interface EquationBlockProps {
  equation?: string;
  onChange?: (data: { equation_latex: string }) => void;
}

export const EquationBlock: React.FC<EquationBlockProps> = ({ equation = '', onChange }) => (
  <div className="space-y-3">
    <textarea
      value={equation}
      onChange={(e) => onChange?.({ equation_latex: e.target.value })}
      className="w-full bg-white/10 text-white font-mono px-4 py-2 rounded-lg"
      placeholder="Enter LaTeX equation..."
      rows={2}
    />
    {equation && (
      <div className="bg-white/5 rounded-lg p-4 text-center">
        <p className="text-white/60">Equation preview: {equation}</p>
      </div>
    )}
  </div>
);

interface BlockRegistry {
  [key: string]: {
    component: React.FC<any>;
    icon: React.ComponentType<{ size?: number }>;
    label: string;
    defaultContent: unknown;
  };
}

export const BLOCK_COMPONENTS: BlockRegistry = {
  heading: { component: HeadingBlock, icon: Heading1, label: 'Heading', defaultContent: { level: 1, text: '' } },
  text: { component: RichTextBlock, icon: Type, label: 'Text', defaultContent: '' },
  bullet_list: { component: BulletListBlock, icon: List, label: 'Bullet List', defaultContent: { items: [{ text: '' }] } },
  numbered_list: { component: NumberedListBlock, icon: ListOrdered, label: 'Numbered List', defaultContent: { items: [{ text: '' }] } },
  image: { component: ImageBlock, icon: ImageIcon, label: 'Image', defaultContent: { url: '', alt: '', search_query: '' } },
  chart: { component: ChartBlock, icon: BarChart, label: 'Chart', defaultContent: { chart_type: 'bar', chart_data: { labels: [], datasets: [] } } },
  table: { component: TableBlock, icon: Table, label: 'Table', defaultContent: { headers: ['Header 1', 'Header 2'], rows: [['', '']] } },
  quote: { component: QuoteBlock, icon: Quote, label: 'Quote', defaultContent: { quote_text: '', author: '' } },
  code: { component: CodeBlock, icon: Code, label: 'Code', defaultContent: { code: '', code_language: 'javascript' } },
  callout: { component: CalloutBlock, icon: MousePointer, label: 'Callout', defaultContent: { variant: 'info', title: '', text: '' } },
  divider: { component: DividerBlock, icon: Minus, label: 'Divider', defaultContent: { style: 'solid' } },
  spacer: { component: SpacerBlock, icon: Minus, label: 'Spacer', defaultContent: { height: 32 } },
  stat_card: { component: StatCardBlock, icon: BarChart, label: 'Stats', defaultContent: { stats: [] } },
  timeline: { component: TimelineBlock, icon: Clock, label: 'Timeline', defaultContent: { items: [] } },
  comparison: { component: ComparisonBlock, icon: GitCompare, label: 'Comparison', defaultContent: { left: { title: 'Option A', items: [] }, right: { title: 'Option B', items: [] } } },
  video: { component: VideoBlock, icon: Play, label: 'Video', defaultContent: { url: '', provider: '' } },
  button: { component: ButtonBlock, icon: MousePointer, label: 'Button', defaultContent: { text: 'Click me', url: '#', variant: 'primary' } },
  embed: { component: EmbedBlock, icon: Link2, label: 'Embed', defaultContent: { embed_url: '' } },
  equation: { component: EquationBlock, icon: Calculator, label: 'Equation', defaultContent: { equation_latex: '' } },
};

export default BLOCK_COMPONENTS;
