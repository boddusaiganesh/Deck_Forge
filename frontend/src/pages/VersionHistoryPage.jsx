import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock, RotateCcw, Eye, Trash2, Download,
  ChevronRight, Loader2, AlertCircle, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_KEY = import.meta.env.VITE_BACKEND_API_ACCESS_KEY || '';

export default function VersionHistoryPage() {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [rollingBack, setRollingBack] = useState(false);
  const [rollbackSuccess, setRollbackSuccess] = useState(false);

  useEffect(() => {
    if (deckId) loadVersions();
  }, [deckId]);

  const loadVersions = async () => {
    try {
      setLoading(true);
      const headers = {};
      if (API_KEY) headers['X-API-Key'] = API_KEY;

      const response = await fetch(`${API_BASE}/api/versions/${deckId}`, { headers });
      
      if (!response.ok) throw new Error('Failed to load versions');
      
      const data = await response.json();
      setVersions(data.versions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRollback = async (versionId) => {
    if (!confirm('Are you sure you want to revert to this version?')) return;
    
    try {
      setRollingBack(true);
      const headers = { 'Content-Type': 'application/json' };
      if (API_KEY) headers['X-API-Key'] = API_KEY;

      const response = await fetch(`${API_BASE}/api/versions/${deckId}/rollback`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ version_id: versionId })
      });

      if (!response.ok) throw new Error('Rollback failed');
      
      setRollbackSuccess(true);
      setTimeout(() => {
        navigate(`/editor/${deckId}`);
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setRollingBack(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Header */}
      <header className="h-14 bg-[#111118] border-b border-white/10 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/editor/${deckId}`)}
            className="text-white/60 hover:text-white"
          >
            ← Back to Editor
          </button>
          <h1 className="text-white font-medium">Version History</h1>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto">
          {error && (
            <div className="mb-6 flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {rollbackSuccess && (
            <div className="mb-6 flex items-center gap-2 p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400">
              <Check size={18} />
              Rollback successful! Redirecting...
            </div>
          )}

          {versions.length === 0 ? (
            <div className="text-center py-12 text-white/40">
              <Clock size={48} className="mx-auto mb-4 opacity-30" />
              <p>No version history yet</p>
              <p className="text-sm mt-2">Changes will be saved as you edit</p>
            </div>
          ) : (
            <div className="space-y-3">
              {versions.map((version, idx) => (
                <motion.div
                  key={version.version_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`p-4 bg-white/5 rounded-xl border transition-all ${
                    selectedVersion === version.version_id
                      ? 'border-indigo-500 ring-1 ring-indigo-500/50'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white font-medium">Version {versions.length - idx}</span>
                        {idx === 0 && (
                          <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 text-xs rounded">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="text-white/60 text-sm mb-2">{version.action}</p>
                      <div className="flex items-center gap-4 text-white/40 text-xs">
                        <span>{new Date(version.created_at).toLocaleString()}</span>
                        <span>by {version.author || 'user'}</span>
                      </div>
                      {version.diff_summary && (
                        <p className="text-white/40 text-xs mt-2">{version.diff_summary}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedVersion(
                          selectedVersion === version.version_id ? null : version.version_id
                        )}
                        className="p-2 hover:bg-white/10 rounded-lg text-white/60 hover:text-white"
                        title="Preview"
                      >
                        <Eye size={16} />
                      </button>
                      {idx !== 0 && (
                        <button
                          onClick={() => handleRollback(version.version_id)}
                          disabled={rollingBack}
                          className="p-2 hover:bg-white/10 rounded-lg text-white/60 hover:text-white"
                          title="Restore this version"
                        >
                          <RotateCcw size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
