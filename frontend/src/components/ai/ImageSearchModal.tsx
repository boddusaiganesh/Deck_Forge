import React, { useState, useCallback, useEffect } from 'react';
import { Image, Search, Loader2, Check, ExternalLink, X } from 'lucide-react';
import { cn } from '../../utils';
import type { ImageSearchResult } from '../../types';

interface ImageSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (image: ImageSearchResult) => void;
  initialQuery?: string;
}

export const ImageSearchModal: React.FC<ImageSearchModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  initialQuery = '',
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [images, setImages] = useState<ImageSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      searchImages(initialQuery, 1);
    }
  }, [initialQuery]);

  const searchImages = useCallback(async (searchQuery: string, pageNum: number) => {
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    try {
      const mockImages: ImageSearchResult[] = Array.from({ length: 12 }, (_, i) => ({
        id: `${pageNum}-${i}`,
        url: `https://picsum.photos/seed/${searchQuery}${i}/800/600`,
        thumb: `https://picsum.photos/seed/${searchQuery}${i}/200/150`,
        alt: `${searchQuery} image ${i + 1}`,
        attribution: { name: 'Unsplash', link: 'https://unsplash.com' },
        source: 'unsplash' as const,
        width: 800,
        height: 600,
      }));
      setImages(prev => pageNum === 1 ? mockImages : [...prev, ...mockImages]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    searchImages(query, 1);
  };

  const handleSelect = (image: ImageSearchResult) => {
    setSelectedImage(image.id);
    onSelect(image);
    onClose();
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    searchImages(query, nextPage);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="image-search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <Image size={20} />
            Search Images
          </h2>
          <button onClick={onClose} className="close-btn" type="button">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSearch} className="search-form">
          <div className="search-input-wrapper">
            <Search size={18} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for images..."
              autoFocus
            />
            <button type="submit" disabled={isLoading || !query.trim()}>
              Search
            </button>
          </div>
        </form>

        <div className="image-results">
          {images.length === 0 && !isLoading && (
            <div className="empty-results">
              <Image size={48} />
              <p>Search for images to add to your presentation</p>
            </div>
          )}

          <div className="image-grid">
            {images.map((image) => (
              <button
                key={image.id}
                className={cn('image-result', selectedImage === image.id && 'selected')}
                onClick={() => handleSelect(image)}
                type="button"
              >
                <img src={image.thumb || image.url} alt={image.alt} loading="lazy" />
                <div className="image-overlay">
                  <Check size={24} />
                </div>
              </button>
            ))}
          </div>

          {isLoading && (
            <div className="loading-more">
              <Loader2 size={24} className="spinner" />
              <span>Loading more images...</span>
            </div>
          )}

          {images.length > 0 && !isLoading && (
            <button className="load-more-btn" onClick={handleLoadMore} type="button">
              Load More
            </button>
          )}
        </div>

        <div className="image-source-notice">
          <span>Images provided by Unsplash</span>
          <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer">
            Learn more <ExternalLink size={12} />
          </a>
        </div>
      </div>
    </div>
  );
};

export default ImageSearchModal;
