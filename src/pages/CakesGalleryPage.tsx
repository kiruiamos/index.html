import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CAKE_CATEGORIES,
  Cake,
  CakeCategory,
  QualityTier,
  Review,
} from '../types';
import CakeCard from '../components/CakeCard';

interface CakesGalleryPageProps {
  cakes: Cake[];
  reviews: Review[];
  initialCategory?: CakeCategory | 'All';
  initialTier?: QualityTier | 'All';
  onSelectCake: (cake: Cake) => void;
  onQuickAdd: (cake: Cake) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const CakesGalleryPage: React.FC<CakesGalleryPageProps> = ({
  cakes,
  reviews,
  initialCategory = 'All',
  initialTier = 'All',
  onSelectCake,
  onQuickAdd,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CakeCategory | 'All'>(initialCategory);
  const [selectedTier, setSelectedTier] = useState<QualityTier | 'All'>(initialTier);
  const [searchQuery, setSearchQuery] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const getCakeRatingStats = (cake: Cake) => {
    const cakeReviews = reviews.filter((r) => r.cakeId === cake.id);
    if (cakeReviews.length === 0) {
      return { avg: cake.avgRating, count: cake.reviewCount };
    }
    const sum = cakeReviews.reduce((acc, r) => acc + r.rating, 0);
    return { avg: sum / cakeReviews.length, count: cakeReviews.length };
  };

  const filteredCakes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;

    const list = cakes.filter((cake) => {
      if (selectedCategory !== 'All' && cake.category !== selectedCategory) return false;
      if (selectedTier !== 'All' && cake.tier !== selectedTier) return false;
      if (cake.minPrice < min || cake.minPrice > max) return false;
      if (q) {
        const hay = `${cake.name} ${cake.flavor} ${cake.category} ${cake.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'price-asc') return a.minPrice - b.minPrice;
      if (sortBy === 'price-desc') return b.minPrice - a.minPrice;
      if (sortBy === 'rating') return getCakeRatingStats(b).avg - getCakeRatingStats(a).avg;
      return Number(b.isFeatured) - Number(a.isFeatured) || a.minPrice - b.minPrice;
    });

    return list;
  }, [cakes, reviews, selectedCategory, selectedTier, searchQuery, minPrice, maxPrice, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedTier('All');
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('featured');
  };

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedTier !== 'All' ||
    searchQuery.trim() !== '' ||
    minPrice !== '' ||
    maxPrice !== '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-up">
      <div className="mb-8">
        <h1 className="font-display text-4xl text-[#3E2723] mb-2">Cakes Gallery</h1>
        <p className="text-sm text-[#6D4C41]">
          Filter by occasion, quality tier, or price range to find your ideal handcrafted cake.
        </p>
      </div>

      {/* Interactive Filter & Search Controls */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#3E2723]/10 shadow-sm mb-8 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#6D4C41] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cakes, flavors, or styles..."
              aria-label="Search cakes"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm text-[#3E2723] placeholder:text-[#6D4C41]/70 focus:outline-none focus:border-[#E91E63]"
            />
          </div>

          {/* Price Range */}
          <div className="md:col-span-4 flex items-center gap-2">
            <div className="flex-1">
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min KES"
                aria-label="Minimum price in KES"
                className="w-full px-3 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm text-[#3E2723] tabular-nums focus:outline-none focus:border-[#E91E63]"
              />
            </div>
            <span className="text-xs text-[#6D4C41]">&ndash;</span>
            <div className="flex-1">
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max KES"
                aria-label="Maximum price in KES"
                className="w-full px-3 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm text-[#3E2723] tabular-nums focus:outline-none focus:border-[#E91E63]"
              />
            </div>
          </div>

          {/* Sort Select */}
          <div className="md:col-span-3 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#6D4C41] shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort cakes"
              className="w-full px-3 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm text-[#3E2723] focus:outline-none focus:border-[#E91E63] cursor-pointer"
            >
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Quality Tier Segmented Filter */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#3E2723]/10">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Quality tier filter">
            <span className="text-xs font-semibold text-[#6D4C41] mr-2">Quality Tier:</span>
            {(['All', 'Classic', 'Premium', 'Deluxe'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setSelectedTier(tier)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedTier === tier
                    ? 'bg-[#E91E63] text-white'
                    : 'bg-[#FFF8F0] text-[#3E2723] hover:bg-[#FCE4EC]'
                }`}
              >
                {tier === 'All' ? 'All Tiers' : tier}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#C2185B] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Category filter">
          <span className="text-xs font-semibold text-[#6D4C41] mr-2">Category:</span>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedCategory === 'All'
                ? 'bg-[#3E2723] text-[#FFF8F0]'
                : 'bg-[#FFF8F0] text-[#3E2723] hover:bg-[#3E2723]/10'
            }`}
          >
            All Categories
          </button>
          {CAKE_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === category
                  ? 'bg-[#3E2723] text-[#FFF8F0]'
                  : 'bg-[#FFF8F0] text-[#3E2723] hover:bg-[#3E2723]/10'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6 text-xs text-[#6D4C41] tabular-nums">
        <span>
          Showing {filteredCakes.length} of {cakes.length} cakes
        </span>
      </div>

      {filteredCakes.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#3E2723]/10">
          <h2 className="text-lg font-semibold text-[#3E2723] mb-2">
            No cakes match those filters
          </h2>
          <p className="text-sm text-[#6D4C41] mb-6">
            Try clearing your search term or widening your price range.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="btn-gradient px-6 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredCakes.map((cake) => {
            const stats = getCakeRatingStats(cake);
            return (
              <CakeCard
                key={cake.id}
                cake={cake}
                rating={stats.avg}
                reviewCount={stats.count}
                onSelectCake={onSelectCake}
                onQuickAdd={onQuickAdd}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CakesGalleryPage;
