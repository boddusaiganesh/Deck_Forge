import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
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
  GripVertical, Trash2, Plus, X, Settings2
} from 'lucide-react';

// Rich Text Editor Block
export const RichTextBlock = forwardRef(({ content, onChange, placeholder = 'Start typing...', alignment = 'left' }, ref) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Placeholder.configure({ placeholder }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Underline,
    ],
    content: content || '',
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
  });

  useImperativeHandle(ref, () => ({
    getContent: () => editor?.getHTML() || '',
    setContent: (html) => editor?.commands.setContent(html),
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
});

// Heading Block
export const HeadingBlock = ({ level = 1, text, onChange }) => {
  const sizes = { 1: 'text-4xl', 2: 'text-3xl', 3: 'text-2xl', 4: 'text-xl' };
  return (
    <input
      type="text"
      value={text || ''}
      onChange={(e) => onChange?.({ text: e.target.value, level })}
      className={`w-full bg-transparent font-bold text-white focus:outline-none ${sizes[level]}`}
      placeholder={`Heading ${level}`}
    />
  );
};

// Bullet List Block
export const BulletListBlock = ({ items = [], onChange }) => {
  const addItem = () => onChange?.({ items: [...items, { text: '' }] });
  const updateItem = (index, text) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], text };
    onChange?.({ items: newItems });
  };
  const removeItem = (index) => {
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

// Numbered List Block
export const NumberedListBlock = ({ items = [], onChange }) => {
  const addItem = () => onChange?.({ items: [...items, { text: '' }] });
  const updateItem = (index, text) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], text };
    onChange?.({ items: newItems });
  };
  const removeItem = (index) => onChange?.({ items: items.filter((_, i) => i !== index) });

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

// Image Block
export const ImageBlock = ({ url, alt = '', searchQuery = '', onChange, onSearch }) => {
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

// Chart Block
export const ChartBlock = ({ chartType = 'bar', data = { labels: [], datasets: [] }, onChange }) => {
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

  const chartTypes = [
    { id: 'bar', icon: BarChart, label: 'Bar' },
    { id: 'line', icon: GitBranch, label: 'Line' },
    { id: 'pie', icon: MousePointer, label: 'Pie' },
    { id: 'doughnut', icon: Circle, label: 'Doughnut' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {chartTypes.map(type => (
          <button
            key={type.id}
            onClick={() => onChange?.({ chart_type: type.id, chart_data: data })}
            className={`flex items-center gap-1 px-3 py-1.5 rounded ${chartType === type.id ? 'bg-indigo-600' : 'bg-white/10'}`}
          >
            <type.icon size={14} />
            <span className="text-sm">{type.label}</span>
          </button>
        ))}
      </div>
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

function Circle() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

// Table Block
export const TableBlock = ({ headers = [], rows = [], onChange }) => {
  const addColumn = () => onChange?.({ headers: [...headers, 'Header'], rows: rows.map(r => [...r, '']) });
  const addRow = () => onChange?.({ headers, rows: [...rows, headers.map(() => '')] });
  const updateCell = (rowIdx, colIdx, value) => {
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
  const updateHeader = (colIdx, value) => {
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

// Quote Block
export const QuoteBlock = ({ quoteText = '', author = '', onChange }) => (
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

// Code Block
export const CodeBlock = ({ code = '', language = 'javascript', onChange }) => (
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

// Callout Block
export const CalloutBlock = ({ variant = 'info', title = '', text = '', onChange }) => {
  const variants = {
    info: { bg: 'bg-blue-500/20', border: 'border-blue-500/30', icon: '💡', title: 'Info' },
    warning: { bg: 'bg-yellow-500/20', border: 'border-yellow-500/30', icon: '⚠️', title: 'Warning' },
    success: { bg: 'bg-green-500/20', border: 'border-green-500/30', icon: '✅', title: 'Success' },
    error: { bg: 'bg-red-500/20', border: 'border-red-500/30', icon: '❌', title: 'Error' },
    tip: { bg: 'bg-purple-500/20', border: 'border-purple-500/30', icon: '💡', title: 'Tip' },
  };
  const v = variants[variant];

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

// Divider Block
export const DividerBlock = ({ style = 'solid', onChange }) => (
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

// Spacer Block
export const SpacerBlock = ({ height = 32, onChange }) => (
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

// Stat Card Block
export const StatCardBlock = ({ stats = [], onChange }) => {
  const addStat = () => onChange?.({ stats: [...stats, { value: '0', label: 'Label' }] });
  const updateStat = (index, field, val) => {
    const newStats = [...stats];
    newStats[index] = { ...newStats[index], [field]: val };
    onChange?.({ stats: newStats });
  };
  const removeStat = (index) => onChange?.({ stats: stats.filter((_, i) => i !== index) });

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

// Timeline Block
export const TimelineBlock = ({ items = [], onChange }) => {
  const addItem = () => onChange?.({ items: [...items, { date: '2024', title: 'Event', description: '' }] });
  const updateItem = (index, field, val) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: val };
    onChange?.({ items: newItems });
  };
  const removeItem = (index) => onChange?.({ items: items.filter((_, i) => i !== index) });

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

// Comparison Block
export const ComparisonBlock = ({ left = { title: 'Option A', items: [] }, right = { title: 'Option B', items: [] }, onChange }) => {
  const updateSide = (side, field, value) => {
    if (side === 'left') onChange?.({ left: { ...left, [field]: value }, right });
    else onChange?.({ left, right: { ...right, [field]: value } });
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      {['left', 'right'].map(side => {
        const data = side === 'left' ? left : right;
        const updateItems = (items) => onChange?.({ left: side === 'left' ? { ...left, items } : left, right: side === 'right' ? { ...right, items } : right });
        return (
          <div key={side} className={`rounded-lg p-4 ${side === 'left' ? 'bg-white/5' : 'bg-indigo-500/20'}`}>
            <input
              value={data.title}
              onChange={(e) => updateSide(side, 'title', e.target.value)}
              className={`w-full bg-transparent font-bold text-center focus:outline-none ${side === 'left' ? 'text-white' : 'text-indigo-300'}`}
              placeholder={`${side === 'left' ? 'Option A' : 'Option B'}`}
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

// Video Block
export const VideoBlock = ({ url = '', provider = '', onChange }) => {
  const detectProvider = (url) => {
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
    if (url.includes('vimeo')) return 'vimeo';
    return 'upload';
  };

  const getEmbedUrl = (url, provider) => {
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

// Button Block
export const ButtonBlock = ({ text = 'Click me', url = '#', variant = 'primary', onChange }) => {
  const variants = {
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

// Embed Block
export const EmbedBlock = ({ url = '', onChange }) => (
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

// Equation Block (KaTeX placeholder)
export const EquationBlock = ({ equation = '', onChange }) => (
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

// Block Registry
export const BLOCK_COMPONENTS = {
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
  comparison: { component: ComparisonBlock, icon: GitBranch, label: 'Comparison', defaultContent: { left: { title: 'Option A', items: [] }, right: { title: 'Option B', items: [] } } },
  video: { component: VideoBlock, icon: Play, label: 'Video', defaultContent: { url: '', provider: '' } },
  button: { component: ButtonBlock, icon: MousePointer, label: 'Button', defaultContent: { text: 'Click me', url: '#', variant: 'primary' } },
  embed: { component: EmbedBlock, icon: Link2, label: 'Embed', defaultContent: { embed_url: '' } },
  equation: { component: EquationBlock, icon: Calculator, label: 'Equation', defaultContent: { equation_latex: '' } },
};

export default BLOCK_COMPONENTS;
