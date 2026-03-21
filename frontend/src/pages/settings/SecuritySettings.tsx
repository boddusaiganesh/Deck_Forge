import React, { useState } from 'react';
import {
  Shield,
  Key,
  Smartphone,
  AlertTriangle,
  Check,
  Copy,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { Button } from '../common';
import { cn } from '../../utils';

export const SecuritySettings: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showSetup2FA, setShowSetup2FA] = useState(false);

  const [sessions] = useState([
    { id: '1', device: 'Chrome on MacOS', location: 'San Francisco, CA', lastActive: 'Active now', current: true },
    { id: '2', device: 'Safari on iPhone', location: 'San Francisco, CA', lastActive: '2 hours ago', current: false },
    { id: '3', device: 'Firefox on Windows', location: 'New York, NY', lastActive: '3 days ago', current: false },
  ]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    setIsChangingPassword(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsChangingPassword(false);
    setPasswordChanged(true);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordChanged(false), 3000);
  };

  const handleRevokeSession = (id: string) => {
    console.log('Revoke session:', id);
  };

  const handleEnable2FA = () => {
    setShowSetup2FA(true);
  };

  return (
    <div className="settings-section">
      <div className="section-header">
        <Shield size={20} />
        <h2>Security Settings</h2>
      </div>

      <div className="security-content">
        <div className="security-subsection">
          <h3>
            <Key size={18} />
            Change Password
          </h3>
          <form onSubmit={handleChangePassword} className="password-form">
            <div className="form-group">
              <label>Current Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(!showPasswords)}
                  className="password-toggle"
                >
                  {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
                minLength={8}
              />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type={showPasswords ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
                minLength={8}
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              loading={isChangingPassword}
            >
              {passwordChanged ? (
                <>
                  <Check size={16} />
                  Password Changed!
                </>
              ) : (
                'Update Password'
              )}
            </Button>
          </form>
        </div>

        <div className="security-subsection">
          <h3>
            <Smartphone size={18} />
            Two-Factor Authentication
          </h3>
          <p className="subsection-description">
            Add an extra layer of security to your account by enabling two-factor authentication.
          </p>
          {twoFactorEnabled ? (
            <div className="two-factor-enabled">
              <Check size={24} />
              <div>
                <h4>2FA is Enabled</h4>
                <p>Your account is protected with two-factor authentication.</p>
              </div>
              <Button variant="outline" onClick={() => setTwoFactorEnabled(false)}>
                Disable
              </Button>
            </div>
          ) : showSetup2FA ? (
            <div className="two-factor-setup">
              <div className="setup-step">
                <span className="step-number">1</span>
                <p>Download an authenticator app like Google Authenticator or Authy.</p>
              </div>
              <div className="setup-step">
                <span className="step-number">2</span>
                <p>Scan the QR code below with your authenticator app:</p>
                <div className="qr-placeholder">
                  <div className="qr-code" />
                </div>
              </div>
              <div className="setup-step">
                <span className="step-number">3</span>
                <p>Enter the 6-digit code from your authenticator app:</p>
                <input type="text" placeholder="000000" maxLength={6} className="code-input" />
              </div>
              <div className="setup-actions">
                <Button variant="primary" onClick={() => { setTwoFactorEnabled(true); setShowSetup2FA(false); }}>
                  Verify & Enable
                </Button>
                <Button variant="ghost" onClick={() => setShowSetup2FA(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="primary" onClick={handleEnable2FA}>
              Enable Two-Factor Authentication
            </Button>
          )}
        </div>

        <div className="security-subsection">
          <h3>
            <AlertTriangle size={18} />
            Active Sessions
          </h3>
          <p className="subsection-description">
            These devices are currently logged into your account.
          </p>
          <div className="sessions-list">
            {sessions.map(session => (
              <div key={session.id} className="session-item">
                <div className="session-info">
                  <h4>{session.device}</h4>
                  <p>{session.location}</p>
                  <span className={cn('session-status', session.current && 'current')}>
                    {session.current ? 'Current session' : session.lastActive}
                  </span>
                </div>
                {!session.current && (
                  <Button
                    variant="ghost"
                    onClick={() => handleRevokeSession(session.id)}
                  >
                    Revoke
                  </Button>
                )}
              </div>
            ))}
          </div>
          <Button variant="outline" className="revoke-all-btn">
            Revoke All Other Sessions
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SecuritySettings;
