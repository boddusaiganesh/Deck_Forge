import { useCollaborationStore } from '../../stores/collaborationStore';
import { Avatar } from '../common/Avatar';

interface UserAvatarsProps {
  maxVisible?: number;
  showNames?: boolean;
}

export function UserAvatars({ maxVisible = 5, showNames = false }: UserAvatarsProps) {
  const { activeUsers, collaborators } = useCollaborationStore();

  const users = Array.from(activeUsers.values());
  const visibleUsers = users.slice(0, maxVisible);
  const remainingCount = users.length - maxVisible;

  if (users.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2">
        {visibleUsers.map((user) => (
          <div
            key={user.id}
            className="relative"
            title={user.name}
          >
            <Avatar
              name={user.name}
              avatarUrl={user.avatar}
              size="sm"
              className="ring-2 ring-white dark:ring-gray-900"
            />
            <span
              className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-white dark:ring-gray-900"
              style={{ backgroundColor: user.color }}
            />
          </div>
        ))}
        {remainingCount > 0 && (
          <div
            className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 text-xs font-medium text-gray-600 dark:text-gray-300 ring-2 ring-white dark:ring-gray-900"
          >
            +{remainingCount}
          </div>
        )}
      </div>
      {showNames && (
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {users.length === 1 ? (
            <span>{users[0].name} is editing</span>
          ) : (
            <span>{users.length} people editing</span>
          )}
        </div>
      )}
    </div>
  );
}

export function CollaboratorList() {
  const { collaborators, removeCollaborator, updateCollaboratorRole, currentUserRole } = useCollaborationStore();

  const isOwner = currentUserRole === 'owner';

  return (
    <div className="space-y-2">
      {collaborators.map((collaborator) => (
        <div
          key={collaborator.id}
          className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800"
        >
          <div className="flex items-center gap-3">
            <Avatar
              name={collaborator.user?.name || 'User'}
              avatarUrl={collaborator.user?.avatar_url}
              size="sm"
            />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {collaborator.user?.name || 'Unknown User'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {collaborator.user?.email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isOwner ? (
              <select
                value={collaborator.role}
                onChange={(e) => updateCollaboratorRole(collaborator.id, e.target.value as 'viewer' | 'editor' | 'admin')}
                className="px-2 py-1 text-sm rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            ) : (
              <span className="px-2 py-1 text-xs rounded bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400">
                {collaborator.role}
              </span>
            )}
            {isOwner && collaborator.role !== 'owner' && (
              <button
                onClick={() => removeCollaborator(collaborator.id)}
                className="p-1 text-gray-400 hover:text-red-500"
                title="Remove collaborator"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
