import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { templatesApi } from '../../services/api';
import type { Template } from '../../types';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { Search, Crown, Star, Eye, X, Check } from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'All', icon: '📋' },
  { id: 'business', label: 'Business', icon: '💼' },
  { id: 'education', label: 'Education', icon: '📚' },
  { id: 'marketing', label: 'Marketing', icon: '📣' },
  { id: 'technology', label: 'Technology', icon: '💻' },
  { id: 'personal', label: 'Personal', icon: '👤' },
  { id: 'creative', label: 'Creative', icon: '🎨' },
  { id: '非pro', label: 'Free', icon: '🆓' },
];

const TEMPLATE_STATS = {
  business: '2.4k uses',
  education: '1.8k uses',
  marketing: '3.1k uses',
  technology: '2.0k uses',
  personal: '1.2k uses',
  creative: '980 uses',
};

export function TemplatesPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'recent' | 'name'>('popular');
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);

  useEffect(() => {
    loadTemplates();
  }, [selectedCategory]);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const data = selectedCategory === 'all'
        ? await templatesApi.list()
        : await templatesApi.list(selectedCategory);
      setTemplates(data);
    } catch (e) {
      console.error('Failed to load templates:', e);
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUseTemplate = async (templateId: string) => {
    try {
      const deck = await templatesApi.use(templateId);
      navigate(`/editor/${deck.id}`);
    } catch (e) {
      console.error('Failed to use template:', e);
    }
  };

  const filteredTemplates = useMemo(() => {
    let result = templates.filter((template) =>
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    switch (sortBy) {
      case 'name':
        result.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        break;
      case 'recent':
        result.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
        break;
      case 'popular':
      default:
        break;
    }
    
    return result;
  }, [templates, searchQuery, sortBy]);

  const getCategoryStats = (categoryId: string) => {
    return TEMPLATE_STATS[categoryId as keyof typeof TEMPLATE_STATS] || '';
  };

  const isPremium = (template: Template) => {
    return template.premium === true || template.is_premium === true || template.name.includes('Pro');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              Presentation Templates
            </h1>
            <span className="px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-medium rounded-full">
              <Crown size={14} className="inline mr-1" />
              Premium
            </span>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Start with a professionally designed template and customize it to your needs.
            <span className="block mt-2 text-sm">
              <Star size={14} className="inline mr-1 text-yellow-500" />
              Over 10,000+ presentations created from our templates
            </span>
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 mb-8">
          <div className="flex-1 relative">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="Search templates by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 shrink-0">
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
                }`}
              >
                <span>{category.icon}</span>
                <span>{category.label}</span>
                {category.id !== 'all' && category.id !== '非pro' && (
                  <span className="text-xs opacity-60">{getCategoryStats(category.id)}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600 dark:text-gray-400">
                Showing <span className="font-semibold text-gray-900 dark:text-white">{filteredTemplates.length}</span> templates
              </p>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-500 dark:text-gray-400">Sort by:</span>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value as 'popular' | 'recent' | 'name')}
                  className="bg-transparent border-none text-gray-700 dark:text-gray-300 focus:outline-none cursor-pointer"
                >
                  <option value="popular">Most Popular</option>
                  <option value="recent">Most Recent</option>
                  <option value="name">Name A-Z</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredTemplates.map((template) => (
                <div
                  key={template.id}
                  className="group relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                  onMouseEnter={() => setHoveredTemplate(template.id)}
                  onMouseLeave={() => setHoveredTemplate(null)}
                >
                  <div className="relative aspect-video overflow-hidden">
                    {template.thumbnail_url ? (
                      <img
                        src={template.thumbnail_url}
                        alt={template.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center">
                        <span className="text-white text-4xl font-bold">{template.name.charAt(0)}</span>
                      </div>
                    )}
                    
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    
                    {isPremium(template) ? (
                      <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-semibold rounded-full shadow-lg">
                        <Crown size={12} />
                        PRO
                      </div>
                    ) : (
                      <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 bg-green-500 text-white text-xs font-semibold rounded-full">
                        <Check size={12} />
                        FREE
                      </div>
                    )}

                    <button
                      onClick={() => setPreviewTemplate(template)}
                      className="absolute top-3 right-3 p-2 bg-white/20 backdrop-blur-sm hover:bg-white/40 text-white rounded-full transition-all opacity-0 group-hover:opacity-100"
                      title="Preview"
                    >
                      <Eye size={16} />
                    </button>

                    <div className="absolute bottom-3 left-3 right-3">
                      <span className="inline-block px-2 py-1 bg-white/20 backdrop-blur-sm text-white text-xs rounded-full">
                        {template.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {template.name}
                    </h3>
                    {template.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                        {template.description}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                          {[1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 border-2 border-white dark:border-gray-800"
                            />
                          ))}
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {getCategoryStats(template.category) || '100+ uses'}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleUseTemplate(template.id)}
                        className="shadow-lg shadow-indigo-500/25"
                      >
                        Use
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {!loading && filteredTemplates.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
              <Search size={32} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No templates found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              Try adjusting your search or browse all categories to find the perfect template.
            </p>
          </div>
        )}
      </div>

      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setPreviewTemplate(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{previewTemplate.name}</h2>
                <p className="text-gray-600 dark:text-gray-400">{previewTemplate.description}</p>
              </div>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X size={24} className="text-gray-500" />
              </button>
            </div>
            
            <div className="p-6 overflow-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
              <div className="aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
                {previewTemplate.thumbnail_url ? (
                  <img
                    src={previewTemplate.thumbnail_url}
                    alt={previewTemplate.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-white text-8xl font-bold">{previewTemplate.name.charAt(0)}</span>
                  </div>
                )}
              </div>
              
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{getCategoryStats(previewTemplate.category) || '100+'}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Total Uses</div>
                </div>
                <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{previewTemplate.category}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Category</div>
                </div>
                <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                    {isPremium(previewTemplate) ? 'PRO' : 'FREE'}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Plan</div>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-4">
              <Button variant="secondary" onClick={() => setPreviewTemplate(null)}>
                Cancel
              </Button>
              <Button onClick={() => {
                handleUseTemplate(previewTemplate.id);
                setPreviewTemplate(null);
              }}>
                Use This Template
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
