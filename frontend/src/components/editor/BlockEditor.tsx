import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { 
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  List, ListOrdered, AlignLeft, AlignCenter, AlignRight,
  Quote, Code, Heading1, Heading2, Heading3
} from 'lucide-react';

interface MenuBarProps {
  editor: ReturnType<typeof useEditor> | null;
}

const MenuBar: React.FC<MenuBarProps> = ({ editor }) => {
  if (!editor) return null;

  const buttons = [
    { icon: Bold, action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive('bold') },
    { icon: Italic, action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive('italic') },
    { icon: UnderlineIcon, action: () => editor.chain().focus().toggleUnderline().run(), active: editor.isActive('underline') },
    { icon: Strikethrough, action: () => editor.chain().focus().toggleStrike().run(), active: editor.isActive('strike') },
    { type: 'divider' },
    { icon: Heading1, action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive('heading', { level: 1 }) },
    { icon: Heading2, action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive('heading', { level: 2 }) },
    { icon: Heading3, action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive('heading', { level: 3 }) },
    { type: 'divider' },
    { icon: List, action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive('bulletList') },
    { icon: ListOrdered, action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive('orderedList') },
    { icon: Quote, action: () => editor.chain().focus().toggleBlockquote().run(), active: editor.isActive('blockquote') },
    { icon: Code, action: () => editor.chain().focus().toggleCodeBlock().run(), active: editor.isActive('codeBlock') },
    { type: 'divider' },
    { icon: AlignLeft, action: () => editor.chain().focus().setTextAlign('left').run(), active: editor.isActive({ textAlign: 'left' }) },
    { icon: AlignCenter, action: () => editor.chain().focus().setTextAlign('center').run(), active: editor.isActive({ textAlign: 'center' }) },
    { icon: AlignRight, action: () => editor.chain().focus().setTextAlign('right').run(), active: editor.isActive({ textAlign: 'right' }) },
  ];

  return (
    <div className="flex items-center gap-1 p-2 border-b border-white/10 flex-wrap">
      {buttons.map((btn, i) => 
        btn.type === 'divider' ? (
          <div key={i} className="w-px h-6 bg-white/10 mx-1" />
        ) : (
          <button
            key={i}
            onClick={btn.action}
            className={`p-1.5 rounded transition-colors ${
              btn.active 
                ? 'bg-indigo-500/20 text-indigo-400' 
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <btn.icon className="w-4 h-4" />
          </button>
        )
      )}
    </div>
  );
};

interface Card {
  id?: string;
  title?: string;
  content?: string;
  layout?: string;
}

interface Theme {
  colors?: {
    primary?: string;
  };
}

interface BlockEditorProps {
  card?: Card;
  onChange?: (changes: Partial<Card>) => void;
  theme?: Theme;
}

export default function BlockEditor({ card, onChange, theme }: BlockEditorProps) {
  const content = card?.content || '';
  const title = card?.title || '';

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Placeholder.configure({
        placeholder: 'Start typing...',
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Underline,
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange?.({ content: editor.getHTML() });
    },
  });

  return (
    <div className="h-full flex flex-col">
      {editor && <MenuBar editor={editor} />}
      <div className="flex-1 overflow-auto p-8">
        {card?.layout === 'title' ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <h1 
              className="text-5xl font-bold mb-4"
              style={{ color: theme?.colors?.primary || '#fff' }}
            >
              {title || 'Title Slide'}
            </h1>
            <div className="prose prose-invert max-w-2xl">
              <EditorContent editor={editor} />
            </div>
          </div>
        ) : card?.layout === 'quote' ? (
          <div className="h-full flex items-center justify-center">
            <blockquote className="text-3xl italic text-center" style={{ color: theme?.colors?.primary || '#fff' }}>
              <EditorContent editor={editor} />
            </blockquote>
          </div>
        ) : card?.layout === 'centered' ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <h2 
              className="text-3xl font-bold mb-4"
              style={{ color: theme?.colors?.primary || '#fff' }}
            >
              {title || 'Centered Content'}
            </h2>
            <div className="prose prose-invert max-w-2xl">
              <EditorContent editor={editor} />
            </div>
          </div>
        ) : (
          <div className="h-full">
            {title && (
              <h2 
                className="text-2xl font-bold mb-4"
                style={{ color: theme?.colors?.primary || '#fff' }}
              >
                {title}
              </h2>
            )}
            <div className="prose prose-invert max-w-none">
              <EditorContent editor={editor} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
