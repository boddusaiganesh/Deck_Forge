import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import type { Deck, Card } from '../../types';

export function PresenterView() {
  const { deckId } = useParams<{ deckId: string }>();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [notesVisible, setNotesVisible] = useState(true);
  const [timer, setTimer] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!deckId) return;
    loadDeck();
  }, [deckId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerRunning) {
      interval = setInterval(() => {
        setTimer((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  const loadDeck = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/decks/${deckId}`, {
        headers: {
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('deckforge-auth') || '{}').state?.token}`,
        },
      });
      const data = await response.json();
      setDeck(data);
    } catch (e) {
      console.error('Failed to load deck:', e);
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowRight':
      case ' ':
      case 'Enter':
        e.preventDefault();
        setCurrentSlide((prev) => Math.min(prev + 1, (deck?.slides.length || 1) - 1));
        break;
      case 'ArrowLeft':
      case 'Backspace':
        e.preventDefault();
        setCurrentSlide((prev) => Math.max(prev - 1, 0));
        break;
      case 'n':
        setNotesVisible((v) => !v);
        break;
      case 't':
        setTimerRunning((r) => !r);
        break;
      case 'Escape':
        window.close();
        break;
    }
  }, [deck]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!deck) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  const currentCard: Card | undefined = deck.slides[currentSlide];

  return (
    <div className="min-h-screen bg-black flex">
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-5xl w-full aspect-video bg-gray-900 rounded-lg overflow-hidden shadow-2xl">
          {currentCard && (
            <div className="w-full h-full flex items-center justify-center p-12">
              <h1 className="text-4xl font-bold text-white text-center">
                {currentCard.title || `Slide ${currentSlide + 1}`}
              </h1>
            </div>
          )}
        </div>
      </div>

      <div className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-white mb-2">{deck.title}</h2>
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span>Slide {currentSlide + 1} of {deck.slides.length}</span>
            <button
              onClick={() => setTimerRunning(!timerRunning)}
              className="flex items-center gap-1 hover:text-white"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {formatTime(timer)}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {deck.slides.map((slide, index) => (
            <button
              key={slide.id || index}
              onClick={() => setCurrentSlide(index)}
              className={`w-full p-2 rounded text-left text-sm transition-colors ${
                index === currentSlide
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <span className="font-medium">{index + 1}.</span> {slide.title || 'Untitled'}
            </button>
          ))}
        </div>

        {notesVisible && currentCard?.speaker_notes && (
          <div className="p-4 border-t border-gray-800">
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Speaker Notes</h3>
            <p className="text-sm text-gray-300 whitespace-pre-wrap">
              {currentCard.speaker_notes}
            </p>
          </div>
        )}

        <div className="p-4 border-t border-gray-800">
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Keyboard Shortcuts</h3>
          <div className="text-xs text-gray-400 space-y-1">
            <p>← → or Space: Navigate</p>
            <p>N: Toggle notes</p>
            <p>T: Start/stop timer</p>
            <p>Esc: Exit presenter view</p>
          </div>
        </div>
      </div>
    </div>
  );
}
