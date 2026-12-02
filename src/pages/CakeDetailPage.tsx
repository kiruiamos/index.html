import React, { useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { Cake, CakeSize, QUALITY_TIERS, Review } from '../types';
import { formatKES, submitReview } from '../services/firestoreService';
import { auth } from '../lib/firebase';
import CakeVisual from '../components/CakeVisual';

interface CakeDetailPageProps {
  cake: Cake;
  reviews: Review[];
  onBack: () => void;
  onAddToCart: (cake: Cake, size: CakeSize, quantity: number) => void;
  onReviewAdded: (review: Review) => void;
}

const CakeDetailPage: React.FC<CakeDetailPageProps> = ({
  cake,
  reviews,
  onBack,
  onAddToCart,
  onReviewAdded,
}) => {
  const [selectedSize, setSelectedSize] = useState<CakeSize>(cake.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Review form state
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const cakeReviews = reviews.filter((r) => r.cakeId === cake.id);
  const avgRating =
    cakeReviews.length > 0
      ? cakeReviews.reduce((acc, r) => acc + r.rating, 0) / cakeReviews.length
      : cake.avgRating;

  const tierInfo = QUALITY_TIERS.find((t) => t.name === cake.tier);

  const handleAdd = () => {
    onAddToCart(cake, selectedSize, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (reviewerName.trim().length < 2) {
      setReviewError('Please enter your name (at least 2 characters).');
      return;
    }
    if (comment.trim().length < 3) {
      setReviewError('Please share a short comment about this cake.');
      return;
    }

    setReviewSubmitting(true);
    try {
      const created = await submitReview({
        cakeId: cake.id,
        cakeName: cake.name,
        reviewerName,
        rating,
        comment,
        userId: auth.currentUser?.uid ?? null,
      });
      onReviewAdded(created);
      setReviewerName('');
      setRating(5);
      setComment('');
      setReviewSuccess('Thank you! Your review has been published.');
    } catch {
      setReviewError('Could not publish review right now. Please try again.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-up">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#6D4C41] hover:text-[#E91E63] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Cakes Gallery</span>
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-16">
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-white border border-[#3E2723]/10 shadow-sm">
            <CakeVisual imageUrl={cake.imageUrl} name={cake.name} tier={cake.tier} className="w-full h-full" />
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-[#3E2723]/10 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6D4C41] mb-2">
            <span>{cake.category}</span>
            <span aria-hidden="true">&middot;</span>
            <span className="font-semibold text-[#C2185B]">{cake.tier} Quality Tier</span>
            <span aria-hidden="true">&middot;</span>
            <span className="inline-flex items-center gap-1 text-[#3E2723] font-medium tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#FFD54F] text-[#E6A700]" />
              {avgRating.toFixed(1)} ({cakeReviews.length || cake.reviewCount} reviews)
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl text-[#3E2723] mb-3">{cake.name}</h1>

          <p className="text-2xl font-bold text-[#E91E63] tabular-nums mb-4">
            {formatKES(selectedSize.price * quantity)}
            {quantity > 1 && (
              <span className="text-xs font-normal text-[#6D4C41] ml-2">
                ({formatKES(selectedSize.price)} each)
              </span>
            )}
          </p>

          <p className="text-sm text-[#6D4C41] leading-relaxed mb-6">{cake.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#3E2723]/10 mb-6 text-sm">
            <div>
              <span className="block text-xs text-[#6D4C41]">Primary Flavor</span>
              <span className="font-semibold text-[#3E2723]">{cake.flavor}</span>
            </div>
            <div>
              <span className="block text-xs text-[#6D4C41]">Tier Standard</span>
              <span className="font-semibold text-[#3E2723]">
                {tierInfo?.tagline ?? cake.tier} ({tierInfo?.rangeLabel})
              </span>
            </div>
          </div>

          {/* Size Selection */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-[#3E2723] mb-2.5">
              Select Size
            </label>
            <div className="flex flex-wrap gap-2.5">
              {cake.sizes.map((size) => {
                const active = selectedSize.label === size.label;
                return (
                  <button
                    key={size.label}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E91E63] text-white border-[#E91E63]'
                        : 'bg-[#FFF8F0] text-[#3E2723] border-[#3E2723]/15 hover:border-[#E91E63]'
                    }`}
                  >
                    <span>{size.label}</span>
                    <span className="ml-2 opacity-90 tabular-nums">{formatKES(size.price)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Add to Order */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center border border-[#3E2723]/15 rounded-xl bg-[#FFF8F0]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-[#3E2723] hover:text-[#E91E63] cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="p-3 text-[#3E2723] hover:text-[#E91E63] cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!cake.isAvailable}
              onClick={handleAdd}
              className={`flex-1 min-w-[200px] py-3.5 px-6 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 ${
                addedFeedback ? 'bg-[#64FFDA] text-[#3E2723]' : 'btn-gradient'
              }`}
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Order Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>{cake.isAvailable ? 'Add to Order' : 'Currently Unavailable'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Customer Reviews & Review Submission */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl text-[#3E2723] mb-5">Customer Reviews</h2>
          {cakeReviews.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 border border-[#3E2723]/10 text-sm text-[#6D4C41]">
              No written reviews yet for this cake. Be the first to share your tasting notes!
            </div>
          ) : (
            <div className="space-y-4">
              {cakeReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white rounded-2xl p-5 border border-[#3E2723]/10"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-sm font-semibold text-[#3E2723]">
                      {rev.reviewerName}
                    </span>
                    <div className="flex items-center gap-0.5" aria-label={`${rev.rating} stars`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= rev.rating
                              ? 'fill-[#FFD54F] text-[#E6A700]'
                              : 'text-[#3E2723]/20'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#6D4C41] leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmitReview}
            className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 shadow-sm space-y-4"
          >
            <h3 className="text-lg font-semibold text-[#3E2723]">Leave a Review</h3>

            <div>
              <label htmlFor="reviewer-name" className="block text-xs font-medium text-[#3E2723] mb-1">
                Your Name
              </label>
              <input
                id="reviewer-name"
                type="text"
                required
                maxLength={80}
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="e.g., Joy Chepkoech"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#3E2723] mb-1.5">Rating</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Rate ${value} out of 5`}
                    className="p-1.5 rounded-lg hover:bg-[#FFF8F0] cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        value <= rating
                          ? 'fill-[#FFD54F] text-[#E6A700]'
                          : 'text-[#3E2723]/25'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-xs font-medium text-[#3E2723] mb-1">
                Comment
              </label>
              <textarea
                id="review-comment"
                rows={3}
                required
                maxLength={600}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about the flavor, frosting, and presentation..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
              />
            </div>

            {reviewError && (
              <p className="text-xs font-medium text-[#C2185B] bg-[#FCE4EC] px-3 py-2 rounded-lg">
                {reviewError}
              </p>
            )}
            {reviewSuccess && (
              <p className="text-xs font-medium text-[#1B5E20] bg-[#E0FBF4] px-3 py-2 rounded-lg">
                {reviewSuccess}
              </p>
            )}

            <button
              type="submit"
              disabled={reviewSubmitting}
              className="btn-gradient w-full py-2.5 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {reviewSubmitting ? 'Publishing...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CakeDetailPage;
