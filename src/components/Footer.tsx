import React from 'react';
import { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  onOpenAuth: () => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenAuth }) => {
  return (
    <footer className="bg-[#3E2723] text-[#FFF8F0] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="font-display text-3xl text-[#FFD54F] mb-3">ELDO CAKES</div>
          <p className="text-sm text-[#FFF8F0]/80 max-w-md leading-relaxed">
            Tamu sana! Baked fresh daily in Eldoret using Rift Valley dairy, highland berries, and fine Belgian chocolate. From everyday Classic sponges to sculpted Deluxe wedding tiers.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#FFD54F] mb-4">Explore</h3>
          <ul className="space-y-2.5 text-sm text-[#FFF8F0]/80">
            <li>
              <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#64FFDA] transition-colors cursor-pointer">
                Home
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('cakes')} className="hover:text-[#64FFDA] transition-colors cursor-pointer">
                Cakes Gallery
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#64FFDA] transition-colors cursor-pointer">
                Our Story
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#64FFDA] transition-colors cursor-pointer">
                Contact &amp; Custom Quotes
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#FFD54F] mb-4">Visit Our Bakery</h3>
          <ul className="space-y-2.5 text-sm text-[#FFF8F0]/80">
            <li>Uganda Road, Eldoret Town</li>
            <li>Mon – Sat: 7:30 AM – 7:30 PM</li>
            <li>Sun: 9:00 AM – 5:00 PM</li>
            <li>
              <a href="tel:+254799474782" className="hover:text-[#64FFDA] transition-colors tabular-nums">
                +254 799 474 782
              </a>
            </li>
            <li>
              <a href="mailto:dramoskemboikirui@gmail.com" className="hover:text-[#64FFDA] transition-colors">
                dramoskemboikirui@gmail.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#FFF8F0]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFF8F0]/65">
          <p>&copy; {new Date().getFullYear()} ELDO CAKES. Handcrafted in Eldoret, Kenya.</p>
          <div className="flex items-center gap-6">
            <button type="button" onClick={onOpenAuth} className="hover:text-[#FFF8F0] transition-colors cursor-pointer">
              Account Sign In
            </button>
            <button type="button" onClick={() => onNavigate('cart')} className="hover:text-[#FFF8F0] transition-colors cursor-pointer">
              Order Bag
            </button>
            <button type="button" onClick={() => onNavigate('admin')} className="hover:text-[#FFF8F0] transition-colors cursor-pointer">
              Staff Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
