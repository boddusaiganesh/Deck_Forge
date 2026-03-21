import React, { useState } from 'react';
import {
  Download,
  FileText,
  FileImage,
  Globe,
  Loader2,
  Check,
  X,
  ExternalLink,
} from 'lucide-react';
import { Button } from '../common';
import { cn } from '../../utils';
import type { ExportFormat } from '../../types';

interface ExportModalProps {
  deck: {
    id: string;
    title: string;
  } | null;
  onClose: () => void;
  onExport: (format: ExportFormat, options: ExportOptions) => void;
}

interface ExportOptions {
  quality?: 'low' | 'medium' | 'high';
  includeNotes?: boolean;
  includeBackground?: boolean;
  theme?: 'light' | 'dark' | 'original';
}

const EXPORT_FORMATS: { id: ExportFormat; label: string; description: string; icon: React.ReactNode; premium?: boolean }[] = [
  { id: 'pptx', label: 'PowerPoint', description: 'Editable .pptx file', icon: <FileText size={24} /> },
  { id: 'pdf', label: 'PDF', description: 'High-quality PDF document', icon: <FileText size={24} /> },
  { id: 'html', label: 'HTML', description: 'Standalone HTML files', icon: <Globe size={24} /> },
  { id: 'png', label: 'PNG Images', description: 'Individual slide images', icon: <FileImage size={24} /> },
  { id: 'jpg', label: 'JPG Images', description: 'Compressed slide images', icon: <FileImage size={24} /> },
];

export const ExportModal: React.FC<ExportModalProps> = ({
  deck,
  onClose,
  onExport,
}) => {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pptx');
  const [isExporting, setIsExporting] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);
  const [options, setOptions] = useState<ExportOptions>({
    quality: 'high',
    includeNotes: true,
    includeBackground: true,
    theme: 'original',
  });

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await onExport(selectedFormat, options);
      setExportComplete(true);
      setTimeout(() => {
        setExportComplete(false);
        onClose();
      }, 2000);
    } finally {
      setIsExporting(false);
    }
  };

  if (!deck) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="export-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <Download size={20} />
            Export "{deck.title}"
          </h2>
          <button onClick={onClose} className="close-btn" type="button">&times;</button>
        </div>

        <div className="export-content">
          <div className="format-grid">
            {EXPORT_FORMATS.map((format) => (
              <button
                key={format.id}
                className={cn('format-option', selectedFormat === format.id && 'selected')}
                onClick={() => setSelectedFormat(format.id)}
                type="button"
              >
                <div className="format-icon">{format.icon}</div>
                <div className="format-info">
                  <span className="format-label">
                    {format.label}
                    {format.premium && <span className="premium-badge">PRO</span>}
                  </span>
                  <span className="format-description">{format.description}</span>
                </div>
                {selectedFormat === format.id && (
                  <Check size={18} className="check-icon" />
                )}
              </button>
            ))}
          </div>

          <div className="export-options">
            <h4>Export Options</h4>

            <div className="option-group">
              <label>Quality</label>
              <div className="quality-options">
                {(['low', 'medium', 'high'] as const).map((q) => (
                  <button
                    key={q}
                    className={cn('quality-btn', options.quality === q && 'selected')}
                    onClick={() => setOptions({ ...options, quality: q })}
                    type="button"
                  >
                    {q.charAt(0).toUpperCase() + q.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {(selectedFormat === 'png' || selectedFormat === 'jpg') && (
              <div className="option-group">
                <label>Theme</label>
                <div className="theme-options">
                  {(['light', 'dark', 'original'] as const).map((t) => (
                    <button
                      key={t}
                      className={cn('theme-btn', options.theme === t && 'selected')}
                      onClick={() => setOptions({ ...options, theme: t })}
                      type="button"
                    >
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="option-group checkboxes">
              <label className="checkbox-option">
                <input
                  type="checkbox"
                  checked={options.includeNotes}
                  onChange={(e) => setOptions({ ...options, includeNotes: e.target.checked })}
                />
                <span>Include speaker notes</span>
              </label>
              <label className="checkbox-option">
                <input
                  type="checkbox"
                  checked={options.includeBackground}
                  onChange={(e) => setOptions({ ...options, includeBackground: e.target.checked })}
                />
                <span>Include background images</span>
              </label>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleExport}
            loading={isExporting}
            disabled={isExporting}
          >
            {exportComplete ? (
              <>
                <Check size={16} />
                Exported!
              </>
            ) : (
              <>
                <Download size={16} />
                Export {selectedFormat.toUpperCase()}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
