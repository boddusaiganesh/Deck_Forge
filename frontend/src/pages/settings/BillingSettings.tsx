import React, { useState } from 'react';
import {
  CreditCard,
  Crown,
  Check,
  X,
  Loader2,
  ArrowRight,
  Shield,
  Zap,
  Users,
  Briefcase
} from 'lucide-react';
import { Button } from '../common';
import { cn } from '../../utils';

interface Plan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  popular?: boolean;
}

const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    interval: 'month',
    features: [
      '5 presentations',
      'Basic AI features',
      'Standard export',
      'Community support'
    ]
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 12,
    interval: 'month',
    features: [
      'Unlimited presentations',
      'Advanced AI features',
      'All export formats',
      'Priority support',
      'Custom themes',
      'Analytics dashboard'
    ],
    popular: true
  },
  {
    id: 'team',
    name: 'Team',
    price: 29,
    interval: 'month',
    features: [
      'Everything in Pro',
      'Team collaboration',
      'Brand templates',
      'SSO integration',
      'Admin controls',
      'API access'
    ]
  }
];

interface BillingSettingsProps {
  user: any;
  onUpdatePlan?: (planId: string) => void;
}

export const BillingSettings: React.FC<BillingSettingsProps> = ({
  user,
  onUpdatePlan,
}) => {
  const [currentPlan, setCurrentPlan] = useState(user?.plan || 'free');
  const [loading, setLoading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleUpgrade = async (planId: string) => {
    if (planId === 'free') return;
    setLoading(true);
    try {
      if (onUpdatePlan) {
        await onUpdatePlan(planId);
      }
      setCurrentPlan(planId);
      setShowUpgradeModal(false);
    } catch (error) {
      console.error('Failed to upgrade:', error);
    } finally {
      setLoading(false);
    }
  };

  const currentPlanData = PLANS.find(p => p.id === currentPlan);

  return (
    <div className="settings-section">
      <div className="section-header">
        <CreditCard size={20} />
        <h2>Billing & Subscription</h2>
      </div>

      <div className="current-plan-card">
        <div className="plan-info">
          <div className="plan-badge">
            {currentPlan === 'free' ? (
              <span className="badge free">Free Plan</span>
            ) : currentPlan === 'pro' ? (
              <span className="badge pro">
                <Crown size={14} />
                Pro Plan
              </span>
            ) : (
              <span className="badge team">
                <Users size={14} />
                Team Plan
              </span>
            )}
          </div>
          {currentPlanData && (
            <div className="plan-details">
              <p className="plan-name">{currentPlanData.name}</p>
              {currentPlanData.price > 0 ? (
                <p className="plan-price">
                  ${currentPlanData.price}/month
                </p>
              ) : (
                <p className="plan-price">Free forever</p>
              )}
            </div>
          )}
        </div>
        {currentPlan !== 'team' && (
          <Button
            variant="primary"
            onClick={() => setShowUpgradeModal(true)}
          >
            Upgrade Plan
            <ArrowRight size={16} />
          </Button>
        )}
      </div>

      {currentPlan !== 'free' && (
        <div className="payment-method-section">
          <h3>Payment Method</h3>
          <div className="payment-card">
            <div className="card-icon">
              <CreditCard size={20} />
            </div>
            <div className="card-details">
              <p className="card-number">•••• •••• •••• 4242</p>
              <p className="card-expiry">Expires 12/25</p>
            </div>
            <button className="edit-btn">Edit</button>
          </div>
        </div>
      )}

      {currentPlan !== 'free' && (
        <div className="billing-history-section">
          <h3>Billing History</h3>
          <div className="billing-table">
            <div className="table-header">
              <span>Date</span>
              <span>Description</span>
              <span>Amount</span>
              <span>Status</span>
            </div>
            <div className="table-row">
              <span>Mar 1, 2024</span>
              <span>Pro Plan - Monthly</span>
              <span>$12.00</span>
              <span className="status paid">Paid</span>
            </div>
            <div className="table-row">
              <span>Feb 1, 2024</span>
              <span>Pro Plan - Monthly</span>
              <span>$12.00</span>
              <span className="status paid">Paid</span>
            </div>
          </div>
        </div>
      )}

      <div className="cancel-section">
        <button className="cancel-btn">Cancel subscription</button>
      </div>

      {showUpgradeModal && (
        <div className="modal-overlay" onClick={() => setShowUpgradeModal(false)}>
          <div className="upgrade-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Choose Your Plan</h2>
              <button onClick={() => setShowUpgradeModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="plans-grid">
              {PLANS.filter(p => p.id !== 'free').map((plan) => (
                <div
                  key={plan.id}
                  className={cn(
                    'plan-card',
                    plan.popular && 'popular',
                    currentPlan === plan.id && 'current'
                  )}
                >
                  {plan.popular && (
                    <div className="popular-badge">Most Popular</div>
                  )}
                  <h3>{plan.name}</h3>
                  <div className="price">
                    <span className="amount">${plan.price}</span>
                    <span className="period">/{plan.interval}</span>
                  </div>
                  <ul className="features">
                    {plan.features.map((feature, i) => (
                      <li key={i}>
                        <Check size={14} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={plan.popular ? 'primary' : 'secondary'}
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={currentPlan === plan.id || loading}
                    loading={loading && selectedPlan === plan.id}
                    className="w-full"
                  >
                    {currentPlan === plan.id ? 'Current Plan' : 'Upgrade'}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingSettings;