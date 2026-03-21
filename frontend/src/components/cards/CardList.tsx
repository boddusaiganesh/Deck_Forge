import React, { useState, useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
  UniqueIdentifier,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical,
  Plus,
  Trash2,
  Copy,
  MoreHorizontal,
  ChevronDown,
  ChevronRight,
  Type,
  Image,
  Eye,
  Sparkles,
  Settings,
  Loader2,
} from 'lucide-react';
import { Card } from '../../types';
import { useDeckStore } from '../../stores/deckStore';
import { api } from '../../services/api';

interface CardListProps {
  cards: Card[];
  onReorder?: (cards: Card[]) => void;
  onCardSelect?: (cardId: string) => void;
  selectedCardId?: string;
}

interface SortableCardProps {
  card: Card;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onAddBelow: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

const SortableCard: React.FC<SortableCardProps> = ({
  card,
  isSelected,
  onSelect,
  onDelete,
  onDuplicate,
  onAddBelow,
  onMoveUp,
  onMoveDown,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getBlockPreview = (card: Card) => {
    if (!card.blocks || card.blocks.length === 0) {
      return 'Empty card';
    }
    const firstBlock = card.blocks[0];
    switch (firstBlock.type) {
      case 'heading':
        return firstBlock.content || 'Heading';
      case 'text':
        return firstBlock.content?.substring(0, 50) + (firstBlock.content?.length > 50 ? '...' : '') || 'Text';
      case 'image':
        return 'Image';
      case 'chart':
        return 'Chart';
      default:
        return card.title || 'Card';
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`sortable-card ${isSelected ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`}
      onClick={onSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="card-drag-handle" {...attributes} {...listeners}>
        <GripVertical size={14} />
      </div>

      <div className="card-content">
        <div className="card-header">
          <button
            className="card-expand-btn"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
          <input
            type="text"
            value={card.title || ''}
            onChange={(e) => {
              e.stopPropagation();
              useDeckStore.getState().updateCard(card.id, { title: e.target.value });
            }}
            onClick={(e) => e.stopPropagation()}
            className="card-title-input"
            placeholder="Card title..."
          />
        </div>

        <div className="card-preview">
          {getBlockPreview(card)}
        </div>

        {isExpanded && card.blocks && (
          <div className="card-blocks-preview">
            {card.blocks.slice(0, 3).map((block, index) => (
              <div key={block.id || index} className="block-preview-item">
                <span className="block-type-icon">
                  {block.type === 'heading' && <Type size={12} />}
                  {block.type === 'text' && <Type size={12} />}
                  {block.type === 'image' && <Image size={12} />}
                  {block.type === 'chart' && <Sparkles size={12} />}
                  {block.type === 'code' && <Sparkles size={12} />}
                  {!['heading', 'text', 'image', 'chart', 'code'].includes(block.type) && <Type size={12} />}
                </span>
                <span className="block-preview-text">
                  {block.content?.substring(0, 30) || block.type}
                </span>
              </div>
            ))}
            {card.blocks.length > 3 && (
              <div className="block-preview-more">
                +{card.blocks.length - 3} more blocks
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card-actions">
        <button
          className="card-action-btn"
          onClick={(e) => {
            e.stopPropagation();
            onAddBelow();
          }}
          title="Add card below"
        >
          <Plus size={14} />
        </button>
        <button
          className="card-action-btn"
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          title="Duplicate card"
        >
          <Copy size={14} />
        </button>
        <div className="card-action-menu-wrapper">
          <button
            className="card-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            title="More actions"
          >
            <MoreHorizontal size={14} />
          </button>
          {showMenu && (
            <div className="card-action-menu">
              <button onClick={(e) => { e.stopPropagation(); onMoveUp(); setShowMenu(false); }}>
                Move Up
              </button>
              <button onClick={(e) => { e.stopPropagation(); onMoveDown(); setShowMenu(false); }}>
                Move Down
              </button>
              <button onClick={(e) => { e.stopPropagation(); setShowMenu(false); }} className="danger">
                <Trash2 size={14} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CardItem: React.FC<SortableCardProps> = (props) => {
  return <SortableCard {...props} />;
};

export const CardList: React.FC<CardListProps> = ({
  cards,
  onReorder,
  onCardSelect,
  selectedCardId,
}) => {
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [isReordering, setIsReordering] = useState(false);

  const { addCard, deleteCard, duplicateCard, updateCard, moveCard } = useDeckStore();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = cards.findIndex((card) => card.id === active.id);
      const newIndex = cards.findIndex((card) => card.id === over.id);

      const newCards = arrayMove(cards, oldIndex, newIndex);
      onReorder?.(newCards);

      moveCard(active.id as string, newIndex);
    }

    setActiveId(null);
  };

  const handleAddCard = useCallback(() => {
    addCard({
      title: 'New Card',
      blocks: [
        {
          id: `block-${Date.now()}`,
          type: 'heading',
          content: '',
          properties: { level: 1 },
        },
      ],
    });
  }, [addCard]);

  const handleAddCardBelow = useCallback((afterCardId: string) => {
    const afterIndex = cards.findIndex((c) => c.id === afterCardId);
    addCard(
      {
        title: 'New Card',
        blocks: [
          {
            id: `block-${Date.now()}`,
            type: 'heading',
            content: '',
            properties: { level: 1 },
          },
        ],
      },
      afterIndex + 1
    );
  }, [cards, addCard]);

  const handleDuplicateCard = useCallback((cardId: string) => {
    const cardToDuplicate = cards.find((c) => c.id === cardId);
    if (cardToDuplicate) {
      const index = cards.findIndex((c) => c.id === cardId);
      duplicateCard(cardId);
    }
  }, [cards, duplicateCard]);

  const handleDeleteCard = useCallback((cardId: string) => {
    if (cards.length > 1) {
      deleteCard(cardId);
    }
  }, [cards.length, deleteCard]);

  const handleMoveUp = useCallback((cardId: string) => {
    const index = cards.findIndex((c) => c.id === cardId);
    if (index > 0) {
      moveCard(cardId, index - 1);
    }
  }, [cards, moveCard]);

  const handleMoveDown = useCallback((cardId: string) => {
    const index = cards.findIndex((c) => c.id === cardId);
    if (index < cards.length - 1) {
      moveCard(cardId, index + 1);
    }
  }, [cards, moveCard]);

  const activeCard = activeId ? cards.find((card) => card.id === activeId) : null;

  return (
    <div className="card-list-container">
      <div className="card-list-header">
        <h3>
          <Sparkles size={16} />
          Cards ({cards.length})
        </h3>
        <button className="add-card-btn" onClick={handleAddCard}>
          <Plus size={14} />
          Add Card
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          <div className="card-list">
            {cards.map((card) => (
              <CardItem
                key={card.id}
                card={card}
                isSelected={selectedCardId === card.id}
                onSelect={() => onCardSelect?.(card.id)}
                onDelete={() => handleDeleteCard(card.id)}
                onDuplicate={() => handleDuplicateCard(card.id)}
                onAddBelow={() => handleAddCardBelow(card.id)}
                onMoveUp={() => handleMoveUp(card.id)}
                onMoveDown={() => handleMoveDown(card.id)}
              />
            ))}
          </div>
        </SortableContext>

        <DragOverlay>
          {activeCard ? (
            <div className="card-drag-overlay">
              <GripVertical size={14} />
              <span>{activeCard.title || 'Card'}</span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {cards.length === 0 && (
        <div className="card-list-empty">
          <Sparkles size={32} />
          <p>No cards yet</p>
          <button onClick={handleAddCard}>
            <Plus size={14} />
            Add your first card
          </button>
        </div>
      )}
    </div>
  );
};

export default CardList;
