import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Eye, Clock, Users, Globe, TrendingUp, 
  BarChart3, PieChart, Activity, Calendar, ExternalLink
} from 'lucide-react';
import { analyticsApi } from '../services/api';
import type { DeckAnalytics, CardAnalytics, DailyView, ReferrerData } from '../types';

export default function AnalyticsPage() {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<DeckAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<number>(30);

  useEffect(() => {
    if (!deckId) return;
    loadAnalytics();
  }, [deckId, timeRange]);

  const loadAnalytics = async () => {
    if (!deckId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await analyticsApi.getAnalytics(deckId, timeRange);
      setAnalytics(data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${minutes}m ${secs}s`;
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-white/60">Loading analytics...</div>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error || 'No analytics data available'}</p>
          <button
            onClick={() => navigate(-1)}
            className="text-indigo-400 hover:text-indigo-300"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <header className="border-b border-white/10 bg-[#111118]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="text-white/60 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-white">Analytics</h1>
                <p className="text-white/60 text-sm">Presentation performance insights</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {[7, 30, 90].map((days) => (
                <button
                  key={days}
                  onClick={() => setTimeRange(days)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    timeRange === days
                      ? 'bg-indigo-500 text-white'
                      : 'bg-gray-800 text-white/60 hover:text-white'
                  }`}
                >
                  {days}d
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#111118] rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                <Eye className="w-6 h-6 text-indigo-400" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <p className="text-white/60 text-sm mb-1">Total Views</p>
            <p className="text-3xl font-bold text-white">{formatNumber(analytics.total_views)}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[#111118] rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-400" />
              </div>
            </div>
            <p className="text-white/60 text-sm mb-1">Unique Viewers</p>
            <p className="text-3xl font-bold text-white">{formatNumber(analytics.unique_viewers)}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[#111118] rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                <Clock className="w-6 h-6 text-cyan-400" />
              </div>
            </div>
            <p className="text-white/60 text-sm mb-1">Avg. Duration</p>
            <p className="text-3xl font-bold text-white">{formatDuration(analytics.avg_duration_seconds)}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[#111118] rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <Activity className="w-6 h-6 text-emerald-400" />
              </div>
            </div>
            <p className="text-white/60 text-sm mb-1">Engagement</p>
            <p className="text-3xl font-bold text-white">
              {analytics.unique_viewers > 0 
                ? ((analytics.total_views / analytics.unique_viewers) * 100 / analytics.total_views).toFixed(0)
                : 0}%
            </p>
          </motion.div>
        </div>

        {/* Views Over Time */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-[#111118] rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-6">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-semibold text-white">Views Over Time</h2>
            </div>
            <div className="h-64 flex items-end gap-1">
              {analytics.daily_views?.slice(-14).map((day, i) => {
                const maxViews = Math.max(...(analytics.daily_views?.map(d => d.views) || [1]));
                const height = maxViews > 0 ? (day.views / maxViews) * 100 : 0;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <div 
                      className="w-full bg-gradient-to-t from-indigo-500 to-purple-500 rounded-t-sm min-h-[4px]"
                      style={{ height: `${Math.max(height, 2)}%` }}
                    />
                    <span className="text-white/40 text-xs">{new Date(day.date).getDate()}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-[#111118] rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-6">
              <Globe className="w-5 h-5 text-cyan-400" />
              <h2 className="text-lg font-semibold text-white">Top Referrers</h2>
            </div>
            <div className="space-y-4">
              {analytics.top_referrers?.slice(0, 5).map((ref, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-white/60 text-sm">
                      {i + 1}
                    </div>
                    <span className="text-white">{ref.source || 'Direct'}</span>
                  </div>
                  <span className="text-white/60">{formatNumber(ref.count)} views</span>
                </div>
              ))}
              {(!analytics.top_referrers || analytics.top_referrers.length === 0) && (
                <p className="text-white/40 text-center py-8">No referrer data available</p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Card Analytics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-[#111118] rounded-2xl p-6 border border-white/10"
        >
          <div className="flex items-center gap-2 mb-6">
            <PieChart className="w-5 h-5 text-purple-400" />
            <h2 className="text-lg font-semibold text-white">Card Performance</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-white/60 font-medium">Card</th>
                  <th className="text-right py-3 px-4 text-white/60 font-medium">Views</th>
                  <th className="text-right py-3 px-4 text-white/60 font-medium">Avg. Time</th>
                  <th className="text-right py-3 px-4 text-white/60 font-medium">Drop-off</th>
                </tr>
              </thead>
              <tbody>
                {analytics.card_analytics?.map((card, i) => (
                  <tr key={i} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-4 text-white">Slide {card.card_order + 1}</td>
                    <td className="py-3 px-4 text-right text-white/80">{card.views}</td>
                    <td className="py-3 px-4 text-right text-white/80">{formatDuration(card.avg_time_seconds)}</td>
                    <td className="py-3 px-4 text-right">
                      <span className={`${
                        card.drop_off_rate < 10 ? 'text-green-400' :
                        card.drop_off_rate < 30 ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {card.drop_off_rate.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
                {(!analytics.card_analytics || analytics.card_analytics.length === 0) && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-white/40">
                      No card-level analytics available yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Geographic Distribution */}
        {analytics.geographic && analytics.geographic.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mt-6 bg-[#111118] rounded-2xl p-6 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-6">
              <Globe className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-semibold text-white">Geographic Distribution</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {analytics.geographic.map((geo, i) => (
                <div key={i} className="bg-gray-900/50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-white">{geo.country_code || '🌍'}</p>
                  <p className="text-white/60 text-sm">{geo.country || 'Unknown'}</p>
                  <p className="text-indigo-400 text-sm mt-1">{geo.count} views</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
