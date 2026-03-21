import { useEffect, useRef } from 'react';
import { useCollaborationStore } from '../../stores/collaborationStore';

interface CursorPresenceProps {
  cardId: string;
  containerRef: React.RefObject<HTMLElement>;
}

export function CursorPresence({ cardId, containerRef }: CursorPresenceProps) {
  const { activeUsers, updateLocalCursor } = useCollaborationStore();
  const rafRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;

      const now = Date.now();
      if (now - lastUpdateRef.current > 50) {
        updateLocalCursor({ cardId, x, y });
        lastUpdateRef.current = now;
      }
    };

    container.addEventListener('mousemove', handleMouseMove);

    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [cardId, containerRef, updateLocalCursor]);

  const usersOnCard = Array.from(activeUsers.values()).filter(
    (user) => user.cursor?.cardId === cardId
  );

  if (usersOnCard.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {usersOnCard.map((user) => (
        user.cursor && (
          <div
            key={user.id}
            className="absolute transition-all duration-75 ease-out"
            style={{
              left: `${user.cursor.x}%`,
              top: `${user.cursor.y}%`,
              transform: 'translate(-2px, -2px)',
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill={user.color}
              className="drop-shadow-md"
            >
              <path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 01.35-.15h6.87c.48 0 .72-.58.38-.92L6.35 2.85a.5.5 0 00-.85.36z" />
            </svg>
            <span
              className="absolute left-5 top-5 px-2 py-0.5 text-xs font-medium text-white rounded whitespace-nowrap"
              style={{ backgroundColor: user.color }}
            >
              {user.name.split(' ')[0]}
            </span>
          </div>
        )
      ))}
    </div>
  );
}

interface PresenceIndicatorProps {
  deckId: string;
}

export function PresenceIndicator({ deckId }: PresenceIndicatorProps) {
  const { isConnected, isConnecting, activeUsers } = useCollaborationStore();

  return (
    <div className="flex items-center gap-2 text-sm">
      <div
        className={`w-2 h-2 rounded-full ${
          isConnecting
            ? 'bg-yellow-500 animate-pulse'
            : isConnected
            ? 'bg-green-500'
            : 'bg-gray-400'
        }`}
      />
      <span className="text-gray-600 dark:text-gray-400">
        {isConnecting
          ? 'Connecting...'
          : isConnected
          ? `${activeUsers.size} editing`
          : 'Offline'}
      </span>
    </div>
  );
}
