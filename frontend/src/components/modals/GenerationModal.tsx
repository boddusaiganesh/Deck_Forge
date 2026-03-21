import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Loader2,
  Check,
  AlertCircle,
  Plus,
  Trash2,
  GripVertical,
  Edit3,
  RefreshCw,
  Wand2,
  Image as ImageIcon,
  MessageSquare,
} from 'lucide-react';
import { useDeckStore, generateOutline, generateCards } from '../../stores/deckStore';
import { api } from '../../services/api';
import { GenerationOutline, OutlineItem } from '../../types';

interface GenerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  initialOutline?: GenerationOutline;
  onGenerated?: (deck: any) => void;
}

type Stage = 'input' | 'outline' | 'generating' | 'complete' | 'error';

export const GenerationModal: React.FC<GenerationModalProps> = ({
  isOpen,
  onClose,
  title = 'Create Presentation',
  description = 'Describe your presentation topic and let AI generate it for you.',
  initialOutline,
  onGenerated,
}) => {
  const [stage, setStage] = useState<Stage>('input');
  const [inputTitle, setInputTitle] = useState('');
  const [inputDescription, setInputDescription] = useState('');
  const [numCards, setNumCards] = useState(5);
  const [tone, setTone] = useState<'professional' | 'casual' | 'persuasive' | 'educational'>('professional');
  const [style, setStyle] = useState<'minimal' | 'detailed' | 'visual' | 'data-driven'>('detailed');
  
  const [outline, setOutline] = useState<GenerationOutline | null>(initialOutline || null);
  const [editableOutline, setEditableOutline] = useState<OutlineItem[]>([]);
  
  const [generatingCardIndex, setGeneratingCardIndex] = useState(0);
  const [generatedCards, setGeneratedCards] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const { 
    deck,
    setDeck,
    addCard,
    updateCard,
    setGenerationProgress,
  } = useDeckStore();
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setStage('input');
      setOutline(null);
      setEditableOutline([]);
      setGeneratedCards([]);
      setError(null);
      setInputTitle('');
      setInputDescription('');
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleGenerateOutline = async () => {
    if (!inputTitle.trim()) {
      setError('Please enter a title for your presentation');
      return;
    }

    setStage('outline');
    setError(null);

    try {
      const result = await generateOutline({
        topic: inputTitle,
        context: inputDescription,
        num_cards: numCards,
        audience: 'general',
        style,
        tone,
      });

      setOutline({ title: inputTitle, description: inputDescription, items: result });
      setEditableOutline(result.map((item, index) => ({
        ...item,
        order: index + 1,
        enabled: true,
      })));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate outline');
      setStage('error');
    }
  };

  const handleUpdateOutlineItem = (index: number, field: 'title' | 'description', value: string) => {
    const newOutline = [...editableOutline];
    newOutline[index] = { ...newOutline[index], [field]: value };
    setEditableOutline(newOutline);
  };

  const handleAddOutlineItem = () => {
    setEditableOutline([
      ...editableOutline,
      {
        id: `temp-${Date.now()}`,
        title: 'New Section',
        description: '',
        order: editableOutline.length + 1,
        isEditing: true,
      },
    ]);
  };

  const handleRemoveOutlineItem = (index: number) => {
    setEditableOutline(editableOutline.filter((_, i) => i !== index));
  };

  const handleMoveOutlineItem = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === editableOutline.length - 1)
    ) {
      return;
    }

    const newOutline = [...editableOutline];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newOutline[index], newOutline[targetIndex]] = [newOutline[targetIndex], newOutline[index]];
    setEditableOutline(newOutline);
  };

  const handleStartGenerating = async () => {
    if (editableOutline.length === 0) {
      setError('Please add at least one section to your outline');
      return;
    }

    setStage('generating');
    setError(null);
    setGeneratingCardIndex(0);
    setGeneratedCards([]);

    abortControllerRef.current = new AbortController();

    try {
      await generateCards(
        editableOutline,
        (deck?.theme || 'midnight') as any,
        {
          topic: inputTitle,
          context: inputDescription,
          audience: 'general',
          style,
          tone,
          include_images: true,
          include_charts: false,
          include_speaker_notes: true,
        },
        (progress) => {
          setGeneratingCardIndex(progress.current_card + 1);
          setGenerationProgress(progress);
        },
        (card) => {
          setGeneratedCards(prev => [...prev, card]);
        },
        (cards) => {
          setGeneratedCards(cards);
        },
        (errorMsg) => {
          setError(errorMsg);
        }
      );

      setStage('complete');
      if (onGenerated) {
        onGenerated(useDeckStore.getState().deck);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setError('Generation cancelled');
      } else {
        setError(err instanceof Error ? err.message : 'Failed to generate cards');
      }
      setStage('error');
    }
  };

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setStage('input');
    setError(null);
  };

  const handleRetry = () => {
    if (stage === 'error') {
      if (outline) {
        handleStartGenerating();
      } else {
        handleGenerateOutline();
      }
    }
  };

  if (!isOpen) return null;

  const progress = stage === 'generating'
    ? Math.round((generatingCardIndex / Math.max(editableOutline.length, 1)) * 100)
    : 0;

  return (
    <div className="generation-modal-overlay" onClick={onClose}>
      <div className="generation-modal" onClick={e => e.stopPropagation()}>
        <div className="generation-modal-header">
          <h2>
            <Sparkles size={20} />
            {title}
          </h2>
          <button className="generation-modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="generation-modal-content">
          {stage === 'input' && (
            <div className="generation-stage-input">
              <div className="generation-stage-indicator">
                <span className="active">1</span>
                <ChevronRight size={16} />
                <span>2</span>
                <ChevronRight size={16} />
                <span>3</span>
              </div>

              <div className="generation-form">
                <div className="generation-form-group">
                  <label htmlFor="gen-title">Presentation Title *</label>
                  <input
                    id="gen-title"
                    type="text"
                    value={inputTitle}
                    onChange={e => setInputTitle(e.target.value)}
                    placeholder="e.g., Introduction to Machine Learning"
                    className="generation-input"
                  />
                </div>

                <div className="generation-form-group">
                  <label htmlFor="gen-description">Brief Description</label>
                  <textarea
                    id="gen-description"
                    value={inputDescription}
                    onChange={e => setInputDescription(e.target.value)}
                    placeholder="Optional: Provide more context about your presentation..."
                    className="generation-textarea"
                    rows={3}
                  />
                </div>

                <div className="generation-form-row">
                  <div className="generation-form-group">
                    <label htmlFor="gen-cards">Number of Cards</label>
                    <input
                      id="gen-cards"
                      type="number"
                      min={1}
                      max={20}
                      value={numCards}
                      onChange={e => setNumCards(parseInt(e.target.value) || 5)}
                      className="generation-input"
                    />
                  </div>

                  <div className="generation-form-group">
                    <label htmlFor="gen-tone">Tone</label>
                    <select
                      id="gen-tone"
                      value={tone}
                      onChange={e => setTone(e.target.value as any)}
                      className="generation-select"
                    >
                      <option value="professional">Professional</option>
                      <option value="casual">Casual</option>
                      <option value="persuasive">Persuasive</option>
                      <option value="educational">Educational</option>
                    </select>
                  </div>

                  <div className="generation-form-group">
                    <label htmlFor="gen-style">Style</label>
                    <select
                      id="gen-style"
                      value={style}
                      onChange={e => setStyle(e.target.value as any)}
                      className="generation-select"
                    >
                      <option value="minimal">Minimal</option>
                      <option value="detailed">Detailed</option>
                      <option value="visual">Visual</option>
                      <option value="data-driven">Data-Driven</option>
                    </select>
                  </div>
                </div>

                {error && (
                  <div className="generation-error">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}
              </div>

              <div className="generation-modal-footer">
                <button className="generation-btn secondary" onClick={onClose}>
                  Cancel
                </button>
                <button
                  className="generation-btn primary"
                  onClick={handleGenerateOutline}
                  disabled={!inputTitle.trim()}
                >
                  Generate Outline
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {stage === 'outline' && (
            <div className="generation-stage-outline">
              <div className="generation-stage-indicator">
                <span className="completed"><Check size={14} /></span>
                <ChevronRight size={16} />
                <span className="active">2</span>
                <ChevronRight size={16} />
                <span>3</span>
              </div>

              <div className="generation-outline-header">
                <h3>Review & Edit Outline</h3>
                <p>Modify, reorder, or add sections to your presentation</p>
              </div>

              <div className="generation-outline-list">
                {editableOutline.map((item, index) => (
                  <div key={item.id || index} className="outline-item">
                    <div className="outline-item-handle">
                      <GripVertical size={16} />
                    </div>
                    <div className="outline-item-content">
                      <input
                        type="text"
                        value={item.title}
                        onChange={e => handleUpdateOutlineItem(index, 'title', e.target.value)}
                        className="outline-item-title"
                        placeholder="Section title..."
                      />
                      <textarea
                        value={item.description}
                        onChange={e => handleUpdateOutlineItem(index, 'description', e.target.value)}
                        className="outline-item-description"
                        placeholder="Brief description (optional)..."
                        rows={2}
                      />
                    </div>
                    <div className="outline-item-actions">
                      <button
                        onClick={() => handleMoveOutlineItem(index, 'up')}
                        disabled={index === 0}
                        title="Move up"
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <button
                        onClick={() => handleMoveOutlineItem(index, 'down')}
                        disabled={index === editableOutline.length - 1}
                        title="Move down"
                      >
                        <ChevronRight size={14} />
                      </button>
                      <button
                        onClick={() => handleRemoveOutlineItem(index)}
                        className="danger"
                        title="Remove"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}

                <button className="outline-add-btn" onClick={handleAddOutlineItem}>
                  <Plus size={16} />
                  Add Section
                </button>
              </div>

              {error && (
                <div className="generation-error">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <div className="generation-modal-footer">
                <button className="generation-btn secondary" onClick={() => setStage('input')}>
                  <ChevronLeft size={16} />
                  Back
                </button>
                <button className="generation-btn primary" onClick={handleStartGenerating}>
                  <Wand2 size={16} />
                  Generate Cards
                </button>
              </div>
            </div>
          )}

          {stage === 'generating' && (
            <div className="generation-stage-generating">
              <div className="generation-progress-container">
                <div className="generation-progress-header">
                  <Loader2 size={24} className="spin" />
                  <h3>Generating Cards...</h3>
                  <p>Creating card {generatingCardIndex} of {editableOutline.length}</p>
                </div>

                <div className="generation-progress-bar">
                  <div
                    ref={progressRef}
                    className="generation-progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="generation-progress-percentage">{progress}%</div>

                <div className="generation-cards-preview">
                  {generatedCards.map((card, index) => (
                    <div key={card.id || index} className="generated-card-preview">
                      <Check size={14} />
                      <span>{card.title || `Card ${index + 1}`}</span>
                    </div>
                  ))}
                  {generatingCardIndex < editableOutline.length && (
                    <div className="generated-card-preview generating">
                      <Loader2 size={14} className="spin" />
                      <span>{editableOutline[generatingCardIndex]?.title || `Card ${generatingCardIndex + 1}`}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="generation-modal-footer">
                <button className="generation-btn secondary" onClick={handleCancel}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {stage === 'complete' && (
            <div className="generation-stage-complete">
              <div className="generation-complete-header">
                <div className="generation-complete-icon">
                  <Check size={32} />
                </div>
                <h3>Presentation Created!</h3>
                <p>Your presentation has been generated successfully</p>
              </div>

              <div className="generation-complete-stats">
                <div className="generation-stat">
                  <span className="stat-value">{generatedCards.length || deck?.cards?.length || 0}</span>
                  <span className="stat-label">Cards Created</span>
                </div>
                <div className="generation-stat">
                  <span className="stat-value">{editableOutline.length}</span>
                  <span className="stat-label">Sections</span>
                </div>
              </div>

              <div className="generation-complete-actions">
                <button className="generation-btn primary" onClick={onClose}>
                  Open Presentation
                  <ChevronRight size={16} />
                </button>
                <button
                  className="generation-btn secondary"
                  onClick={() => {
                    setStage('input');
                    setGeneratedCards([]);
                  }}
                >
                  Create Another
                </button>
              </div>
            </div>
          )}

          {stage === 'error' && (
            <div className="generation-stage-error">
              <div className="generation-error-header">
                <AlertCircle size={48} />
                <h3>Something went wrong</h3>
                <p>{error}</p>
              </div>

              <div className="generation-error-actions">
                <button className="generation-btn primary" onClick={handleRetry}>
                  <RefreshCw size={16} />
                  Try Again
                </button>
                <button className="generation-btn secondary" onClick={onClose}>
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenerationModal;
