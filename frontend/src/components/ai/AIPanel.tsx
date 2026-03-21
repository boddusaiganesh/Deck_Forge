import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Loader2,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit3,
  MessageSquare,
  Wand2,
  Lightbulb,
  Translate,
  Summarize,
  Expand,
  Shorten,
} from 'lucide-react';
import { api } from '../../services/api';
import { cn } from '../../utils';

interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  action?: string;
}

interface AIPanelProps {
  isOpen?: boolean;
  onClose?: () => void;
  cardContent?: string;
  blockContent?: string;
  onApply?: (content: string) => void;
}

const QUICK_ACTIONS = [
  { id: 'improve', label: 'Improve writing', icon: <Wand2 size={14} /> },
  { id: 'shorten', label: 'Make shorter', icon: <Shorten size={14} /> },
  { id: 'expand', label: 'Expand more', icon: <Expand size={14} /> },
  { id: 'summarize', label: 'Summarize', icon: <Summarize size={14} /> },
  { id: 'translate', label: 'Translate', icon: <Translate size={14} /> },
];

export const AIPanel: React.FC<AIPanelProps> = ({
  isOpen = true,
  onClose,
  cardContent = '',
  blockContent = '',
  onApply,
}) => {
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: AIMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const context = blockContent || cardContent;
      const response = await api.aiEdit({
        instruction: input,
        currentContent: context,
        cardContent: cardContent,
      });

      const assistantMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.content || response.text || 'Generated content here',
        timestamp: new Date(),
        action: input,
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = async (action: string) => {
    const context = blockContent || cardContent;
    if (!context) return;

    const actionLabels: Record<string, string> = {
      improve: 'Improve this text',
      shorten: 'Make this shorter',
      expand: 'Expand on this topic',
      summarize: 'Summarize this text',
      translate: 'Translate to Spanish',
    };

    setInput(actionLabels[action] || action);
  };

  const handleCopy = async (content: string, id: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleApply = (content: string) => {
    onApply?.(content);
  };

  const handleClear = () => {
    setMessages([]);
  };

  if (!isOpen) return null;

  return (
    <div className={cn('ai-panel', !isExpanded && 'collapsed')}>
      <div className="ai-panel-header">
        <div className="header-left">
          <Sparkles size={18} />
          <h3>AI Assistant</h3>
        </div>
        <div className="header-actions">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Collapse' : 'Expand'}
            type="button"
          >
            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <button onClick={onClose} type="button">
            <X size={16} />
          </button>
        </div>
      </div>

      {isExpanded && (
        <>
          <div className="ai-quick-actions">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.id}
                className="quick-action-btn"
                onClick={() => handleQuickAction(action.id)}
                disabled={!cardContent && !blockContent}
                type="button"
              >
                {action.icon}
                <span>{action.label}</span>
              </button>
            ))}
          </div>

          <div className="ai-messages">
            {messages.length === 0 ? (
              <div className="ai-empty-state">
                <MessageSquare size={32} />
                <p>Ask me anything about your presentation</p>
                <div className="example-prompts">
                  <button
                    onClick={() => setInput('Suggest a better title for this slide')}
                    type="button"
                  >
                    "Suggest a better title"
                  </button>
                  <button
                    onClick={() => setInput('Add more details to this point')}
                    type="button"
                  >
                    "Add more details"
                  </button>
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className={cn('ai-message', msg.role)}>
                  <div className="message-header">
                    <span className="message-role">
                      {msg.role === 'user' ? 'You' : 'AI'}
                    </span>
                    <span className="message-time">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="message-content">
                    {msg.content}
                  </div>
                  {msg.role === 'assistant' && (
                    <div className="message-actions">
                      <button
                        onClick={() => handleCopy(msg.content, msg.id)}
                        title="Copy"
                        type="button"
                      >
                        {copiedId === msg.id ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                      <button
                        onClick={() => handleApply(msg.content)}
                        title="Apply to slide"
                        type="button"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => {
                          setInput(msg.content);
                        }}
                        title="Edit"
                        type="button"
                      >
                        <RefreshCw size={14} />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
            {isLoading && (
              <div className="ai-message assistant loading">
                <div className="message-header">
                  <span className="message-role">AI</span>
                </div>
                <div className="message-content">
                  <Loader2 size={16} className="spinner" />
                  <span>Generating...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="ai-input-container">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask AI to help with your presentation..."
              rows={2}
              disabled={isLoading}
            />
            <div className="input-actions">
              {messages.length > 0 && (
                <button
                  onClick={handleClear}
                  className="clear-btn"
                  title="Clear chat"
                  type="button"
                >
                  <Trash2 size={14} />
                </button>
              )}
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="send-btn"
                type="button"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AIPanel;
