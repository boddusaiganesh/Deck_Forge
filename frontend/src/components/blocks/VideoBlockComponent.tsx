import React, { useState, useEffect, useRef } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { NodeViewProps } from '@tiptap/react';
import { Video, Play, Pause, Volume2, VolumeX, Maximize, Upload, Link as LinkIcon, X } from 'lucide-react';

export const VideoBlockComponent: React.FC<NodeViewProps> = ({ node, updateAttributes, selected, deleteNode }) => {
  const [videoUrl, setVideoUrl] = useState(node.attrs.videoUrl || '');
  const [videoProvider, setVideoProvider] = useState(node.attrs.videoProvider || 'youtube');
  const [isEditing, setIsEditing] = useState(!videoUrl);
  const [showControls, setShowControls] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    setVideoUrl(node.attrs.videoUrl || '');
    setVideoProvider(node.attrs.videoProvider || 'youtube');
    setIsEditing(!node.attrs.videoUrl);
  }, [node.attrs.videoUrl, node.attrs.videoProvider]);

  const detectProvider = (url: string) => {
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
    if (url.includes('vimeo.com')) return 'vimeo';
    return 'upload';
  };

  const getEmbedUrl = (url: string, provider: string) => {
    if (provider === 'youtube') {
      const videoId = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/)?.[1];
      return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0` : url;
    }
    if (provider === 'vimeo') {
      const videoId = url.match(/vimeo\.com\/(\d+)/)?.[1];
      return videoId ? `https://player.vimeo.com/video/${videoId}?autoplay=0` : url;
    }
    return url;
  };

  const handleUrlSubmit = () => {
    if (videoUrl) {
      const provider = detectProvider(videoUrl);
      setVideoProvider(provider);
      updateAttributes({ videoUrl, videoProvider: provider });
      setIsEditing(false);
    }
  };

  const handleRemoveVideo = () => {
    setVideoUrl('');
    updateAttributes({ videoUrl: '', videoProvider: 'youtube' });
    setIsEditing(true);
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  if (isEditing || !videoUrl) {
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
              <Video className="text-gray-400" size={32} />
            </div>

            <div className="space-y-3 w-full max-w-md">
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="Paste YouTube, Vimeo, or direct video URL..."
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              
              <button
                onClick={handleUrlSubmit}
                disabled={!videoUrl}
                className="w-full px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                <LinkIcon size={18} />
                Embed Video
              </button>
            </div>

            <p className="text-sm text-gray-500">
              Supports YouTube, Vimeo, and direct video URLs
            </p>
          </div>
        </div>
      </NodeViewWrapper>
    );
  }

  const embedUrl = getEmbedUrl(videoUrl, videoProvider);

  if (videoProvider === 'youtube' || videoProvider === 'vimeo') {
    return (
      <NodeViewWrapper className="block-wrapper">
        <div
          className={`relative rounded-lg overflow-hidden transition-all ${
            selected ? 'ring-2 ring-indigo-500' : ''
          }`}
        >
          <div className="aspect-video bg-gray-900">
            <iframe
              src={embedUrl}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="Video embed"
            />
          </div>

          {selected && (
            <div className="absolute top-2 right-2 flex gap-2">
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
                title="Edit video"
              >
                <Video size={16} className="text-white" />
              </button>
              <button
                onClick={handleRemoveVideo}
                className="p-2 bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
                title="Remove video"
              >
                <X size={16} className="text-white" />
              </button>
            </div>
          )}
        </div>
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper className="block-wrapper">
      <div
        className={`relative rounded-lg overflow-hidden transition-all bg-black ${
          selected ? 'ring-2 ring-indigo-500' : ''
        }`}
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
      >
        <video
          ref={videoRef}
          src={videoUrl}
          className="w-full h-auto"
          muted={isMuted}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />

        {showControls && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 flex items-center gap-4">
            <button
              onClick={togglePlay}
              className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
            >
              {isPlaying ? (
                <Pause size={20} className="text-white" />
              ) : (
                <Play size={20} className="text-white" />
              )}
            </button>
            
            <button
              onClick={toggleMute}
              className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
            >
              {isMuted ? (
                <VolumeX size={20} className="text-white" />
              ) : (
                <Volume2 size={20} className="text-white" />
              )}
            </button>

            <div className="flex-1" />

            {selected && (
              <button
                onClick={handleRemoveVideo}
                className="p-2 bg-red-500 rounded-full hover:bg-red-600 transition-colors"
                title="Remove video"
              >
                <X size={16} className="text-white" />
              </button>
            )}
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
};
