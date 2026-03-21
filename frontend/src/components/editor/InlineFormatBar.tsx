import React, { useCallback, useMemo, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Link,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  Minus,
  Highlighter,
  Image,
  Undo,
  Redo,
  Type,
  Eraser,
} from 'lucide-react';
import { Editor } from '@tiptap/react';

interface InlineFormatBarProps {
  editor: Editor | null;
  position?: { x: number; y: number };
}

interface FormatButton {
  icon: React.ReactNode;
  label: string;
  action: () => void;
  isActive?: () => boolean;
}

export const InlineFormatBar: React.FC<InlineFormatBarProps> = ({ editor, position }) => {
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  const handleSetLink = useCallback(() => {
    if (!editor) return;
    if (linkUrl) {
      editor.chain().focus().setLink({ href: linkUrl }).run();
    } else {
      editor.chain().focus().unsetLink().run();
    }
    setShowLinkInput(false);
    setLinkUrl('');
  }, [editor, linkUrl]);

  const formatButtons: FormatButton[][] = useMemo(() => [
    [
      {
        icon: <Undo size={16} />,
        label: 'Undo',
        action: () => editor?.chain().focus().undo().run(),
      },
      {
        icon: <Redo size={16} />,
        label: 'Redo',
        action: () => editor?.chain().focus().redo().run(),
      },
    ],
    [
      {
        icon: <Heading1 size={16} />,
        label: 'Heading 1',
        action: () => editor?.chain().focus().toggleHeading({ level: 1 }).run(),
        isActive: () => editor?.isActive('heading', { level: 1 }) || false,
      },
      {
        icon: <Heading2 size={16} />,
        label: 'Heading 2',
        action: () => editor?.chain().focus().toggleHeading({ level: 2 }).run(),
        isActive: () => editor?.isActive('heading', { level: 2 }) || false,
      },
      {
        icon: <Heading3 size={16} />,
        label: 'Heading 3',
        action: () => editor?.chain().focus().toggleHeading({ level: 3 }).run(),
        isActive: () => editor?.isActive('heading', { level: 3 }) || false,
      },
      {
        icon: <Type size={16} />,
        label: 'Paragraph',
        action: () => editor?.chain().focus().setParagraph().run(),
        isActive: () => editor?.isActive('paragraph') || false,
      },
    ],
    [
      {
        icon: <Bold size={16} />,
        label: 'Bold',
        action: () => editor?.chain().focus().toggleBold().run(),
        isActive: () => editor?.isActive('bold') || false,
      },
      {
        icon: <Italic size={16} />,
        label: 'Italic',
        action: () => editor?.chain().focus().toggleItalic().run(),
        isActive: () => editor?.isActive('italic') || false,
      },
      {
        icon: <Underline size={16} />,
        label: 'Underline',
        action: () => editor?.chain().focus().toggleUnderline().run(),
        isActive: () => editor?.isActive('underline') || false,
      },
      {
        icon: <Strikethrough size={16} />,
        label: 'Strikethrough',
        action: () => editor?.chain().focus().toggleStrike().run(),
        isActive: () => editor?.isActive('strike') || false,
      },
      {
        icon: <Code size={16} />,
        label: 'Code',
        action: () => editor?.chain().focus().toggleCode().run(),
        isActive: () => editor?.isActive('code') || false,
      },
    ],
    [
      {
        icon: <Highlighter size={16} />,
        label: 'Highlight',
        action: () => editor?.chain().focus().toggleHighlight().run(),
        isActive: () => editor?.isActive('highlight') || false,
      },
      {
        icon: <Link size={16} />,
        label: 'Link',
        action: () => setShowLinkInput(!showLinkInput),
        isActive: () => editor?.isActive('link') || false,
      },
      {
        icon: <Image size={16} />,
        label: 'Image',
        action: () => {
          const url = window.prompt('Enter image URL');
          if (url) editor?.chain().focus().setImage({ src: url }).run();
        },
      },
    ],
    [
      {
        icon: <List size={16} />,
        label: 'Bullet List',
        action: () => editor?.chain().focus().toggleBulletList().run(),
        isActive: () => editor?.isActive('bulletList') || false,
      },
      {
        icon: <ListOrdered size={16} />,
        label: 'Numbered List',
        action: () => editor?.chain().focus().toggleOrderedList().run(),
        isActive: () => editor?.isActive('orderedList') || false,
      },
      {
        icon: <Quote size={16} />,
        label: 'Quote',
        action: () => editor?.chain().focus().toggleBlockquote().run(),
        isActive: () => editor?.isActive('blockquote') || false,
      },
      {
        icon: <Minus size={16} />,
        label: 'Divider',
        action: () => editor?.chain().focus().setHorizontalRule().run(),
      },
      {
        icon: <Eraser size={16} />,
        label: 'Clear Format',
        action: () => editor?.chain().focus().clearNodes().unsetAllMarks().run(),
      },
    ],
    [
      {
        icon: <AlignLeft size={16} />,
        label: 'Align Left',
        action: () => editor?.chain().focus().setTextAlign('left').run(),
        isActive: () => editor?.isActive({ textAlign: 'left' }) || false,
      },
      {
        icon: <AlignCenter size={16} />,
        label: 'Align Center',
        action: () => editor?.chain().focus().setTextAlign('center').run(),
        isActive: () => editor?.isActive({ textAlign: 'center' }) || false,
      },
      {
        icon: <AlignRight size={16} />,
        label: 'Align Right',
        action: () => editor?.chain().focus().setTextAlign('right').run(),
        isActive: () => editor?.isActive({ textAlign: 'right' }) || false,
      },
      {
        icon: <AlignJustify size={16} />,
        label: 'Justify',
        action: () => editor?.chain().focus().setTextAlign('justify').run(),
        isActive: () => editor?.isActive({ textAlign: 'justify' }) || false,
      },
    ],
  ], [editor, showLinkInput]);

  if (!editor) return null;

  return (
    <div
      className="inline-format-bar"
      style={{
        position: 'fixed',
        top: position?.y || 0,
        left: position?.x || 0,
        zIndex: 9999,
      }}
    >
      <div className="format-bar-content">
        {formatButtons.map((group, groupIndex) => (
          <div key={groupIndex} className="format-button-group">
            {group.map((button, buttonIndex) => (
              <button
                key={buttonIndex}
                onClick={button.action}
                className={`format-button ${button.isActive?.() ? 'active' : ''}`}
                title={button.label}
                type="button"
              >
                {button.icon}
              </button>
            ))}
          </div>
        ))}
      </div>

      {showLinkInput && (
        <div className="link-input-popup">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="Enter URL..."
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSetLink();
              if (e.key === 'Escape') setShowLinkInput(false);
            }}
          />
          <button onClick={handleSetLink} type="button">Apply</button>
          <button onClick={() => {
            editor.chain().focus().unsetLink().run();
            setShowLinkInput(false);
          }} type="button">Remove</button>
        </div>
      )}
    </div>
  );
};

export default InlineFormatBar;
