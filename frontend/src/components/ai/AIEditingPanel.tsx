import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Loader2,
  RefreshCw,
  Wand2,
  Edit3,
  Copy,
  Trash2,
  Plus,
  Bold,
  Italic,
  Code,
  Image as ImageIcon,
  BarChart3,
  MessageSquare,
  X,
  ChevronDown,
  ChevronUp,
  Zap,
  Lightbulb,
  RefreshCw as Regenerate,
  Expand,
  Compress,
  Check,
  AlertCircle,
} from 'lucide-react';
import { api } from '../../services/api';
import { useDeckStore } from '../../stores/deckStore';
import { Card, Block } from '../../types';

interface AIEditingPanelProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCard?: Card | null;
  selectedBlock?: Block | null;
}

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  prompt: string;
  category: 'improve' | 'shorten' | 'expand' | 'format' | 'transform';
}

const quickActions: QuickAction[] = [
  { id: 'improve', label: 'Improve Writing', icon: <Zap size={14} />, prompt: 'Improve the writing quality and clarity', category: 'improve' },
  { id: 'shorten', label: 'Make Shorter', icon: <Compress size={14} />, prompt: 'Make this content more concise', category: 'shorten' },
  { id: 'expand', label: 'Expand Content', icon: <Expand size={14} />, prompt: 'Expand on this topic with more detail', category: 'expand' },
  { id: 'simplify', label: 'Simplify', icon: <Lightbulb size={14} />, prompt: 'Simplify the language for a general audience', category: 'transform' },
  { id: 'formal', label: 'Make Formal', icon: <Check size={14} />, prompt: 'Make the tone more formal and professional', category: 'transform' },
  { id: 'casual', label: 'Make Casual', icon: <MessageSquare size={14} />, prompt: 'Make the tone more casual and friendly', category: 'transform' },
  { id: 'bullets', label: 'Convert to Bullets', icon: <Zap size={14} />, prompt: 'Convert to bullet points', category: 'format' },
  { id: 'heading', label: 'Add Heading', icon: <Bold size={14} />, prompt: 'Add a descriptive heading', category: 'format' },
];

const blockTypeOptions = [
  { value: 'heading', label: 'Heading', icon: <Bold size={14} /> },
  { value: 'text', label: 'Paragraph', icon: <Edit3 size={14} /> },
  { value: 'bulleted-list', label: 'Bullet List', icon: <Zap size={14} /> },
  { value: 'numbered-list', label: 'Numbered List', icon: <Zap size={14} /> },
  { value: 'quote', label: 'Quote', icon: <MessageSquare size={14} /> },
  { value: 'callout', label: 'Callout', icon: <AlertCircle size={14} /> },
  { value: 'code', label: 'Code Block', icon: <Code size={14} /> },
  { value: 'image', label: 'Image', icon: <ImageIcon size={14} /> },
  { value: 'chart', label: 'Chart', icon: <BarChart3 size={14} /> },
];

