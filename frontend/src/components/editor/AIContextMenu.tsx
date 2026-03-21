import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Wand2,
  RefreshCw,
  Copy,
  Trash2,
  Edit3,
  Image,
  Type,
  AlignLeft,
  ChevronRight,
} from 'lucide-react';

interface AIContextMenuProps {
  isOpen: boolean;
  position: { x: number; y: number };
  onClose: () => void;
  onAIEdit: (instruction: string) => void;
  onRegenerate?: () => void;
  onReplaceImage?: () => void;
}

const aiActions = [
  { id: 'improve', label: 'Improve writing', icon: <Wand2 size={14} />, instruction: 'Improve the writing quality' },
  { id: 'shorten', label: 'Make shorter', icon: <Type size={14} />, instruction: 'Make this content more concise' },
  { id: 'expand', label: 'Expand content', icon: <AlignLeft size={14} />, instruction: 'Expand on this topic with more detail' },
  { id: 'formal', label: 'Make formal', icon: <Edit3 size={14} />, instruction: 'Make the tone more formal and professional' },
  { id: 'casual', label: 'Make casual', icon: <Edit3 size={14} />, instruction: 'Make the tone more casual and friendly' },
  { id: 'simplify', label: 'Simplify', icon: <Type size={14} />, instruction: 'Simplify the language for a general audience' },
];

const imageActions = [
  { id: 'regenerate', label: 'Regenerate image', icon: <RefreshCw size={14} /> },
  { id: 'replace', label: 'Replace with different image', icon: <Image size={14} /> },
];

export const AIContextMenu: React.FC<AIContextMenuProps> = ({
  isOpen,
  position,
  onClose,
  onAIEdit,
  onRegenerate,
  onReplaceImage,
}) => {
  const [activeSection, setActiveSection] = useState<'text' | 'image' | null>(null);

  useEffect(() => {
    const handleClickOutside = () => onClose();
    if (isOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [isOpen, onClose]);

  const handleActionClick = (instruction: string) => {
    onAIEdit(instruction);
    onClose();
  };

  const handleImageAction = (actionId: string) => {
    if (actionId === 'regenerate' && onRegenerate) {
      onRegenerate();
    } else if (actionId === 'replace' && onReplaceImage) {
      onReplaceImage();
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed z-50 bg-gray-800 border border-white/10 rounded-xl shadow-2xl overflow-hidden min-w-48"
      style={{ left: position.x, top: position.y }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-2 border-b border-white/10">
        <div className="flex items-center gap-2 text-indigo-400 px-2 py-1">
          <Sparkles size={14} />
          <span className="text-sm font-medium">AI Actions</span>
        </div>
      </div>

      <div className="p-1">
        <button
          onClick={() => setActiveSection(activeSection === 'text' ? null : 'text')}
          className="flex items-center justify-between w-full px-3 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          <div className="flex items-center gap-2">
            <Type size={14} />
            <span className="text-sm">Edit text with AI</span>
          </div>
          <ChevronRight size={14} className={`transition-transform ${activeSection === 'text' ? 'rotate-90' : ''}`} />
        </button>

        {activeSection === 'text' && (
          <div className="pl-4 py-1 border-t border-white/5">
            {aiActions.map((action) => (
              <button
                key={action.id}
                onClick={() => handleActionClick(action.instruction)}
                className="flex items-center gap-2 w-full px-3 py-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                {action.icon}
                <span className="text-sm">{action.label}</span>
              </button>
            ))}
          </div>
        )}

        <button
          onClick={() => setActiveSection(activeSection === 'image' ? null : 'image')}
          className="flex items-center justify-between w-full px-3 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
        >
          <div className="flex items-center gap-2">
            <Image size={14} />
            <span className="text-sm">Image actions</span>
          </div>
          <ChevronRight size={14} className={`transition-transform ${activeSection === 'image' ? 'rotate-90' : ''}`} />
        </button>

        {activeSection === 'image' && (
          <div className="pl-4 py-1 border-t border-white/5">
            {imageActions.map((action) => (
              <button
                key={action.id}
                onClick={() => handleImageAction(action.id)}
                className="flex items-center gap-2 w-full px-3 py-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                {action.icon}
                <span className="text-sm">{action.label}</span>
              </button>
            ))}
          </div>
        )}

        <div className="border-t border-white/10 mt-1 pt-1">
          <button
            onClick={() => {
              onAIEdit('Rewrite this content completely');
              onClose();
            }}
            className="flex items-center gap-2 w-full px-3 py-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <Sparkles size={14} />
            <span className="text-sm">Custom instruction...</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIContextMenu;