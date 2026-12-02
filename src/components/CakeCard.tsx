import React, { useState } from 'react';
import { Check, Plus, Star } from 'lucide-react';
import { Cake } from '../types';
import { formatKES } from '../services/firestoreService';
import CakeVisual from './CakeVisual';

interface CakeCardProps {
  cake: Cake;
  rating: number;
  reviewCount: number;
  onSelectCake: (cake: Cake) => void;
  onQuickAdd: (cake: Cake) => void;
}

const CakeCard: React.FC<CakeCardProps> = ({
  cake,
  rating,
  reviewCount,
  onSelectCake,
  onQuickAdd,
}) => {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onQuickAdd(cake);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      onClick={() => onSelectCake(cake)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectCake(cake);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View ${cake.name}`}
      className="group bg-white rounded-3xl overflow-hidden border border-[#3E2723]/10 shadow-sm card-lift flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E91E63]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <CakeVisual imageUrl={cake.imageUrl} name={cake.name} tier={cake.tier} className="h-full w-full" />
        {!cake.isAvailable && (
          <div className="absolute inset-0 bg-[#3E2723]/60 flex items-center justify-center">
            <span className="bg-[#FFF8F0] text-[#3E2723] text-xs font-semibold px-3 py-1 rounded-lg">
              Currently Sold Out
            </span>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata with typographic separator */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#6D4C41] mb-1.5">
          <span className="truncate">
            {cake.category} <span aria-hidden="true">&middot;</span> {cake.tier} Tier
          </span>
          <span className="inline-flex items-center gap-1 shrink-0 tabular-nums font-medium text-[#3E2723]">
            <Star className="w-3.5 h-3.5 fill-[#FFD54F] text-[#E6A700]" />
            {rating.toFixed(1)}
            {reviewCount > 0 && <span className="text-[#6D4C41] font-normal">({reviewCount})</span>}
          </span>
        </div>

        <h3 className="text-base font-semibold text-[#3E2723] group-hover:text-[#E91E63] transition-colors line-clamp-1 mb-1">
          {cake.name}
        </h3>

        <p className="text-xs text-[#6D4C41] line-clamp-2 mb-4 flex-1 leading-relaxed">
          {cake.flavor} &mdash; {cake.description}
        </p>

        <div className="pt-3 border-t border-[#3E2723]/8 flex items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] text-[#6D4C41]">
              From ({cake.sizes[0]?.label})
            </span>
            <span className="text-[15px] font-semibold text-[#3E2723] tabular-nums">
              {formatKES(cake.minPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={!cake.isAvailable}
            onClick={handleAdd}
            className={`px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
              justAdded
                ? 'bg-[#64FFDA] text-[#3E2723]'
                : 'btn-gradient'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Tayari! Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Add to Order</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export default CakeCard;
