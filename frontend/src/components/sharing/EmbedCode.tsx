import { useState } from 'react';
import { Toast } from '../common/Toast';

interface EmbedCodeProps {
  deckId: string;
  shareUrl?: string;
  title?: string;
}

export function EmbedCode({ deckId, shareUrl, title = 'Presentation' }: EmbedCodeProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const baseUrl = shareUrl || `${window.location.origin}/view/${deckId}`;
  const encodedTitle = encodeURIComponent(title);

  const embedCode = `<iframe 
  src="${baseUrl}?embed=true&title=${encodedTitle}"
  width="100%" 
  height="500" 
  style="border: none; border-radius: 8px;"
  allow="fullscreen"
  title="${title}"
></iframe>`;

  const markdownEmbed = `[![View Presentation](${baseUrl}/thumbnail.png)](${baseUrl})`;

  const handleCopy = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      Toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(null), 2000);
    } catch (e) {
      Toast.error('Failed to copy');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Share Link
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={baseUrl}
            readOnly
            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm"
          />
          <button
            onClick={() => handleCopy(baseUrl, 'link')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            {copied === 'link' ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Embed Code (HTML)
        </label>
        <div className="relative">
          <pre className="p-4 rounded-lg bg-gray-900 text-gray-100 text-sm overflow-x-auto">
            <code>{embedCode}</code>
          </pre>
          <button
            onClick={() => handleCopy(embedCode, 'html')}
            className="absolute top-2 right-2 px-3 py-1 bg-gray-700 text-white rounded text-xs hover:bg-gray-600"
          >
            {copied === 'html' ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Markdown
        </label>
        <div className="relative">
          <pre className="p-4 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm overflow-x-auto">
            <code>{markdownEmbed}</code>
          </pre>
          <button
            onClick={() => handleCopy(markdownEmbed, 'md')}
            className="absolute top-2 right-2 px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs hover:bg-gray-300 dark:hover:bg-gray-600"
          >
            {copied === 'md' ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Social Media
        </label>
        <div className="flex gap-2">
          <a
            href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(baseUrl)}&text=${encodedTitle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            <span className="text-sm">X (Twitter)</span>
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(baseUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 000 .14V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z" />
            </svg>
            <span className="text-sm">LinkedIn</span>
          </a>
        </div>
      </div>
    </div>
  );
}