export const AIEditingPanel: React.FC<AIEditingPanelProps> = ({
  isOpen,
  onClose,
  selectedCard,
  selectedBlock,
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; timestamp: Date }>>([]);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [showBlockTypes, setShowBlockTypes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  
  const { updateBlock, addBlock } = useDeckStore();

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setError(null);

    setMessages(prev => [...prev, { role: 'user', content: userMessage, timestamp: new Date() }]);

    if (!selectedCard) {
      setError('Please select a card to edit');
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.ai.editCard(selectedCard.id, {
        instruction: userMessage,
        cardContent: selectedCard.blocks?.map(b => b.content).join('\n') || '',
      });

      const assistantMessage = response.content || response.result || JSON.stringify(response);
      
      setMessages(prev => [...prev, { role: 'assistant', content: assistantMessage, timestamp: new Date() }]);

      if (selectedBlock) {
        updateBlock(selectedCard.id, selectedBlock.id, { content: assistantMessage });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get AI response');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = async (action: QuickAction) => {
    if (!selectedCard || !selectedBlock || isLoading) return;

    setInput(action.prompt);
    setShowQuickActions(false);

    setMessages(prev => [...prev, { role: 'user', content: action.prompt, timestamp: new Date() }]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.ai.editBlock(selectedCard.id, selectedBlock.id, {
        instruction: action.prompt,
        currentContent: selectedBlock.content || '',
      });

      const result = response.content || response.result || JSON.stringify(response);
      
      setMessages(prev => [...prev, { role: 'assistant', content: result, timestamp: new Date() }]);

      updateBlock(selectedCard.id, selectedBlock.id, { content: result });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply action');
    } finally {
      setIsLoading(false);
      setInput('');
    }
  };

  const handleGenerateBlock = async (blockType: string) => {
    if (!selectedCard || isLoading) return;

    setShowBlockTypes(false);
    const prompt = `Generate a ${blockType} block content`;
    
    setMessages(prev => [...prev, { role: 'user', content: prompt, timestamp: new Date() }]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.ai.generateBlock(selectedCard.id, {
        blockType,
        context: selectedCard.blocks?.map(b => b.content).join('\n') || '',
        prompt,
      });

      const result = response.content || response.result || JSON.stringify(response);
      
      setMessages(prev => [...prev, { role: 'assistant', content: result, timestamp: new Date() }]);

      const newBlock: Block = {
        id: `block-${Date.now()}`,
        type: blockType as any,
        content: result,
        properties: {},
        style: {},
        order: selectedCard.blocks?.length || 0,
      };

      addBlock(selectedCard.id, newBlock);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate block');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const handleClearChat = () => {
    setMessages([]);
    setError(null);
  };

  if (!isOpen) return null;

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <div className="ai-panel-title">
          <Sparkles size={16} />
          <span>AI Editing</span>
        </div>
        <div className="ai-panel-actions">
          <button
            className="ai-panel-action"
            onClick={handleClearChat}
            title="Clear chat"
          >
            <Trash2 size={14} />
          </button>
          <button className="ai-panel-action" onClick={onClose} title="Close">
            <X size={14} />
          </button>
        </div>
      </div>

      {!selectedCard && (
        <div className="ai-panel-empty">
          <Sparkles size={24} />
          <p>Select a card to start AI editing</p>
        </div>
      )}

      {selectedCard && (
        <>
          <div className="ai-panel-context">
            <div className="ai-context-card">
              <span className="ai-context-label">Editing Card:</span>
              <span className="ai-context-value">{selectedCard.title || 'Untitled Card'}</span>
            </div>
            {selectedBlock && (
              <div className="ai-context-block">
                <span className="ai-context-label">Selected Block:</span>
                <span className="ai-context-value">{selectedBlock.type}</span>
              </div>
            )}
          </div>

          <div className="ai-panel-messages">
            {messages.length === 0 && (
              <div className="ai-panel-welcome">
                <Sparkles size={24} />
                <p>Ask me to help with your content</p>
                <div className="ai-panel-suggestions">
                  <button onClick={() => setInput('Improve this text')}>
                    Improve writing
                  </button>
                  <button onClick={() => setInput('Make it shorter')}>
                    Make it shorter
                  </button>
                  <button onClick={() => setInput('Add more detail')}>
                    Add more detail
                  </button>
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div key={index} className={`ai-message ${message.role}`}>
                <div className="ai-message-header">
                  <span className="ai-message-role">
                    {message.role === 'user' ? 'You' : 'AI'}
                  </span>
                  <span className="ai-message-time">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <div className="ai-message-content">
                  {message.content}
                </div>
                <div className="ai-message-actions">
                  <button
                    onClick={() => handleCopyMessage(message.content)}
                    title="Copy"
                  >
                    <Copy size={12} />
                  </button>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="ai-message assistant loading">
                <div className="ai-message-header">
                  <span className="ai-message-role">AI</span>
                </div>
                <div className="ai-message-content">
                  <Loader2 size={16} className="spin" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}

            {error && (
              <div className="ai-message error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="ai-panel-tools">
            <div className="ai-tools-section">
              <button
                className="ai-tools-toggle"
                onClick={() => setShowQuickActions(!showQuickActions)}
              >
                <Zap size={14} />
                Quick Actions
                {showQuickActions ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {showQuickActions && (
                <div className="ai-quick-actions">
                  {quickActions.map(action => (
                    <button
                      key={action.id}
                      className="ai-quick-action"
                      onClick={() => handleQuickAction(action)}
                      disabled={!selectedBlock || isLoading}
                    >
                      {action.icon}
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="ai-tools-section">
              <button
                className="ai-tools-toggle"
                onClick={() => setShowBlockTypes(!showBlockTypes)}
              >
                <Plus size={14} />
                Generate Block
                {showBlockTypes ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {showBlockTypes && (
                <div className="ai-block-types">
                  {blockTypeOptions.map(option => (
                    <button
                      key={option.value}
                      className="ai-block-type"
                      onClick={() => handleGenerateBlock(option.value)}
                      disabled={isLoading}
                    >
                      {option.icon}
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="ai-panel-input">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask AI to help edit your content..."
              rows={2}
              disabled={isLoading}
            />
            <div className="ai-panel-input-actions">
              <button
                className="ai-send-btn"
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
              >
                {isLoading ? (
                  <Loader2 size={16} className="spin" />
                ) : (
                  <Send size={16} />
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AIEditingPanel;
