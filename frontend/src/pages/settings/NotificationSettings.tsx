import React, { useState } from 'react';
import {
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  Check,
  AlertCircle,
} from 'lucide-react';
import { Button } from '../common';
import { cn } from '../../utils';

interface NotificationSettingsProps {
  onSave?: () => void;
}

interface NotificationPreference {
  id: string;
  label: string;
  description: string;
  email: boolean;
  push: boolean;
  inApp: boolean;
}

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  onSave,
}) => {
  const [preferences, setPreferences] = useState<NotificationPreference[]>([
    {
      id: 'comments',
      label: 'Comments',
      description: 'When someone comments on your presentation',
      email: true,
      push: true,
      inApp: true,
    },
    {
      id: 'mentions',
      label: 'Mentions',
      description: 'When someone mentions you in a comment',
      email: true,
      push: true,
      inApp: true,
    },
    {
      id: 'collaborators',
      label: 'Collaborator Updates',
      description: 'When collaborators make changes',
      email: false,
      push: true,
      inApp: true,
    },
    {
      id: 'exports',
      label: 'Export Complete',
      description: 'When your export is ready to download',
      email: true,
      push: true,
      inApp: true,
    },
    {
      id: 'generations',
      label: 'Generation Complete',
      description: 'When AI generation is finished',
      email: true,
      push: true,
      inApp: true,
    },
    {
      id: 'team',
      label: 'Team Invitations',
      description: 'When you receive a team invitation',
      email: true,
      push: true,
      inApp: true,
    },
    {
      id: 'billing',
      label: 'Billing & Payments',
      description: 'Payment receipts and subscription updates',
      email: true,
      push: false,
      inApp: true,
    },
    {
      id: 'tips',
      label: 'Tips & Tutorials',
      description: 'Helpful tips and tutorial videos',
      email: false,
      push: false,
      inApp: true,
    },
  ]);

  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleToggle = (id: string, channel: 'email' | 'push' | 'inApp') => {
    setPreferences(prev =>
      prev.map(pref =>
        pref.id === id ? { ...pref, [channel]: !pref[channel] } : pref
      )
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSaving(false);
    setSaved(true);
    onSave?.();
    setTimeout(() => setSaved(false), 3000);
  };

  const channels = [
    { key: 'email' as const, label: 'Email', icon: Mail },
    { key: 'push' as const, label: 'Push', icon: Smartphone },
    { key: 'inApp' as const, label: 'In-App', icon: MessageSquare },
  ];

  return (
    <div className="settings-section">
      <div className="section-header">
        <Bell size={20} />
        <h2>Notification Preferences</h2>
      </div>

      <div className="notification-settings">
        <div className="notification-header">
          <div className="notification-label">Notification Type</div>
          <div className="notification-channels">
            {channels.map(channel => (
              <div key={channel.key} className="channel-header">
                <channel.icon size={14} />
                <span>{channel.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="notification-list">
          {preferences.map(pref => (
            <div key={pref.id} className="notification-row">
              <div className="notification-info">
                <h4>{pref.label}</h4>
                <p>{pref.description}</p>
              </div>
              <div className="notification-toggles">
                {channels.map(channel => (
                  <button
                    key={channel.key}
                    className={cn('toggle-btn', pref[channel.key] && 'active')}
                    onClick={() => handleToggle(pref.id, channel.key)}
                    title={channel.label}
                    type="button"
                  >
                    {pref[channel.key] ? <Check size={16} /> : <AlertCircle size={16} />}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="form-actions">
          <Button
            onClick={handleSave}
            variant="primary"
            loading={isSaving}
          >
            {saved ? (
              <>
                <Check size={16} />
                Saved!
              </>
            ) : (
              'Save Preferences'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
