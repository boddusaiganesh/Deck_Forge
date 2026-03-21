import React, { useState } from 'react';
import { Code, Copy, Check } from 'lucide-react';

interface CodeBlockComponentProps {
  code?: string;
  language?: string;
  showLineNumbers?: boolean;
  onChange?: (content: { code: string; language: string; showLineNumbers: boolean }) => void;
}

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'json', label: 'JSON' },
  { value: 'sql', label: 'SQL' },
  { value: 'bash', label: 'Bash' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'csharp', label: 'C#' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'markdown', label: 'Markdown' },
];

export default function CodeBlockComponent({
  code = '',
  language = 'javascript',
  showLineNumbers = true,
  onChange,
}: CodeBlockComponentProps) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.({
      code: e.target.value,
      language,
      showLineNumbers,
    });
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange?.({
      code,
      language: e.target.value,
      showLineNumbers,
    });
  };

  const toggleLineNumbers = () => {
    onChange?.({
      code,
      language,
      showLineNumbers: !showLineNumbers,
    });
  };

  const lines = code.split('\n');

  return (
    <div className="rounded-lg overflow-hidden border border-white/10 bg-[#0d0d14]">
      <div className="flex items-center justify-between px-4 py-2 bg-[#1a1a2e] border-b border-white/10">
        <div className="flex items-center gap-3">
          <select
            value={language}
            onChange={handleLanguageChange}
            className="bg-transparent text-white/60 text-xs px-2 py-1 rounded border border-white/10 focus:outline-none focus:border-indigo-500"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value} className="bg-gray-900">
                {lang.label}
              </option>
            ))}
          </select>
          <button
            onClick={toggleLineNumbers}
            className={`text-xs px-2 py-1 rounded ${
              showLineNumbers
                ? 'bg-indigo-500/20 text-indigo-400'
                : 'text-white/40 hover:text-white/60'
            }`}
          >
            {showLineNumbers ? 'Hide lines' : 'Show lines'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="p-1.5 rounded hover:bg-white/10 text-white/40 hover:text-white transition-colors"
            title="Copy code"
          >
            {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
          </button>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="text-xs text-white/40 hover:text-white/60"
          >
            {isEditing ? 'Done' : 'Edit'}
          </button>
        </div>
      </div>
      <div className="relative">
        {isEditing ? (
          <textarea
            value={code}
            onChange={handleCodeChange}
            className="w-full min-h-[100px] p-4 bg-transparent text-white/90 font-mono text-sm resize-none focus:outline-none"
            placeholder="Enter your code here..."
          />
        ) : (
          <div className="flex font-mono text-sm">
            {showLineNumbers && (
              <div className="flex-shrink-0 py-4 pl-4 pr-3 text-white/30 text-right select-none border-r border-white/5">
                {lines.map((_, i) => (
                  <div key={i} className="leading-6">
                    {i + 1}
                  </div>
                ))}
              </div>
            )}
            <pre className="flex-1 p-4 overflow-x-auto">
              <code className="text-white/90">{code || '// Your code here'}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
