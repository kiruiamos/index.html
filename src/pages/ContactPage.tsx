import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { submitContactMessage } from '../services/firestoreService';

const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please include a short subject.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please write a message of at least 5 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, subject, message });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Unable to send your message right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-up">
      <div className="max-w-2xl mb-10">
        <h1 className="font-display text-4xl text-[#3E2723] mb-2">Wasiliana Nasi &middot; Contact Us</h1>
        <p className="text-sm text-[#6D4C41]">
          Questions about custom wedding tiers, dietary allergies, or same-week orders? Send us a message or visit our Eldoret bakery.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#3E2723]/10 shadow-sm">
          {sent ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#00BFA5] mx-auto mb-3" />
              <h2 className="text-xl font-bold text-[#3E2723] mb-2">Asante! Message Received</h2>
              <p className="text-sm text-[#6D4C41] mb-6">
                Thank you for contacting ELDO CAKES. Our bakery coordinator will reply to your email shortly.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="btn-gradient px-6 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-xl font-bold text-[#3E2723] mb-2">Send a Message</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#3E2723] mb-1">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#3E2723] mb-1">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-medium text-[#3E2723] mb-1">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  maxLength={160}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Custom 3-Tier Wedding Cake Inquiry"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#3E2723] mb-1">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your event date, guest count, preferred flavor, or questions..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-[#C2185B] bg-[#FCE4EC] px-3.5 py-2.5 rounded-xl">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-gradient px-7 py-3 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>

        {/* Store Details & Location */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[#3E2723]">Eldoret Flagship Shop</h2>

            <div className="flex items-start gap-3 text-sm">
              <MapPin className="w-4 h-4 text-[#E91E63] mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-[#3E2723]">Uganda Road, Zion Mall Ground Wing</p>
                <p className="text-xs text-[#6D4C41]">Eldoret, Uasin Gishu County, Kenya</p>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <Phone className="w-4 h-4 text-[#E91E63] mt-0.5 shrink-0" />
              <div>
                <a
                  href="tel:+254799474782"
                  className="font-semibold text-[#3E2723] hover:text-[#E91E63] transition-colors tabular-nums"
                >
                  +254 799 474 782
                </a>
                <p className="text-xs text-[#6D4C41]">Call or WhatsApp for urgent cake inquiries</p>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <Mail className="w-4 h-4 text-[#E91E63] mt-0.5 shrink-0" />
              <div>
                <a
                  href="mailto:dramoskemboikirui@gmail.com"
                  className="font-semibold text-[#3E2723] hover:text-[#E91E63] transition-colors"
                >
                  dramoskemboikirui@gmail.com
                </a>
                <p className="text-xs text-[#6D4C41]">Replies within 2 business hours</p>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <Clock className="w-4 h-4 text-[#E91E63] mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-[#3E2723]">Mon &ndash; Sat: 7:30 AM &ndash; 7:30 PM</p>
                <p className="text-xs text-[#6D4C41]">Sunday: 9:00 AM &ndash; 5:00 PM</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl p-6 bg-gradient-to-br from-[#FCE4EC] via-[#F3E5F5] to-[#E0FBF4] border border-[#3E2723]/10">
            <h3 className="text-sm font-bold text-[#3E2723] mb-1">Delivery Coverage</h3>
            <p className="text-xs text-[#6D4C41] leading-relaxed mb-4">
              Chilled van delivery across Eldoret CBD, Elgon View, Kapsoya, Annex, Pioneer, Langas, and Kimumu.
            </p>
            <p className="text-xs font-semibold text-[#3E2723]">
              Follow us: Instagram @eldocakes.ke &middot; Facebook ELDO CAKES Eldoret
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
