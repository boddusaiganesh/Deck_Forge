import { useState, useEffect, useRef, useCallback } from 'react';
import { Sparkles, BookOpen, Type, List, AlignLeft, Check, Clock, AlertCircle } from 'lucide-react';

interface EnhancedSpeakerNotesProps {
  value: string;
  onChange: (value: string) => void;
  autoSave?: boolean;
  cardTitle?: string;
}

export function EnhancedSpeakerNotes({ 
  value, 
  onChange, 
  autoSave = true,
  cardTitle 
}: EnhancedSpeakerNotesProps) {
  const [localValue, setLocalValue] = useState(value);
  const [isEditing, setIsEditing] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [isSaved, setIsSaved] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const wordCount = localValue.trim() ? localValue.trim().split(/\s+/).length : 0;
  const charCount = localValue.length;

  const debouncedSave = useCallback((text: string) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    setIsSaved(false);
    saveTimeoutRef.current = setTimeout(() => {
      onChange(text);
      setIsSaved(true);
    }, 1000);
  }, [onChange]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    if (autoSave) {
      debouncedSave(newValue);
    }
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (!autoSave) {
      onChange(localValue);
      setIsSaved(true);
    }
  };

  const insertFormatting = (before: string, after: string = before) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = localValue.substring(start, end);
    const newText = localValue.substring(0, start) + before + selectedText + after + localValue.substring(end);
    
    setLocalValue(newText);
    if (autoSave) {
      debouncedSave(newText);
    }

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  const formatBold = () => insertFormatting('**');
  const formatItalic = () => insertFormatting('_');
  const formatList = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const lineStart = localValue.lastIndexOf('\n', start - 1) + 1;
    const newText = localValue.substring(0, lineStart) + '• ' + localValue.substring(lineStart);
    
    setLocalValue(newText);
    if (autoSave) {
      debouncedSave(newText);
    }
  };

  const tips = [
    'Keep notes brief - aim for 50-100 words per slide',
    'Use bullet points for quick recall during presentation',
    'Include key statistics or facts you want to emphasize',
    'Add transition phrases between slides',
    'Practice reading notes aloud to ensure natural flow',
  ];

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <label className="text-white/60 text-sm flex items-center gap-2">
          <BookOpen size={14} />
          Speaker Notes
          {cardTitle && <span className="text-white/40">for "{cardTitle}"</span>}
        </label>
        <div className="flex items-center gap-2">
          {autoSave && (
            <span className={`text-xs flex items-center gap-1 ${isSaved ? 'text-green-400' : 'text-yellow-400'}`}>
              {isSaved ? <Check size={12} /> : <Clock size={12} />}
              {isSaved ? 'Saved' : 'Saving...'}
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowTips(!showTips)}
            className={`text-xs px-2 py-1 rounded transition-colors ${
              showTips ? 'bg-indigo-600 text-white' : 'text-white/40 hover:text-white/60'
            }`}
          >
            <AlertCircle size={12} className="inline mr-1" />
            Tips
          </button>
        </div>
      </div>

      {showTips && (
        <div className="mb-3 p-3 bg-indigo-900/30 rounded-lg border border-indigo-500/30">
          <p className="text-xs text-indigo-300 mb-2 font-medium">Effective Speaker Notes Tips:</p>
          <ul className="text-xs text-indigo-200/80 space-y-1">
            {tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-indigo-400">•</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="relative">
        <div className="absolute left-3 top-3 flex flex-col gap-1 z-10">
          <button
            type="button"
            onClick={formatBold}
            className="p-1.5 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            title="Bold (Ctrl+B)"
          >
            <Type size={14} />
          </button>
          <button
            type="button"
            onClick={formatItalic}
            className="p-1.5 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            title="Italic (Ctrl+I)"
          >
            <AlignLeft size={14} />
          </button>
          <button
            type="button"
            onClick={formatList}
            className="p-1.5 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            title="Bullet List"
          >
            <List size={14} />
          </button>
        </div>

        <textarea
          ref={textareaRef}
          value={localValue}
          onChange={handleChange}
          onFocus={() => setIsEditing(true)}
          onBlur={handleBlur}
          className="w-full bg-white/10 text-white pl-14 pr-20 py-3 rounded-lg border border-white/10 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none transition-all"
          style={{ minHeight: '120px' }}
          placeholder="Add speaker notes to help you present this slide..."
        />

        <div className="absolute right-3 bottom-3 flex items-center gap-3 text-xs text-white/40">
          <span>{wordCount} words</span>
          <span>{charCount} chars</span>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <Sparkles size={12} className="text-indigo-400" />
          <span className="text-white/40">Use AI to generate notes</span>
        </div>
        <button
          type="button"
          className="text-indigo-400 hover:text-indigo-300 transition-colors"
          onClick={() => {
            // TODO: Implement AI suggestions for speaker notes
            console.log('AI suggestions for speaker notes');
          }}
        >
          Generate with AI
        </button>
      </div>
    </div>
  );
}
