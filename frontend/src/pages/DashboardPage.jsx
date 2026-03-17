import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useDeckStore } from '../stores/deckStore';
import { 
  Plus, Search, Grid, List, Sparkles, LogOut, 
  Settings, Trash2, MoreVertical, Clock, FileText,
  Download, Share2, Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { decks, deleteDeck, isLoading } = useDeckStore();
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpenId, setMenuOpenId] = useState(null);

  const filteredDecks = decks.filter(deck => 
    deck.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleDeleteDeck = (deckId) => {
    if (confirm('Are you sure you want to delete this presentation?')) {
      deleteDeck(deckId);
    }
    setMenuOpenId(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <header className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">DeckForge</span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/editor/new"
              className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-2 rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              New Presentation
            </Link>

            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-sm font-medium">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <button
                onClick={handleLogout}
                className="text-white/60 hover:text-white transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Your Presentations</h1>
            <p className="text-white/60 mt-1">{filteredDecks.length} presentation{filteredDecks.length !== 1 ? 's' : ''}</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
              <input
                type="text"
                placeholder="Search presentations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-gray-900 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white placeholder-white/40 focus:outline-none focus:border-indigo-500 w-64"
              />
            </div>

            <div className="flex items-center gap-1 bg-gray-900 border border-white/10 rounded-xl p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-indigo-500 text-white' : 'text-white/60 hover:text-white'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-indigo-500 text-white' : 'text-white/60 hover:text-white'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredDecks.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-gray-900 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-white/40" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">No presentations yet</h3>
            <p className="text-white/60 mb-6">Create your first presentation to get started</p>
            <Link
              to="/editor/new"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              Create Presentation
            </Link>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDecks.map((deck) => (
              <motion.div
                key={deck.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="group relative bg-gray-900 border border-white/10 rounded-2xl overflow-hidden hover:border-indigo-500/50 transition-colors"
              >
                <div className="aspect-video bg-gray-800 relative overflow-hidden">
                  {deck.thumbnail ? (
                    <img src={deck.thumbnail} alt={deck.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FileText className="w-12 h-12 text-white/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4 gap-2">
                    <Link
                      to={`/editor/${deck.id}`}
                      className="p-2 bg-white/10 rounded-lg text-white hover:bg-white/20 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                    </Link>
                    <Link
                      to={`/present/${deck.id}`}
                      className="p-2 bg-white/10 rounded-lg text-white hover:bg-white/20 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => setMenuOpenId(menuOpenId === deck.id ? null : deck.id)}
                      className="p-2 bg-white/10 rounded-lg text-white hover:bg-white/20 transition-colors"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-medium text-white truncate">{deck.title}</h3>
                  <div className="flex items-center gap-2 mt-2 text-white/40 text-sm">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(deck.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <AnimatePresence>
                  {menuOpenId === deck.id && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="absolute top-2 right-2 bg-gray-800 border border-white/10 rounded-xl shadow-xl overflow-hidden z-10"
                    >
                      <button
                        onClick={() => handleDeleteDeck(deck.id)}
                        className="flex items-center gap-2 w-full px-4 py-2 text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredDecks.map((deck) => (
              <div
                key={deck.id}
                className="flex items-center gap-4 p-4 bg-gray-900 border border-white/10 rounded-xl hover:border-indigo-500/50 transition-colors"
              >
                <div className="w-16 h-16 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                  {deck.thumbnail ? (
                    <img src={deck.thumbnail} alt={deck.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FileText className="w-6 h-6 text-white/20" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-white truncate">{deck.title}</h3>
                  <p className="text-white/40 text-sm">{deck.cards?.length || 0} slides</p>
                </div>
                <div className="flex items-center gap-2 text-white/40 text-sm">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(deck.updatedAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/editor/${deck.id}`}
                    className="p-2 text-white/60 hover:text-white transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/present/${deck.id}`}
                    className="p-2 text-white/60 hover:text-white transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDeleteDeck(deck.id)}
                    className="p-2 text-white/60 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
