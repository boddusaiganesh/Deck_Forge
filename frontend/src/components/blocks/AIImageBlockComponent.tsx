import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Sparkles, RefreshCw, Download, X, Loader2, AlertCircle } from 'lucide-react';

interface AIImageResult {
  url: string;
  revised_prompt?: string;
  source: string;
}

export const AIImageBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected, deleteNode }) => {
  const [prompt, setPrompt] = useState(node.attrs.prompt || '');
  const [imageUrl, setImageUrl] = useState(node.attrs.imageUrl || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(!imageUrl);
  const [style, setStyle] = useState(node.attrs.style || 'realistic');
  const [size, setSize] = useState(node.attrs.size || '1024x1024');

  useEffect(() => {
    setPrompt(node.attrs.prompt || '');
    setImageUrl(node.attrs.imageUrl || '');
    setIsEditing(!node.attrs.imageUrl);
    setStyle(node.attrs.style || 'realistic');
    setSize(node.attrs.size || '1024x1024');
  }, [node.attrs.prompt, node.attrs.imageUrl, node.attrs.style, node.attrs.size]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      const response = await fetch('/api/media/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          prompt,
          style,
          size,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || 'Failed to generate image');
      }

      const data = await response.json();
      const result: AIImageResult = {
        url: data.url,
        revised_prompt: data.revised_prompt,
        source: 'ai_generated',
      };

      setImageUrl(result.url);
      updateAttributes({
        prompt,
        imageUrl: result.url,
        revisedPrompt: result.revised_prompt,
        source: result.source,
        style,
        size,
      });
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate image');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = () => {
    setIsEditing(true);
    setImageUrl('');
  };

  const handleRemove = () => {
    setPrompt('');
    setImageUrl('');
    setError('');
    updateAttributes({
      prompt: '',
      imageUrl: '',
      revisedPrompt: '',
      source: '',
      style: 'realistic',
      size: '1024x1024',
    });
    setIsEditing(true);
  };

  const styleOptions = [
    { value: 'realistic', label: 'Photorealistic' },
    { value: 'illustration', label: 'Illustration' },
    { value: 'digital-art', label: 'Digital Art' },
    { value: 'abstract', label: 'Abstract' },
    { value: 'watercolor', label: 'Watercolor' },
    { value: '3d-render', label: '3D Render' },
  ];

  const sizeOptions = [
    { value: '1024x1024', label: 'Square (1:1)' },
    { value: '1024x1792', label: 'Portrait (9:16)' },
    { value: '1792x1024', label: 'Landscape (16:9)' },
  ];

  if (isEditing || !imageUrl) {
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
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Sparkles className="text-white" size={32} />
            </div>

            <div className="space-y-4 w-full max-w-lg">
              <div>
                <label className="block text-sm text-gray-400 mb-2 text-left">
                  Describe the image you want to generate
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., A futuristic cityscape at sunset with flying cars..."
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm text-gray-400 mb-2 text-left">Style</label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {styleOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-sm text-gray-400 mb-2 text-left">Size</label>
                  <select
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {sizeOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="w-full px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Generate Image
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500">
                Powered by DALL-E 3. Generated images can be used commercially.
              </p>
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
          src={imageUrl}
          alt={prompt || 'AI Generated Image'}
          className="w-full h-auto"
        />

        {node.attrs.revisedPrompt && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <p className="text-white/80 text-sm line-clamp-2">
              {node.attrs.revisedPrompt}
            </p>
          </div>
        )}

        {selected && (
          <div className="absolute top-2 right-2 flex gap-2">
            <button
              onClick={handleRegenerate}
              className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
              title="Regenerate"
            >
              <RefreshCw size={16} className="text-white" />
            </button>
            <button
              onClick={handleRemove}
              className="p-2 bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
              title="Remove"
            >
              <X size={16} className="text-white" />
            </button>
          </div>
        )}

        <div className="absolute top-2 left-2 px-2 py-1 bg-purple-500 rounded text-white text-xs flex items-center gap-1">
          <Sparkles size={12} />
          AI Generated
        </div>
      </div>
    </NodeViewWrapper>
  );
};
