import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Image, Upload, Search, Sparkles, X } from 'lucide-react';

export const ImageBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected, deleteNode }) => {
  const [url, setUrl] = useState(node.attrs.url || '');
  const [alt, setAlt] = useState(node.attrs.alt || '');
  const [caption, setCaption] = useState(node.attrs.caption || '');
  const [isEditing, setIsEditing] = useState(!url);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setUrl(node.attrs.url || '');
    setAlt(node.attrs.alt || '');
    setCaption(node.attrs.caption || '');
    setIsEditing(!node.attrs.url);
  }, [node.attrs.url, node.attrs.alt, node.attrs.caption]);

  const handleUrlSubmit = () => {
    if (url) {
      updateAttributes({ url, alt, caption });
      setIsEditing(false);
    }
  };

  const handleRemoveImage = () => {
    setUrl('');
    setAlt('');
    setCaption('');
    updateAttributes({ url: '', alt: '', caption: '' });
    setIsEditing(true);
  };

  const handleUnsplashSelect = (imageUrl: string) => {
    setUrl(imageUrl);
    updateAttributes({ url: imageUrl, alt: searchQuery || 'Image' });
    setIsEditing(false);
    setShowSearch(false);
  };

  if (isEditing || !url) {
    return (
      <NodeViewWrapper className="block-wrapper">
        <div
          className={`rounded-lg border-2 border-dashed p-8 transition-all text-center ${
            selected
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-gray-600 hover:border-gray-500'
          }`}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center">
              <Image className="text-gray-400" size={32} />
            </div>

            <div className="space-y-2 w-full max-w-md">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste image URL..."
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              
              <div className="flex gap-2">
                <button
                  onClick={handleUrlSubmit}
                  disabled={!url}
                  className="flex-1 px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Add Image
                </button>
                <button
                  onClick={() => setShowSearch(!showSearch)}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  <Search size={20} />
                </button>
              </div>

              {showSearch && (
                <div className="mt-4 p-4 bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-400 mb-2">Search Unsplash for images:</p>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g., technology, business, nature..."
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2"
                  />
                  <button
                    onClick={() => handleUnsplashSelect(`https://source.unsplash.com/800x600/?${encodeURIComponent(searchQuery)}`)}
                    className="w-full px-4 py-2 bg-indigo-500 text-white rounded hover:bg-indigo-600 transition-colors"
                  >
                    Search
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`relative rounded-lg overflow-hidden transition-all ${
          selected ? 'ring-2 ring-indigo-500' : ''
        }`}
      >
        <img
          src={url}
          alt={alt || 'Image'}
          className="w-full h-auto object-cover"
          style={{ borderRadius: node.attrs.borderRadius || '0px' }}
        />
        
        {caption && (
          <p className="mt-2 text-sm text-gray-400 text-center">{caption}</p>
        )}

        {selected && (
          <div className="absolute top-2 right-2 flex gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
              title="Edit image"
            >
              <Image size={16} className="text-white" />
            </button>
            <button
              onClick={handleRemoveImage}
              className="p-2 bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
              title="Remove image"
            >
              <X size={16} className="text-white" />
            </button>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
};
