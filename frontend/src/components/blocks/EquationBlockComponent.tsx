import React, { useState, useCallback } from 'react';
import { Calculator, Edit3 } from 'lucide-react';

interface EquationBlockComponentProps {
  latex?: string;
  displayMode?: boolean;
  onChange?: (content: { latex: string; displayMode: boolean }) => void;
}

const COMMON_EQUATIONS = [
  { label: 'Quadratic', latex: 'x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}' },
  { label: 'Pythagorean', latex: 'a^2 + b^2 = c^2' },
  { label: 'Euler', latex: 'e^{i\\pi} + 1 = 0' },
  { label: 'Derivative', latex: '\\frac{d}{dx}f(x) = \\lim_{h \\to 0}\\frac{f(x+h) - f(x)}{h}' },
  { label: 'Integral', latex: '\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)' },
  { label: 'Sum', latex: '\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}' },
  { label: 'Matrix', latex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}' },
  { label: 'Probability', latex: 'P(A|B) = \\frac{P(B|A) \\cdot P(A)}{P(B)}' },
  { label: 'Normal Dist', latex: 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}' },
  { label: 'Fourier', latex: 'f(t) = \\sum_{n=-\\infty}^{\\infty} c_n e^{in\\omega t}' },
];

export default function EquationBlockComponent({
  latex = '',
  displayMode = true,
  onChange,
}: EquationBlockComponentProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(latex);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    try {
      setError(null);
    } catch {
      setError('Invalid LaTeX');
    }
  };

  const handleSave = () => {
    onChange?.({
      latex: inputValue,
      displayMode,
    });
    setIsEditing(false);
  };

  const handleInsert = (equation: string) => {
    setInputValue(equation);
    onChange?.({
      latex: equation,
      displayMode,
    });
    setIsEditing(false);
  };

  const toggleDisplayMode = () => {
    onChange?.({
      latex: inputValue,
      displayMode: !displayMode,
    });
  };

  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-white/40">
          <Calculator size={14} />
          <span className="text-xs uppercase">Equation</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleDisplayMode}
            className={`text-xs px-2 py-1 rounded ${
              displayMode
                ? 'bg-indigo-500/20 text-indigo-400'
                : 'text-white/40 hover:text-white/60'
            }`}
          >
            {displayMode ? 'Display' : 'Inline'}
          </button>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="p-1.5 rounded hover:bg-white/10 text-white/40 hover:text-white transition-colors"
            title="Edit equation"
          >
            <Edit3 size={14} />
          </button>
        </div>
      </div>

      {isEditing ? (
        <div className="space-y-3">
          <textarea
            value={inputValue}
            onChange={handleInputChange}
            className="w-full h-24 p-3 bg-[#0d0d14] text-white/80 font-mono text-sm rounded border border-white/10 focus:outline-none focus:border-indigo-500 resize-none"
            placeholder="Enter LaTeX equation..."
          />
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <div className="flex items-center justify-between">
            <p className="text-white/40 text-xs">Common equations:</p>
            <button
              onClick={handleSave}
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 rounded text-white text-xs"
            >
              Apply
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {COMMON_EQUATIONS.map((eq) => (
              <button
                key={eq.label}
                onClick={() => handleInsert(eq.latex)}
                className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-white/60 text-xs transition-colors"
                title={eq.latex}
              >
                {eq.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          className={`text-center ${
            displayMode ? 'text-2xl py-4' : 'text-base'
          } text-white/90`}
        >
          {latex ? (
            <code className="font-mono">{latex}</code>
          ) : (
            <span className="text-white/30 italic">Click to add equation</span>
          )}
        </div>
      )}
    </div>
  );
}
