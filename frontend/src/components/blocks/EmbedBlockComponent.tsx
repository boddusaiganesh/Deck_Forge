import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Globe, Play } from 'lucide-react';

export const EmbedBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected }) => {
  const [url, setUrl] = useState(node.attrs.url || '');
  const [embedType, setEmbedType] = useState(node.attrs.embedType || 'generic');

  useEffect(() => {
    setUrl(node.attrs.url || '');
    setEmbedType(node.attrs.embedType || 'generic');
  }, [node.attrs.url, node.attrs.embedType]);

  const detectEmbedType = (inputUrl: string) => {
    if (inputUrl.includes('youtube.com') || inputUrl.includes('youtu.be')) return 'youtube';
    if (inputUrl.includes('vimeo.com')) return 'vimeo';
    if (inputUrl.includes('twitter.com') || inputUrl.includes('x.com')) return 'twitter';
    return 'generic';
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newUrl = e.target.value;
    setUrl(newUrl);
    const type = detectEmbedType(newUrl);
    setEmbedType(type);
    updateAttributes({ url: newUrl, embedType: type });
  };

  return (
    <NodeViewWrapper className="block-wrapper">
      <div className={`rounded-lg overflow-hidden ${selected ? 'ring-2 ring-indigo-500' : ''}`}>
        {url ? (
          <div className="relative bg-gray-900 aspect-video flex items-center justify-center">
            <div className="text-gray-500 flex flex-col items-center gap-2">
              <Globe size={48} />
              <p className="text-sm">Embedded: {embedType}</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-indigo-400 text-sm hover:underline">
                {url}
              </a>
            </div>
          </div>
        ) : (
          <div className="bg-gray-800 border-2 border-dashed border-gray-600 rounded-lg p-8 text-center">
            <Globe className="mx-auto text-gray-500 mb-4" size={48} />
            <input
              type="text"
              value={url}
              onChange={handleUrlChange}
              placeholder="Paste YouTube, Vimeo, or any URL..."
              className="w-full max-w-md px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white text-center placeholder-gray-500"
            />
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
};
