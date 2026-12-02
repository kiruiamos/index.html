import React from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { Cake, PageRoute, QUALITY_TIERS, QualityTier, Review } from '../types';
import { HERO_BAKERY_IMAGE } from '../data/seedCatalog';
import CakeCard from '../components/CakeCard';

interface HomePageProps {
  cakes: Cake[];
  reviews: Review[];
  onNavigate: (page: PageRoute) => void;
  onBrowseTier: (tier: QualityTier) => void;
  onSelectCake: (cake: Cake) => void;
  onQuickAdd: (cake: Cake) => void;
}

const TESTIMONIALS = [
  {
    name: 'Faith Chebet',
    role: 'Birthday Host, Elgon View',
    quote:
      'Ordered a 2kg Vanilla Berry Birthday Drip cake for my sister’s 25th. It arrived chilled, delicately piped, and tasted fresh down to the final slice.',
  },
  {
    name: 'Sharon & Kevin Kipchoge',
    role: 'Wedding Couple, Kapsoya',
    quote:
      'Our three-tier Kenyan White Rose Deluxe cake stole the reception. The vanilla cream and lemon curd layers had guests lining up for seconds.',
  },
  {
    name: 'Mercy Wanjiku',
    role: 'Events Lead, Eldoret CBD',
    quote:
      'From Classic party cupcake boxes to Kenyan Black Forest Drip cakes, ELDO CAKES delivers consistent quality on time every single week.',
  },
];

const HomePage: React.FC<HomePageProps> = ({
  cakes,
  reviews,
  onNavigate,
  onBrowseTier,
  onSelectCake,
  onQuickAdd,
}) => {
  const featuredCakes = cakes.filter((c) => c.isFeatured).slice(0, 6);

  const getCakeRatingStats = (cake: Cake) => {
    const cakeReviews = reviews.filter((r) => r.cakeId === cake.id);
    if (cakeReviews.length === 0) {
      return { avg: cake.avgRating, count: cake.reviewCount };
    }
    const sum = cakeReviews.reduce((acc, r) => acc + r.rating, 0);
    return { avg: sum / cakeReviews.length, count: cakeReviews.length };
  };

  return (
    <div className="animate-fade-up">
      {/* 1. Storefront Hero */}
      <section className="bg-gradient-to-br from-[#FFF8F0] via-[#FCE4EC]/50 to-[#F3E5F5]/60 border-b border-[#3E2723]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wide text-[#C2185B] mb-3">
              Karibu Eldoret &middot; Eldoret Cake House &middot; Tamu Sana
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] text-[#3E2723] leading-[1.18] mb-5">
              Celebration Cakes Crafted with Heart
            </h1>
            <p className="text-base text-[#6D4C41] leading-relaxed max-w-xl mb-8">
              Explore 24 handcrafted cakes across Classic, Premium, and Deluxe tiers—baked fresh daily in Eldoret for birthdays, weddings, and sweet sherehe moments.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('cakes')}
                className="btn-gradient px-7 py-3.5 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <span>Agiza Sasa &middot; Order Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#quality-tiers"
                className="px-6 py-3.5 rounded-2xl text-sm font-semibold text-[#3E2723] bg-white border border-[#3E2723]/15 hover:border-[#E91E63] hover:text-[#E91E63] transition-colors whitespace-nowrap"
              >
                Explore Quality Tiers
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-3xl overflow-hidden shadow-md border border-[#3E2723]/10 bg-[#F7EDE2]">
              <img
                src={HERO_BAKERY_IMAGE}
                alt="ELDO CAKES multi-tiered raspberry and vanilla celebration cake"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Collection Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl text-[#3E2723] mb-2">
              Keki Zetu Maarufu &mdash; Featured Cakes
            </h2>
            <p className="text-sm text-[#6D4C41] max-w-xl">
              Our most requested celebration bakes, frosted to order with Rift Valley cream and pure extracts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('cakes')}
            className="text-sm font-semibold text-[#E91E63] hover:text-[#C2185B] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View All {cakes.length} Cakes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {featuredCakes.map((cake) => {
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
      </section>

      {/* 3. Quality Tiers Overview */}
      <section
        id="quality-tiers"
        className="bg-gradient-to-b from-[#F3E5F5]/45 via-[#FFF8F0] to-[#E0FBF4]/40 border-y border-[#3E2723]/10 py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl sm:text-4xl text-[#3E2723] mb-2">
              Three Transparent Quality Tiers
            </h2>
            <p className="text-sm text-[#6D4C41]">
              Choose the finish and ingredient profile that fits your occasion and budget—every cake is baked fresh to order.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {QUALITY_TIERS.map((tier) => (
              <div
                key={tier.name}
                className="bg-white rounded-3xl p-7 border border-[#3E2723]/10 shadow-sm flex flex-col justify-between card-lift"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-xs font-semibold text-[#6D4C41]">{tier.tagline}</span>
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-[#3E2723]/20"
                      style={{ backgroundColor: tier.accentHex }}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-[#3E2723] mb-2">{tier.name} Tier</h3>
                  <p className="text-lg font-semibold text-[#C2185B] tabular-nums mb-3">
                    {tier.rangeLabel}
                  </p>
                  <p className="text-sm text-[#6D4C41] leading-relaxed mb-6">
                    {tier.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onBrowseTier(tier.name)}
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-[#3E2723] border border-[#3E2723]/15 hover:border-[#E91E63] hover:text-[#E91E63] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Browse {tier.name} Cakes</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Testimonials & Final CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-4">
        <div className="mb-10">
          <h2 className="font-display text-3xl sm:text-4xl text-[#3E2723] mb-2">
            Loved Across Eldoret
          </h2>
          <p className="text-sm text-[#6D4C41]">
            Real celebrations from families, couples, and teams who trust our ovens.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 mb-3" aria-label="5 out of 5 stars">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-4 h-4 fill-[#FFD54F] text-[#E6A700]" />
                  ))}
                </div>
                <p className="text-sm text-[#3E2723] leading-relaxed mb-5">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <footer className="pt-3 border-t border-[#3E2723]/10">
                <div className="text-sm font-semibold text-[#3E2723]">{item.name}</div>
                <div className="text-xs text-[#6D4C41]">{item.role}</div>
              </footer>
            </blockquote>
          ))}
        </div>

        <div className="rounded-3xl bg-gradient-to-r from-[#FCE4EC] via-[#F3E5F5] to-[#FFF6D6] border border-[#3E2723]/10 p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl text-[#3E2723] mb-2">
              Sherehe Njema Starts Here
            </h2>
            <p className="text-sm text-[#6D4C41] max-w-xl">
              Karibu! Order directly from our gallery or message our pastry chefs for custom-sculpted birthday and wedding centerpieces.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('cakes')}
              className="btn-gradient px-6 py-3 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              Shop All Cakes
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-6 py-3 rounded-xl text-sm font-semibold bg-white text-[#3E2723] border border-[#3E2723]/15 hover:border-[#E91E63] hover:text-[#E91E63] transition-colors whitespace-nowrap cursor-pointer"
            >
              Request Custom Quote
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
