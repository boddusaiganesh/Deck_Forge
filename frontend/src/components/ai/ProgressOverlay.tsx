import React, { useEffect, useState, useCallback } from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Image,
  FileText,
} from 'lucide-react';
import type { GenerationProgress } from '../../types';

interface ProgressOverlayProps {
  progress: GenerationProgress | null;
  onCancel?: () => void;
  onComplete?: () => void;
}

export const ProgressOverlay: React.FC<ProgressOverlayProps> = ({
  progress,
  onCancel,
  onComplete,
}) => {
  const [showOverlay, setShowOverlay] = useState(false);

  useEffect(() => {
    if (progress?.status === 'generating' || progress?.status === 'outline') {
      setShowOverlay(true);
    } else if (progress?.status === 'complete') {
      const timer = setTimeout(() => setShowOverlay(false), 2000);
      return () => clearTimeout(timer);
    } else if (progress?.status === 'error') {
      const timer = setTimeout(() => setShowOverlay(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [progress?.status]);

  if (!showOverlay || !progress) return null;

  const percentage = progress.total_cards > 0
    ? Math.round((progress.current_card / progress.total_cards) * 100)
    : 0;

  const getStatusIcon = () => {
    switch (progress.status) {
      case 'complete':
        return <CheckCircle2 size={48} className="status-icon success" />;
      case 'error':
        return <AlertCircle size={48} className="status-icon error" />;
      case 'generating':
        return <FileText size={48} className="status-icon generating" />;
      case 'outline':
        return <Sparkles size={48} className="status-icon outline" />;
      case 'images':
        return <Image size={48} className="status-icon images" />;
      default:
        return <Loader2 size={48} className="status-icon loading spinner" />;
    }
  };

  const getStatusTitle = () => {
    switch (progress.status) {
      case 'complete':
        return 'Generation Complete!';
      case 'error':
        return 'Generation Failed';
      case 'generating':
        return 'Creating Slides...';
      case 'outline':
        return 'Creating Outline...';
      case 'images':
        return 'Generating Images...';
      default:
        return 'Processing...';
    }
  };

  return (
    <div className="progress-overlay">
      <div className="progress-overlay-backdrop" />
      <div className="progress-overlay-content">
        <div className="progress-header">
          {getStatusIcon()}
          <h2>{getStatusTitle()}</h2>
        </div>

        <div className="progress-details">
          <p className="progress-message">{progress.message}</p>
          
          {(progress.status === 'generating' || progress.status === 'images') && (
            <div className="progress-bar-container">
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="progress-percentage">
                {progress.current_card} / {progress.total_cards}
              </span>
            </div>
          )}

          {progress.status === 'complete' && onComplete && (
            <button
              className="complete-btn"
              onClick={onComplete}
              type="button"
            >
              <CheckCircle2 size={16} />
              View Presentation
            </button>
          )}

          {(progress.status === 'generating' || progress.status === 'outline' || progress.status === 'images') && onCancel && (
            <button
              className="cancel-btn"
              onClick={onCancel}
              type="button"
            >
              Cancel
            </button>
          )}

          {progress.status === 'error' && (
            <div className="error-details">
              <p>{progress.error || 'An unexpected error occurred'}</p>
              <button
                className="retry-btn"
                onClick={() => window.location.reload()}
                type="button"
              >
                Try Again
              </button>
            </div>
          )}
        </div>

        <div className="progress-steps">
          <div className={`step ${progress.status === 'outline' ? 'active' : progress.current_card > 0 ? 'complete' : ''}`}>
            <span className="step-number">1</span>
            <span className="step-label">Outline</span>
          </div>
          <div className="step-connector" />
          <div className={`step ${progress.status === 'generating' ? 'active' : progress.status === 'images' || progress.status === 'complete' ? 'complete' : ''}`}>
            <span className="step-number">2</span>
            <span className="step-label">Content</span>
          </div>
          <div className="step-connector" />
          <div className={`step ${progress.status === 'images' ? 'active' : progress.status === 'complete' ? 'complete' : ''}`}>
            <span className="step-number">3</span>
            <span className="step-label">Images</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressOverlay;
