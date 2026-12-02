import React from 'react';
import { Award, Heart, Leaf, Sparkles } from 'lucide-react';
import { PageRoute } from '../types';
import { HERO_BAKERY_IMAGE } from '../data/seedCatalog';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

const CO_OWNERS = [
  {
    name: 'Amos Kirui',
    role: 'Co-Owner & Operations Director',
    bio: 'Leads bakery operations, Rift Valley dairy and berry sourcing, and timely chilled deliveries across Eldoret.',
  },
  {
    name: 'Christine Chebet',
    role: 'Co-Owner & Head Pastry Chef',
    bio: 'Shapes our signature sponge recipes, balancing light whipped creams and fruit curds across Classic, Premium, and Deluxe tiers.',
  },
  {
    name: 'Peter Cheruiyot',
    role: 'Co-Owner & Chocolate Specialist',
    bio: 'Oversees rich cocoa blending, silky chocolate drips, and hand-rolled chocolate toppings for our chocolate cakes.',
  },
  {
    name: 'Irene Jepkirui',
    role: 'Co-Owner & Wedding Cake Sculptor',
    bio: 'Designs multi-tier fondant wedding centerpieces, hand-piped sugar florals, and custom-themed celebration cakes.',
  },
  {
    name: 'Purity Rotich',
    role: 'Co-Owner & Client Experience Lead',
    bio: 'Coordinates custom celebration consultations, corporate cupcake boxes, and personalized cake inscriptions.',
  },
];

const VALUES = [
  {
    icon: Leaf,
    title: 'Fresh Highland Ingredients',
    description: 'We source farm-fresh butter, cream, eggs, and seasonal berries locally across Uasin Gishu.',
  },
  {
    icon: Award,
    title: 'Honest Quality Tiers',
    description: 'Clear Classic, Premium, and Deluxe tiers so every family knows exactly what goes into their cake.',
  },
  {
    icon: Heart,
    title: 'Baked to Order Daily',
    description: 'Zero frozen sponges—every cake is mixed, baked, and frosted fresh for your celebration date.',
  },
  {
    icon: Sparkles,
    title: 'Handcrafted Care',
    description: 'Balanced sweetness, clean piping, and custom inscriptions crafted with care.',
  },
];

const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-up">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-16">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <p className="text-xs font-semibold text-[#C2185B] mb-2">Hadithi Yetu &middot; Our Story &middot; Est. 2019</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#3E2723] leading-tight mb-5">
            Baking Eldoret&rsquo;s Sweetest Milestones
          </h1>
          <p className="text-sm sm:text-base text-[#6D4C41] leading-relaxed mb-4">
            Founded in Eldoret by co-owners Amos Kirui, Christine Chebet, Peter Cheruiyot, Irene Jepkirui, and Purity Rotich, ELDO CAKES has grown into the region&rsquo;s favorite cake house for birthdays, weddings, corporate events, and everyday cravings.
          </p>
          <p className="text-sm sm:text-base text-[#6D4C41] leading-relaxed mb-7">
            Together, our team believes great cake should be honest, balanced in sweetness, and tailored to your occasion—whether you choose an approachable Classic sponge or a showstopping three-tier Deluxe wedding centerpiece.
          </p>
          <div>
            <button
              type="button"
              onClick={() => onNavigate('cakes')}
              className="btn-gradient px-6 py-3 rounded-xl text-sm font-semibold cursor-pointer"
            >
              Explore Our Cakes
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[300px] rounded-3xl overflow-hidden border border-[#3E2723]/10 shadow-sm">
            <img
              src={HERO_BAKERY_IMAGE}
              alt="Inside the ELDO CAKES bakery kitchen"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Values */}
      <section className="mb-16">
        <h2 className="font-display text-3xl text-[#3E2723] mb-6">What We Stand For</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {VALUES.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-[#FCE4EC] text-[#C2185B] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#3E2723] mb-2">{val.title}</h3>
                <p className="text-xs text-[#6D4C41] leading-relaxed">{val.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Co-Owners */}
      <section>
        <h2 className="font-display text-3xl text-[#3E2723] mb-6">Wamiliki Wetu &mdash; Meet Our Co-Owners</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CO_OWNERS.map((member) => (
            <div
              key={member.name}
              className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 shadow-sm"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FCE4EC] to-[#F3E5F5] text-[#C2185B] font-bold flex items-center justify-center mb-4 text-sm">
                {member.name
                  .split(' ')
                  .slice(-2)
                  .map((p) => p[0])
                  .join('')}
              </div>
              <h3 className="text-base font-bold text-[#3E2723]">{member.name}</h3>
              <p className="text-xs font-medium text-[#C2185B] mb-3">{member.role}</p>
              <p className="text-xs text-[#6D4C41] leading-relaxed">{member.bio}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
