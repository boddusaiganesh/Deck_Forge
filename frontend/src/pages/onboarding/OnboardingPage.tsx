import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';

const USE_CASES = [
  {
    id: 'business',
    title: 'Business Presentations',
    description: 'Sales pitches, investor decks, company updates',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'education',
    title: 'Education & Training',
    description: 'Lessons, workshops, online courses',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    id: 'marketing',
    title: 'Marketing & Social Media',
    description: 'Social posts, ads, promotional content',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
      </svg>
    ),
  },
  {
    id: 'personal',
    title: 'Personal Projects',
    description: 'Portfolios, resumes, hobby presentations',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [step, setStep] = useState(1);
  const [selectedUseCase, setSelectedUseCase] = useState<string | null>(null);
  const [firstAction, setFirstAction] = useState<string | null>(null);
  const [preferences, setPreferences] = useState({
    defaultStyle: 'modern',
    defaultAudience: 'general',
    includeSpeakerNotes: true,
    autoSave: true,
  });
  const [loading, setLoading] = useState(false);

  const FIRST_ACTIONS = [
    {
      id: 'generate',
      title: 'Generate with AI',
      description: 'Let AI create a presentation from your topic',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      primary: true,
    },
    {
      id: 'template',
      title: 'Start from Template',
      description: 'Choose from professionally designed templates',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
        </svg>
      ),
    },
    {
      id: 'blank',
      title: 'Blank Deck',
      description: 'Start with an empty presentation',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      ),
    },
  ];

  const handleComplete = async () => {
    let redirectUrl = '/dashboard';
    if (firstAction === 'generate') {
      redirectUrl = '/dashboard?modal=generate';
    } else if (firstAction === 'template') {
      redirectUrl = '/templates';
    } else if (firstAction === 'blank') {
      redirectUrl = '/editor/new';
    }
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}/api/auth/onboarding`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${JSON.parse(localStorage.getItem('deckforge-auth') || '{}').state?.token}`,
        },
        body: JSON.stringify({
          use_case: selectedUseCase,
          preferences,
        }),
      });

      if (response.ok) {
        navigate(redirectUrl);
      }
    } catch (e) {
      console.error('Failed to save preferences:', e);
      navigate(redirectUrl);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-indigo-900/20">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome to DeckForge!
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Let's set up your account to create the perfect presentations.
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`w-3 h-3 rounded-full transition-colors ${
                  s <= step ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          {step === 1 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                What will you use DeckForge for?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {USE_CASES.map((useCase) => (
                  <button
                    key={useCase.id}
                    onClick={() => setSelectedUseCase(useCase.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      selectedUseCase === useCase.id
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700'
                    }`}
                  >
                    <div className={`mb-3 ${selectedUseCase === useCase.id ? 'text-indigo-600' : 'text-gray-600 dark:text-gray-400'}`}>
                      {useCase.icon}
                    </div>
                    <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                      {useCase.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {useCase.description}
                    </p>
                  </button>
                ))}
              </div>
              <div className="flex justify-end mt-8">
                <Button
                  onClick={() => setStep(2)}
                  disabled={!selectedUseCase}
                >
                  Continue
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Set your preferences
              </h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Default Presentation Style
                  </label>
                  <select
                    value={preferences.defaultStyle}
                    onChange={(e) => setPreferences({ ...preferences, defaultStyle: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="modern">Modern</option>
                    <option value="classic">Classic</option>
                    <option value="minimal">Minimal</option>
                    <option value="bold">Bold</option>
                    <option value="creative">Creative</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Default Audience
                  </label>
                  <select
                    value={preferences.defaultAudience}
                    onChange={(e) => setPreferences({ ...preferences, defaultAudience: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="general">General Audience</option>
                    <option value="technical">Technical/Expert</option>
                    <option value="executive">Executive Leadership</option>
                    <option value="academic">Academic/Research</option>
                    <option value="students">Students</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.includeSpeakerNotes}
                      onChange={(e) => setPreferences({ ...preferences, includeSpeakerNotes: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-gray-700 dark:text-gray-300">
                      Include speaker notes by default
                    </span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.autoSave}
                      onChange={(e) => setPreferences({ ...preferences, autoSave: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-gray-700 dark:text-gray-300">
                      Auto-save presentations
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex justify-between mt-8">
                <Button variant="secondary" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button onClick={() => setStep(3)}>
                  Continue
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                How would you like to start?
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {FIRST_ACTIONS.map((action) => (
                  <button
                    key={action.id}
                    onClick={() => setFirstAction(action.id)}
                    className={`p-6 rounded-xl border-2 text-center transition-all ${
                      firstAction === action.id
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700'
                    } ${action.primary ? 'bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20' : ''}`}
                  >
                    <div className={`mb-4 ${firstAction === action.id ? 'text-indigo-600' : 'text-gray-600 dark:text-gray-400'}`}>
                      {action.icon}
                    </div>
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                      {action.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {action.description}
                    </p>
                  </button>
                ))}
              </div>
              <div className="flex justify-between mt-8">
                <Button variant="secondary" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button onClick={() => setStep(4)} disabled={!firstAction}>
                  Continue
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                You're all set!
              </h2>
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/20 mb-6">
                  <svg className="w-10 h-10 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-8">
                  Your account is ready. Start creating amazing presentations!
                </p>
                <div className="flex flex-col gap-3">
                  <Button onClick={handleComplete} loading={loading}>
                    Go to Dashboard
                  </Button>
                  <Button variant="secondary" onClick={() => navigate('/templates')}>
                    Browse Templates
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
