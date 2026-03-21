import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import type { Deck, Card } from '../../types';
import { analyticsService } from '../../services/analytics';
import { Lock, Eye, Loader2 } from 'lucide-react';

export function PublicViewerPage() {
  const { shareId } = useParams<{ shareId: string }>();
  const [searchParams] = useSearchParams();
  const isEmbed = searchParams.get('embed') === 'true';

  const [deck, setDeck] = useState<Deck | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [viewId, setViewId] = useState<string | null>(null);
  const [passwordRequired, setPasswordRequired] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState(false);

  useEffect(() => {
    if (!shareId) return;
    loadDeck();
    startAnalytics();

    return () => {
      analyticsService.endSession();
    };
  }, [shareId]);

  useEffect(() => {
    if (deck) {
      document.title = `${deck.title || 'Presentation'} - DeckForge`;
      const existingDescription = document.querySelector('meta[name="description"]');
      const existingOgTitle = document.querySelector('meta[property="og:title"]');
      const existingOgDesc = document.querySelector('meta[property="og:description"]');
      const existingOgImage = document.querySelector('meta[property="og:image"]');
      
      if (!existingDescription) {
        const metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        metaDesc.content = deck.description || `View ${deck.title} presentation on DeckForge`;
        document.head.appendChild(metaDesc);
      }
      
      if (!existingOgTitle) {
        const ogTitle = document.createElement('meta');
        ogTitle.property = 'og:title';
        ogTitle.content = deck.title || 'DeckForge Presentation';
        document.head.appendChild(ogTitle);
      }
      
      if (!existingOgDesc) {
        const ogDesc = document.createElement('meta');
        ogDesc.property = 'og:description';
        ogDesc.content = deck.description || 'View this presentation on DeckForge';
        document.head.appendChild(ogDesc);
      }
      
      if (!existingOgImage && deck.thumbnail) {
        const ogImage = document.createElement('meta');
        ogImage.property = 'og:image';
        ogImage.content = deck.thumbnail;
        document.head.appendChild(ogImage);
      }
    }
  }, [deck]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/share/${shareId}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        }
      );
      if (response.ok) {
        const data = await response.json();
        setDeck(data);
        setPasswordRequired(false);
      } else {
        setPasswordError(true);
      }
    } catch {
      setPasswordError(true);
    }
  };

  const startAnalytics = async () => {
    if (shareId) {
      const id = await analyticsService.startSession(shareId);
      setViewId(id);
    }
  };

  const loadDeck = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/share/${shareId}`);
      if (response.status === 403) {
        setPasswordRequired(true);
        setLoading(false);
        return;
      }
      if (!response.ok) {
        throw new Error('Presentation not found');
      }
      const data = await response.json();
      setDeck(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load presentation');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowRight':
      case ' ':
      case 'Enter':
        e.preventDefault();
        goToSlide(currentSlide + 1);
        break;
      case 'ArrowLeft':
      case 'Backspace':
        e.preventDefault();
        goToSlide(currentSlide - 1);
        break;
      case 'Home':
        e.preventDefault();
        goToSlide(0);
        break;
      case 'End':
        e.preventDefault();
        goToSlide((deck?.slides.length || 1) - 1);
        break;
      case 'f':
        e.preventDefault();
        toggleFullscreen();
        break;
      case 'Escape':
        if (fullscreen) {
          e.preventDefault();
          toggleFullscreen();
        }
        break;
    }
  }, [currentSlide, deck, fullscreen]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const goToSlide = (index: number) => {
    if (!deck) return;
    const newIndex = Math.max(0, Math.min(index, deck.slides.length - 1));
    if (newIndex !== currentSlide) {
      analyticsService.trackCardView(deck.slides[newIndex].id || String(newIndex));
    }
    setCurrentSlide(newIndex);
  };

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      setFullscreen(true);
    } else {
      await document.exitFullscreen();
      setFullscreen(false);
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
    const timeout = setTimeout(() => setShowControls(false), 3000);
    return () => clearTimeout(timeout);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (passwordRequired) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full">
          <div className="flex items-center justify-center w-16 h-16 bg-indigo-500/20 rounded-full mx-auto mb-6">
            <Lock className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold text-white text-center mb-2">Password Protected</h1>
          <p className="text-gray-400 text-center mb-6">Enter the password to view this presentation</p>
          <form onSubmit={handlePasswordSubmit}>
            <div className="relative mb-4">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPasswordError(false);
                }}
                placeholder="Enter password"
                className="w-full pl-10 pr-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500"
                autoFocus
              />
            </div>
            {passwordError && (
              <p className="text-red-400 text-sm mb-4">Incorrect password. Please try again.</p>
            )}
            <button
              type="submit"
              className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Eye className="w-5 h-5" />
              View Presentation
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (error || !deck) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-2">Presentation Not Found</h1>
          <p className="text-gray-400">
            {error || 'This presentation may have been deleted or made private.'}
          </p>
        </div>
      </div>
    );
  }

  const currentCard = deck.slides[currentSlide];

  return (
    <div
      className="min-h-screen bg-gray-900"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => !fullscreen && setShowControls(false)}
    >
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/60 to-transparent" />
      </div>

      <div
        className={`fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-4 px-6 py-3 rounded-full bg-black/80 backdrop-blur-sm transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          onClick={() => goToSlide(currentSlide - 1)}
          disabled={currentSlide === 0}
          className="p-2 text-white hover:bg-white/20 rounded-full disabled:opacity-30"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <span className="text-white text-sm">
          {currentSlide + 1} / {deck.slides.length}
        </span>

        <button
          onClick={() => goToSlide(currentSlide + 1)}
          disabled={currentSlide === deck.slides.length - 1}
          className="p-2 text-white hover:bg-white/20 rounded-full disabled:opacity-30"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <div className="w-px h-6 bg-white/30" />

        <button
          onClick={toggleFullscreen}
          className="p-2 text-white hover:bg-white/20 rounded-full"
          title="Toggle fullscreen (F)"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {fullscreen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            )}
          </svg>
        </button>

        <a
          href={`/editor/${deck.id}`}
          className="p-2 text-white hover:bg-white/20 rounded-full"
          title="Open in editor"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </a>
      </div>

      <div className="min-h-screen flex items-center justify-center p-8">
        <div
          className="w-full max-w-6xl aspect-video bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl shadow-2xl overflow-hidden cursor-pointer"
          onClick={() => goToSlide(currentSlide + 1)}
        >
          <div className="w-full h-full flex items-center justify-center p-12">
            <div className="text-center">
              <h1 className="text-5xl font-bold text-white mb-4">
                {currentCard?.title || deck.title || `Slide ${currentSlide + 1}`}
              </h1>
              {currentCard?.subtitle && (
                <p className="text-xl text-white/80">{currentCard.subtitle}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-32 left-1/2 transform -translate-x-1/2 flex gap-2">
        {deck.slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-2 h-2 rounded-full transition-colors ${
              index === currentSlide ? 'bg-white' : 'bg-white/30 hover:bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
