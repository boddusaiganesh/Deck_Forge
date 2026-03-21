import { useState, useEffect } from 'react';
import { commentsApi, type Comment } from '../../services/comments';
import { Avatar } from '../common/Avatar';
import { useAuthStore } from '../../stores/authStore';
import { Toast } from '../common/Toast';

interface CommentThreadProps {
  deckId: string;
  cardId?: string;
  onClose?: () => void;
}

export function CommentThread({ deckId, cardId, onClose }: CommentThreadProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const { user } = useAuthStore();

  useEffect(() => {
    loadComments();
  }, [deckId, cardId]);

  const loadComments = async () => {
    try {
      const data = await commentsApi.list(deckId);
      const filtered = cardId ? data.filter(c => c.card_id === cardId) : data;
      setComments(filtered);
    } catch (e) {
      Toast.error('Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent, parentId?: string) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const comment = await commentsApi.create(deckId, {
        card_id: cardId,
        content: newComment,
        parent_id: parentId,
      });
      setComments([...comments, comment]);
      setNewComment('');
      setReplyingTo(null);
      Toast.success('Comment added');
    } catch (e) {
      Toast.error('Failed to add comment');
    }
  };

  const handleResolve = async (commentId: string) => {
    try {
      const updated = await commentsApi.resolve(commentId);
      setComments(comments.map(c => c.id === commentId ? updated : c));
      Toast.success('Comment resolved');
    } catch (e) {
      Toast.error('Failed to resolve comment');
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await commentsApi.delete(commentId);
      setComments(comments.filter(c => c.id !== commentId));
      Toast.success('Comment deleted');
    } catch (e) {
      Toast.error('Failed to delete comment');
    }
  };

  const groupComments = (comments: Comment[]) => {
    const rootComments = comments.filter(c => !c.parent_id);
    return rootComments.map(root => ({
      ...root,
      replies: comments.filter(c => c.parent_id === root.id),
    }));
  };

  const groupedComments = groupComments(comments);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          Comments {cardId && <span className="text-gray-500">(Card)</span>}
        </h3>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="text-center text-gray-500 py-8">Loading...</div>
        ) : groupedComments.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            No comments yet. Start the conversation!
          </div>
        ) : (
          groupedComments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUserId={user?.id}
              onReply={() => setReplyingTo(comment.id)}
              onResolve={() => handleResolve(comment.id)}
              onDelete={() => handleDelete(comment.id)}
              onSubmitReply={(e) => handleSubmit(e, comment.id)}
              replyingTo={replyingTo}
              setNewComment={setNewComment}
            />
          ))
        )}
      </div>

      {replyingTo === null && (
        <form onSubmit={(e) => handleSubmit(e)} className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex gap-3">
            <Avatar name={user?.name || 'User'} size="sm" />
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
              />
              <div className="flex justify-end mt-2">
                <button
                  type="submit"
                  disabled={!newComment.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Comment
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

interface CommentItemProps {
  comment: Comment & { replies?: Comment[] };
  currentUserId?: string;
  onReply: () => void;
  onResolve: () => void;
  onDelete: () => void;
  onSubmitReply: (e: React.FormEvent) => void;
  replyingTo: string | null;
  setNewComment: (value: string) => void;
  depth?: number;
}

function CommentItem({
  comment,
  currentUserId,
  onReply,
  onResolve,
  onDelete,
  onSubmitReply,
  replyingTo,
  setNewComment,
  depth = 0,
}: CommentItemProps) {
  const [showReplies, setShowReplies] = useState(true);

  return (
    <div className={`${depth > 0 ? 'ml-8 border-l-2 border-gray-200 dark:border-gray-700 pl-4' : ''}`}>
      <div className="flex gap-3">
        <Avatar name={comment.user?.name || 'User'} avatarUrl={comment.user?.avatar_url} size="sm" />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900 dark:text-white text-sm">
              {comment.user?.name || 'Unknown User'}
            </span>
            <span className="text-xs text-gray-500">
              {formatTime(comment.created_at)}
            </span>
            {comment.resolved && (
              <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded">
                Resolved
              </span>
            )}
          </div>
          <p className="text-gray-700 dark:text-gray-300 mt-1 text-sm">
            {comment.content}
          </p>
          <div className="flex items-center gap-4 mt-2">
            <button
              onClick={onReply}
              className="text-xs text-gray-500 hover:text-blue-600 dark:hover:text-blue-400"
            >
              Reply
            </button>
            {!comment.resolved && (
              <button
                onClick={onResolve}
                className="text-xs text-gray-500 hover:text-green-600 dark:hover:text-green-400"
              >
                Resolve
              </button>
            )}
            {currentUserId === comment.user_id && (
              <button
                onClick={onDelete}
                className="text-xs text-gray-500 hover:text-red-600 dark:hover:text-red-400"
              >
                Delete
              </button>
            )}
          </div>

          {replyingTo === comment.id && (
            <form onSubmit={onSubmitReply} className="mt-3">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a reply..."
                className="w-full px-3 py-2 text-sm rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              <div className="flex gap-2 mt-2">
                <button
                  type="submit"
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Reply
                </button>
                <button
                  type="button"
                  onClick={() => setNewComment('')}
                  className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {comment.replies && comment.replies.length > 0 && (
            <>
              <button
                onClick={() => setShowReplies(!showReplies)}
                className="text-xs text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 mt-2"
              >
                {showReplies ? 'Hide' : 'Show'} {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
              </button>
              {showReplies && (
                <div className="mt-3 space-y-3">
                  {comment.replies.map((reply) => (
                    <CommentItem
                      key={reply.id}
                      comment={reply}
                      currentUserId={currentUserId}
                      onReply={() => {}}
                      onResolve={() => {}}
                      onDelete={() => {}}
                      onSubmitReply={() => {}}
                      replyingTo={replyingTo}
                      setNewComment={setNewComment}
                      depth={depth + 1}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}
