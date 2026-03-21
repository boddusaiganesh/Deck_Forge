import React, { useState } from 'react';
import {
  User,
  Mail,
  Lock,
  Bell,
  Shield,
  CreditCard,
  Key,
  Eye,
  EyeOff,
  Check,
  Loader2,
  Upload,
  Camera,
} from 'lucide-react';
import { Button } from '../common';
import { cn } from '../../utils';
import type { User as UserType } from '../../types';

interface ProfileSettingsProps {
  user: UserType | null;
  onUpdate: (data: Partial<UserType>) => void;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({
  user,
  onUpdate,
}) => {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatar, setAvatar] = useState(user?.avatar_url || '');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onUpdate({ name, email, avatar_url: avatar });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="settings-section">
      <div className="section-header">
        <User size={20} />
        <h2>Profile Settings</h2>
      </div>

      <form onSubmit={handleSubmit} className="settings-form">
        <div className="avatar-section">
          <div className="avatar-container">
            {avatar ? (
              <img src={avatar} alt="Profile" className="avatar-image" />
            ) : (
              <div className="avatar-placeholder">
                <User size={48} />
              </div>
            )}
            <label className="avatar-upload-btn">
              <Camera size={16} />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                hidden
              />
            </label>
          </div>
          <div className="avatar-info">
            <h3>Profile Picture</h3>
            <p>JPG, PNG or GIF. Max size 2MB.</p>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="name">
            <User size={16} />
            Full Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">
            <Mail size={16} />
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="form-actions">
          <Button
            type="submit"
            variant="primary"
            loading={isLoading}
            disabled={isLoading}
          >
            {success ? (
              <>
                <Check size={16} />
                Saved!
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ProfileSettings;
