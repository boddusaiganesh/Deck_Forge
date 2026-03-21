import React, { useState } from 'react';
import {
  Link2,
  Copy,
  Check,
  Eye,
  Globe,
  Lock,
  Users,
  Mail,
  ExternalLink,
  QrCode,
} from 'lucide-react';
import { Button, Input } from '../common';
import { cn } from '../../utils';

interface ShareModalProps {
  deck: {
    id: string;
    title: string;
    sharing?: {
      is_public?: boolean;
      share_id?: string;
      password?: string;
      allow_duplication?: boolean;
      allow_comments?: boolean;
    };
  } | null;
  onClose: () => void;
  onShare: (config: ShareConfig) => void;
}

interface ShareConfig {
  is_public: boolean;
  password?: string;
  allow_duplication?: boolean;
  allow_comments?: boolean;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  deck,
  onClose,
  onShare,
}) => {
  const [activeTab, setActiveTab] = useState<'link' | 'embed' | 'team'>('link');
  const [isPublic, setIsPublic] = useState(deck?.sharing?.is_public || false);
  const [hasPassword, setHasPassword] = useState(!!deck?.sharing?.password);
  const [password, setPassword] = useState(deck?.sharing?.password || '');
  const [allowDuplication, setAllowDuplication] = useState(deck?.sharing?.allow_duplication || false);
  const [allowComments, setAllowComments] = useState(deck?.sharing?.allow_comments || false);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState('');
  const [emailRole, setEmailRole] = useState<'editor' | 'viewer'>('viewer');

  if (!deck) return null;

  const shareUrl = `${window.location.origin}/view/${deck.sharing?.share_id || deck.id}`;
  const embedCode = `<iframe src="${shareUrl}/embed" width="100%" height="500" frameborder="0"></iframe>`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInvite = () => {
    console.log('Invite:', email, emailRole);
    setEmail('');
  };

  const handleSave = () => {
    onShare({
      is_public: isPublic,
      password: hasPassword ? password : undefined,
      allow_duplication: allowDuplication,
      allow_comments: allowComments,
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="share-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Share "{deck.title}"</h2>
          <button onClick={onClose} className="close-btn" type="button">&times;</button>
        </div>

        <div className="share-tabs">
          <button
            className={cn('share-tab', activeTab === 'link' && 'active')}
            onClick={() => setActiveTab('link')}
            type="button"
          >
            <Link2 size={16} />
            Link
          </button>
          <button
            className={cn('share-tab', activeTab === 'embed' && 'active')}
            onClick={() => setActiveTab('embed')}
            type="button"
          >
            <Code size={16} />
            Embed
          </button>
          <button
            className={cn('share-tab', activeTab === 'team' && 'active')}
            onClick={() => setActiveTab('team')}
            type="button"
          >
            <Users size={16} />
            Team
          </button>
        </div>

        <div className="share-content">
          {activeTab === 'link' && (
            <div className="link-tab">
              <div className="link-preview">
                <Globe size={20} />
                <div className="link-info">
                  <span className="link-url">{shareUrl}</span>
                  <span className="link-status">
                    {isPublic ? 'Public' : 'Restricted'}
                  </span>
                </div>
                <button onClick={handleCopyLink} className="copy-btn" type="button">
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>

              <div className="share-options">
                <label className="share-option">
                  <input
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                  />
                  <div className="option-content">
                    <Globe size={16} />
                    <div>
                      <span className="option-label">Make link public</span>
                      <span className="option-description">
                        Anyone with the link can view
                      </span>
                    </div>
                  </div>
                </label>

                <label className="share-option">
                  <input
                    type="checkbox"
                    checked={hasPassword}
                    onChange={(e) => setHasPassword(e.target.checked)}
                  />
                  <div className="option-content">
                    <Lock size={16} />
                    <div>
                      <span className="option-label">Require password</span>
                      <span className="option-description">
                        Viewers need password to access
                      </span>
                    </div>
                  </div>
                </label>

                {hasPassword && (
                  <div className="password-input">
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                    />
                  </div>
                )}

                <label className="share-option">
                  <input
                    type="checkbox"
                    checked={allowDuplication}
                    onChange={(e) => setAllowDuplication(e.target.checked)}
                  />
                  <div className="option-content">
                    <Copy size={16} />
                    <div>
                      <span className="option-label">Allow copying</span>
                      <span className="option-description">
                        Viewers can duplicate this presentation
                      </span>
                    </div>
                  </div>
                </label>

                <label className="share-option">
                  <input
                    type="checkbox"
                    checked={allowComments}
                    onChange={(e) => setAllowComments(e.target.checked)}
                  />
                  <div className="option-content">
                    <Mail size={16} />
                    <div>
                      <span className="option-label">Allow comments</span>
                      <span className="option-description">
                        Viewers can leave comments
                      </span>
                    </div>
                  </div>
                </label>
              </div>
            </div>
          )}

          {activeTab === 'embed' && (
            <div className="embed-tab">
              <p className="embed-description">
                Embed this presentation on your website or blog.
              </p>
              <div className="embed-preview">
                <code>{embedCode}</code>
                <button onClick={handleCopyEmbed} className="copy-btn" type="button">
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
              <div className="embed-options">
                <label>
                  <span>Width</span>
                  <input type="number" defaultValue={100} min={50} max={200} />%
                </label>
                <label>
                  <span>Height</span>
                  <input type="number" defaultValue={500} min={200} max={1000} />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'team' && (
            <div className="team-tab">
              <div className="invite-form">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                />
                <select
                  value={emailRole}
                  onChange={(e) => setEmailRole(e.target.value as 'editor' | 'viewer')}
                >
                  <option value="viewer">Can view</option>
                  <option value="editor">Can edit</option>
                </select>
                <Button onClick={handleInvite} variant="primary">
                  Invite
                </Button>
              </div>

              <div className="team-members">
                <h4>Team Members</h4>
                <div className="member-item owner">
                  <div className="member-avatar">YO</div>
                  <div className="member-info">
                    <span className="member-name">Your Name</span>
                    <span className="member-email">you@example.com</span>
                  </div>
                  <span className="member-role">Owner</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
