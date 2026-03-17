import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDeckStore } from '../stores/deckStore';
import { 
  ArrowLeft, ChevronLeft, ChevronRight, Maximize2, 
  Download, Share2, Settings, Loader2, Minimize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const THEMES = {
  midnight: { name: 'Midnight', primary: '#6366f1', background: '#0a0a0f', text: '#ffffff' },
  ocean: { name: 'Ocean', primary: '#0ea5e9', background: '#0c1929', text: '#ffffff' },
  forest: { name: 'Forest', primary: '#22c55e', background: '#0a1f0a', text: '#ffffff' },
  sunset: { name: 'Sunset', primary: '#f97316', background: '#1f0a0a', text: '#ffffff' },
  snow: { name: 'Snow', primary: '#3b82f6', background: '#f8fafc', text: '#1e293b' },
};

export default function PresentPage() {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const { currentDeck, loadDeck } = useDeckStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  const theme = THEMES[currentDeck?.theme] || THEMES.midnight;

  useEffect(() => {
    if (deckId) {
      loadDeck(deckId).finally(() => setIsLoading(false));
    }
  }, [deckId, loadDeck]);

  const cards = currentDeck?.cards || [];
  const currentCard = cards[currentIndex];

  const goToNext = useCallback(() => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  }, [currentIndex, cards.length]);

  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  }, [currentIndex]);

  const handleKeyDown = useCallback((e) => {
    switch (e.key) {
      case 'ArrowRight':
      case ' ':
      case 'Enter':
        e.preventDefault();
        goToNext();
        break;
      case 'ArrowLeft':
      case 'Backspace':
        e.preventDefault();
        goToPrev();
        break;
      case 'Escape':
        if (isFullscreen) {
          document.exitFullscreen();
        } else {
          navigate('/dashboard');
        }
        break;
      case 'f':
        e.preventDefault();
        toggleFullscreen();
        break;
    }
  }, [goToNext, goToPrev, isFullscreen, navigate]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    let timeout;
    if (showControls) {
      timeout = setTimeout(() => setShowControls(false), 3000);
    }
    return () => clearTimeout(timeout);
  }, [showControls, currentIndex]);

  if (isLoading) {
    return (
      <div 
        className="h-screen flex items-center justify-center"
        style={{ backgroundColor: theme.background }}
      >
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: theme.primary }} />
      </div>
    );
  }

  if (!currentCard) {
    return (
      <div 
        className="h-screen flex items-center justify-center"
        style={{ backgroundColor: theme.background, color: theme.text }}
      >
        <p>No slides to present</p>
      </div>
    );
  }

  return (
    <div 
      className="h-screen w-screen overflow-hidden relative"
      style={{ backgroundColor: theme.background }}
      onMouseMove={() => setShowControls(true)}
    >
      <AnimatePresence>
        {showControls && (
          <>
            <motion.header
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-0 left-0 right-0 z-50 p-4 flex items-center justify-between"
            >
              <button
                onClick={() => navigate('/dashboard')}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                style={{ color: theme.text }}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                <span className="text-sm opacity-60" style={{ color: theme.text }}>
                  {currentIndex + 1} / {cards.length}
                </span>
              <button
                onClick={toggleFullscreen}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                style={{ color: theme.text }}
              >
                {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
              </button>
              </div>
            </motion.header>

            <motion.footer
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-0 left-0 right-0 z-50 p-4 flex items-center justify-center gap-4"
            >
              <button
                onClick={goToPrev}
                disabled={currentIndex === 0}
                className="p-3 rounded-full hover:bg-white/10 transition-colors disabled:opacity-30"
                style={{ color: theme.text }}
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              
              <div className="flex items-center gap-2">
                {cards.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentIndex(i)}
                    className="w-2 h-2 rounded-full transition-all"
                    style={{ 
                      backgroundColor: i === currentIndex ? theme.primary : theme.text + '40',
                      transform: i === currentIndex ? 'scale(1.5)' : 'scale(1)'
                    }}
                  />
                ))}
              </div>

              <button
                onClick={goToNext}
                disabled={currentIndex === cards.length - 1}
                className="p-3 rounded-full hover:bg-white/10 transition-colors disabled:opacity-30"
                style={{ color: theme.text }}
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </motion.footer>
          </>
        )}
      </AnimatePresence>

      <div className="h-full flex items-center justify-center p-8 md:p-16">
        <motion.div
          key={currentCard.id}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-5xl aspect-video"
        >
          <div 
            className="h-full rounded-2xl shadow-2xl overflow-hidden p-12 flex flex-col"
            style={{ backgroundColor: theme.background }}
          >
            {currentCard.layout === 'title' ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <h1 
                  className="text-5xl md:text-6xl font-bold mb-6"
                  style={{ color: theme.primary }}
                >
                  {currentCard.title || 'Untitled'}
                </h1>
                <div 
                  className="text-xl opacity-80 max-w-2xl"
                  style={{ color: theme.text }}
                  dangerouslySetInnerHTML={{ __html: currentCard.content || '' }}
                />
              </div>
            ) : currentCard.layout === 'quote' ? (
              <div className="flex-1 flex items-center justify-center">
                <blockquote 
                  className="text-4xl md:text-5xl italic text-center leading-relaxed"
                  style={{ color: theme.primary }}
                >
                  <span className="text-6xl opacity-30 block mb-4">"</span>
                  <div dangerouslySetInnerHTML={{ __html: currentCard.content || 'Quote goes here' }} />
                  <span className="text-6xl opacity-30 block mt-4">"</span>
                </blockquote>
              </div>
            ) : currentCard.layout === 'centered' ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <h2 
                  className="text-4xl font-bold mb-6"
                  style={{ color: theme.primary }}
                >
                  {currentCard.title || 'Untitled'}
                </h2>
                <div 
                  className="text-xl leading-relaxed max-w-3xl"
                  style={{ color: theme.text }}
                  dangerouslySetInnerHTML={{ __html: currentCard.content || '' }}
                />
              </div>
            ) : (
              <>
                {currentCard.title && (
                  <h2 
                    className="text-3xl font-bold mb-6"
                    style={{ color: theme.primary }}
                  >
                    {currentCard.title}
                  </h2>
                )}
                <div 
                  className="flex-1 text-lg leading-relaxed"
                  style={{ color: theme.text }}
                  dangerouslySetInnerHTML={{ __html: currentCard.content || '' }}
                />
              </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
