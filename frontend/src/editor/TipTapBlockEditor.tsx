// frontend/src/editor/TipTapBlockEditor.tsx
import { useEditor, EditorContent, BubbleMenu } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';
import { 
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  List, ListOrdered, AlignLeft, AlignCenter, AlignRight,
  Quote, Code, Heading1, Heading2, Heading3, Link as LinkIcon,
  Image as ImageIcon, Highlighter, Palette
} from 'lucide-react';
import { SlashCommandExtension } from './extensions/SlashCommandExtension';
import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const lowlight = createLowlight(common);

interface TipTapBlockEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  showMenu?: boolean;
  onSlashCommand?: (command: string) => void;
}

export default function TipTapBlockEditor({
  content,
  onChange,
  placeholder = 'Type / for commands or start typing...',
  showMenu = true,
  onSlashCommand,
}: TipTapBlockEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        codeBlock: false,
      }),
      Placeholder.configure({
        placeholder,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Underline,
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-indigo-400 underline',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full rounded-lg',
        },
      }),
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: 'border-collapse w-full',
        },
      }),
      TableRow,
      TableCell,
      TableHeader,
      CodeBlockLowlight.configure({
        lowlight,
      }),
      SlashCommandExtension,
    ],
    content: content || '',
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-invert prose-lg max-w-none focus:outline-none min-h-[200px] px-4 py-2',
      },
    },
  });

  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  const handleSetLink = useCallback(() => {
    if (linkUrl && editor) {
      editor.chain().focus().setLink({ href: linkUrl }).run();
      setShowLinkModal(false);
      setLinkUrl('');
    }
  }, [editor, linkUrl]);

  const MenuButton = ({ 
    icon: Icon, 
    active, 
    onClick, 
    title 
  }: { icon: any; active?: boolean; onClick: () => void; title?: string }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded transition-colors ${
        active 
          ? 'bg-indigo-500/20 text-indigo-400' 
          : 'text-white/60 hover:text-white hover:bg-white/10'
      }`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );

  const Divider = () => (
    <div className="w-px h-5 bg-white/10 mx-1" />
  );

  if (!editor) return null;

  return (
    <div className="flex flex-col h-full">
      {showMenu && (
        <div className="flex items-center gap-1 p-2 border-b border-white/10 flex-wrap bg-white/5">
          <MenuButton
            icon={Bold}
            active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="Bold (Ctrl+B)"
          />
          <MenuButton
            icon={Italic}
            active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="Italic (Ctrl+I)"
          />
          <MenuButton
            icon={UnderlineIcon}
            active={editor.isActive('underline')}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            title="Underline (Ctrl+U)"
          />
          <MenuButton
            icon={Strikethrough}
            active={editor.isActive('strike')}
            onClick={() => editor.chain().focus().toggleStrike().run()}
            title="Strikethrough"
          />
          <MenuButton
            icon={Highlighter}
            active={editor.isActive('highlight')}
            onClick={() => editor.chain().focus().toggleHighlight().run()}
            title="Highlight"
          />
          
          <Divider />
          
          <MenuButton
            icon={Heading1}
            active={editor.isActive('heading', { level: 1 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            title="Heading 1"
          />
          <MenuButton
            icon={Heading2}
            active={editor.isActive('heading', { level: 2 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            title="Heading 2"
          />
          <MenuButton
            icon={Heading3}
            active={editor.isActive('heading', { level: 3 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            title="Heading 3"
          />
          
          <Divider />
          
          <MenuButton
            icon={List}
            active={editor.isActive('bulletList')}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            title="Bullet List"
          />
          <MenuButton
            icon={ListOrdered}
            active={editor.isActive('orderedList')}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            title="Numbered List"
          />
          <MenuButton
            icon={Quote}
            active={editor.isActive('blockquote')}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            title="Quote"
          />
          <MenuButton
            icon={Code}
            active={editor.isActive('codeBlock')}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            title="Code Block"
          />
          
          <Divider />
          
          <MenuButton
            icon={AlignLeft}
            active={editor.isActive({ textAlign: 'left' })}
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
            title="Align Left"
          />
          <MenuButton
            icon={AlignCenter}
            active={editor.isActive({ textAlign: 'center' })}
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
            title="Align Center"
          />
          <MenuButton
            icon={AlignRight}
            active={editor.isActive({ textAlign: 'right' })}
            onClick={() => editor.chain().focus().setTextAlign('right').run()}
            title="Align Right"
          />
          
          <Divider />
          
          <MenuButton
            icon={LinkIcon}
            active={editor.isActive('link')}
            onClick={() => {
              if (editor.isActive('link')) {
                editor.chain().focus().unsetLink().run();
              } else {
                setShowLinkModal(true);
              }
            }}
            title="Link"
          />
          <MenuButton
            icon={ImageIcon}
            active={false}
            onClick={() => {
              const url = prompt('Enter image URL:');
              if (url) {
                editor.chain().focus().setImage({ src: url }).run();
              }
            }}
            title="Image"
          />
        </div>
      )}

      <AnimatePresence>
        {showLinkModal && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 p-2 border-b border-white/10 bg-white/5"
          >
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="Enter URL..."
              className="flex-1 bg-transparent border border-white/20 rounded px-3 py-1.5 text-white text-sm focus:outline-none focus:border-indigo-500"
              onKeyDown={(e) => e.key === 'Enter' && handleSetLink()}
              autoFocus
            />
            <button
              onClick={handleSetLink}
              className="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-500"
            >
              Add
            </button>
            <button
              onClick={() => setShowLinkModal(false)}
              className="p-1.5 text-white/60 hover:text-white"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {editor && (
        <BubbleMenu
          editor={editor}
          tippyOptions={{ duration: 100 }}
          className="flex items-center gap-1 bg-[#1a1a2e] border border-white/10 rounded-lg shadow-xl p-1"
        >
          <MenuButton
            icon={Bold}
            active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}
          />
          <MenuButton
            icon={Italic}
            active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          />
          <MenuButton
            icon={LinkIcon}
            active={editor.isActive('link')}
            onClick={() => setShowLinkModal(true)}
          />
        </BubbleMenu>
      )}

      <div className="flex-1 overflow-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}