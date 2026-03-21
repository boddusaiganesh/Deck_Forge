import React from 'react';
import { Minus } from 'lucide-react';

interface DividerBlockComponentProps {
  style?: 'solid' | 'dashed' | 'dotted' | 'gradient';
  color?: string;
  thickness?: number;
  width?: string;
  onChange?: (content: { style: string; color: string; thickness: number; width: string }) => void;
}

const STYLES = [
  { value: 'solid', label: 'Solid', preview: 'bg-white/30' },
  { value: 'dashed', label: 'Dashed', preview: 'bg-[length:8px_2px] bg-[image:repeating-linear-gradient(90deg,rgba(255,255,255,0.3)_0,rgba(255,255,255,0.3)_4px,transparent_4px,transparent_8px)]' },
  { value: 'dotted', label: 'Dotted', preview: 'bg-[length:4px_4px] bg-[image:radial-gradient(circle,rgba(255,255,255,0.3)_1px,transparent_1px)]' },
  { value: 'gradient', label: 'Gradient', preview: 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500' },
];

const COLORS = [
  { value: 'white/30', label: 'White' },
  { value: 'white/10', label: 'Light' },
  { value: 'indigo-500/50', label: 'Indigo' },
  { value: 'purple-500/50', label: 'Purple' },
  { value: 'cyan-500/50', label: 'Cyan' },
  { value: 'pink-500/50', label: 'Pink' },
];

export default function DividerBlockComponent({
  style = 'solid',
  color = 'white/30',
  thickness = 1,
  width = '100%',
  onChange,
}: DividerBlockComponentProps) {
  const [isEditing, setIsEditing] = React.useState(false);

  const handleStyleChange = (newStyle: string) => {
    onChange?.({ style: newStyle, color, thickness, width });
  };

  const handleColorChange = (newColor: string) => {
    onChange?.({ style, color: newColor, thickness, width });
  };

  const handleThicknessChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.({ style, color, thickness: parseInt(e.target.value), width });
  };

  const getDividerStyle = () => {
    const baseStyle = {
      height: `${thickness}px`,
      width,
      borderRadius: '2px',
    };

    switch (style) {
      case 'solid':
        return { ...baseStyle, backgroundColor: `var(--${color})` };
      case 'dashed':
        return {
          ...baseStyle,
          backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.3) 0, rgba(255,255,255,0.3) 4px, transparent 4px, transparent 8px)',
          backgroundColor: 'transparent',
        };
      case 'dotted':
        return {
          ...baseStyle,
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)',
          backgroundSize: '6px 6px',
          backgroundColor: 'transparent',
          height: `${thickness * 2}px`,
        };
      case 'gradient':
        return {
          ...baseStyle,
          background: 'linear-gradient(90deg, #6366f1, #a855f7, #ec4899)',
        };
      default:
        return baseStyle;
    }
  };

  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-white/40">
          <Minus size={14} />
          <span className="text-xs uppercase">Divider</span>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="text-xs text-white/40 hover:text-white/60"
        >
          {isEditing ? 'Done' : 'Edit'}
        </button>
      </div>

      <div
        className="flex items-center justify-center py-4 cursor-pointer"
        onClick={() => setIsEditing(true)}
      >
        <div
          className="bg-white/30 transition-all"
          style={getDividerStyle()}
        />
      </div>

      {isEditing && (
        <div className="mt-4 space-y-4">
          <div>
            <label className="text-white/60 text-xs mb-2 block">Style</label>
            <div className="flex gap-2">
              {STYLES.map((s) => (
                <button
                  key={s.value}
                  onClick={() => handleStyleChange(s.value)}
                  className={`flex-1 py-2 rounded border transition-colors ${
                    style === s.value
                      ? 'border-indigo-500 bg-indigo-500/20 text-white'
                      : 'border-white/10 text-white/60 hover:border-white/30'
                  }`}
                >
                  <div className={`h-1 ${s.preview} mx-auto rounded`} />
                  <span className="text-xs mt-1 block">{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-white/60 text-xs mb-2 block">Color</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => handleColorChange(c.value)}
                  className={`w-8 h-8 rounded border-2 transition-all ${
                    color === c.value ? 'border-indigo-500 scale-110' : 'border-transparent'
                  }`}
                  style={{
                    backgroundColor: c.value.includes('/') 
                      ? `rgba(255,255,255,${c.value.split('/')[1]})` 
                      : c.value,
                  }}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="text-white/60 text-xs mb-2 block">Thickness: {thickness}px</label>
            <input
              type="range"
              min="1"
              max="4"
              value={thickness}
              onChange={handleThicknessChange}
              className="w-full accent-indigo-500"
            />
          </div>
        </div>
      )}
    </div>
  );
}
