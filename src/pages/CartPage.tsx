import React, { useEffect, useState } from 'react';
import { CheckCircle2, LogOut, Mail, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { CartItem, Order, PageRoute } from '../types';
import { fetchMyOrders, formatKES, placeOrder } from '../services/firestoreService';
import CakeVisual from '../components/CakeVisual';
import AuthForm from '../components/AuthForm';

interface CartPageProps {
  cart: CartItem[];
  onUpdateQty: (cakeId: string, sizeLabel: string, delta: number) => void;
  onRemoveItem: (cakeId: string, sizeLabel: string) => void;
  onClearCart: () => void;
  onNavigate: (page: PageRoute) => void;
}

const DELIVERY_FEE = 250;
const FREE_DELIVERY_THRESHOLD = 3500;

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

const CartPage: React.FC<CartPageProps> = ({
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onNavigate,
}) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [customerName, setCustomerName] = useState(auth.currentUser?.displayName ?? '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(auth.currentUser?.email ?? '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(getTomorrowIso());
  const [cakeMessage, setCakeMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [showAuthCard, setShowAuthCard] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        if (!customerName && u.displayName) setCustomerName(u.displayName);
        if (!email && u.email) setEmail(u.email);
        try {
          const orders = await fetchMyOrders(u.uid);
          setMyOrders(orders);
        } catch {
          // Non-blocking if user has no orders yet
        }
      } else {
        setMyOrders([]);
      }
    });
    return () => unsub();
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const grandTotal = subtotal + deliveryFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (cart.length === 0) {
      setError('Your order bag is empty.');
      return;
    }
    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(phone.trim())) {
      setError('Please enter a valid phone number (e.g., +254 799 474 782).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (deliveryAddress.trim().length < 5) {
      setError('Please provide a complete delivery address in or around Eldoret.');
      return;
    }
    if (!deliveryDate) {
      setError('Please select a preferred delivery date.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        customerName,
        phone,
        email,
        deliveryAddress,
        deliveryDate,
        cakeMessage,
        items: cart.map((item) => ({
          cakeId: item.cakeId,
          cakeName: item.cakeName,
          sizeLabel: item.sizeLabel,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        totalAmount: grandTotal,
        userId: user?.uid ?? null,
      });
      setConfirmedOrder(order);
      onClearCart();
      if (user) {
        setMyOrders((prev) => [order, ...prev]);
      }
    } catch {
      setError('We could not complete your order right now. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 animate-fade-up">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#3E2723]/10 shadow-sm">
          <div className="flex items-center gap-3 text-[#1B5E20] mb-4">
            <CheckCircle2 className="w-8 h-8 text-[#00BFA5]" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#00897B]">
                Order Received &middot; Status: {confirmedOrder.status}
              </p>
              <h1 className="font-display text-3xl text-[#3E2723]">
                Asante Sana, {confirmedOrder.customerName}!
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#6D4C41] mb-6">
            Your order <strong className="text-[#3E2723] tabular-nums">{confirmedOrder.orderNumber}</strong> is confirmed in our bakery queue. Our team will reach out on{' '}
            <strong className="text-[#3E2723]">{confirmedOrder.phone}</strong> ahead of your{' '}
            <strong className="text-[#3E2723] tabular-nums">{confirmedOrder.deliveryDate}</strong> delivery.
          </p>

          <div className="rounded-2xl bg-[#FFF8F0] p-5 border border-[#3E2723]/10 space-y-3 mb-6">
            <div className="flex justify-between text-xs text-[#6D4C41]">
              <span>Delivery Address</span>
              <span className="font-medium text-[#3E2723] text-right">{confirmedOrder.deliveryAddress}</span>
            </div>
            {confirmedOrder.cakeMessage && (
              <div className="flex justify-between text-xs text-[#6D4C41]">
                <span>Cake Inscription</span>
                <span className="font-medium text-[#3E2723] text-right">&ldquo;{confirmedOrder.cakeMessage}&rdquo;</span>
              </div>
            )}
            <div className="border-t border-[#3E2723]/10 pt-3 space-y-2">
              {confirmedOrder.items.map((item) => (
                <div key={`${item.cakeId}-${item.sizeLabel}`} className="flex justify-between text-sm">
                  <span className="text-[#3E2723]">
                    {item.quantity}&times; {item.cakeName} ({item.sizeLabel})
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatKES(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-[#3E2723]/10 pt-3 flex justify-between text-base font-bold text-[#E91E63]">
              <span>Total Amount (Pay on Delivery / M-Pesa)</span>
              <span className="tabular-nums">{formatKES(confirmedOrder.totalAmount)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                onNavigate('cakes');
              }}
              className="btn-gradient px-6 py-3 rounded-xl text-sm font-semibold cursor-pointer"
            >
              Browse More Cakes
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                onNavigate('home');
              }}
              className="px-6 py-3 rounded-xl text-sm font-semibold border border-[#3E2723]/15 hover:border-[#E91E63] cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-4xl text-[#3E2723] mb-2">Your Order Bag</h1>
          <p className="text-sm text-[#6D4C41]">
            Review your cake selections, add a custom inscription, and schedule your Eldoret delivery. Free delivery on orders from {formatKES(FREE_DELIVERY_THRESHOLD)}.
          </p>
        </div>

        {user ? (
          <div className="bg-white rounded-2xl px-4 py-2.5 border border-[#3E2723]/10 flex items-center gap-3 shrink-0">
            <span className="text-xs text-[#6D4C41]">
              Signed in as <strong className="text-[#3E2723]">{user.email}</strong>
            </span>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="text-xs font-semibold text-[#E91E63] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowAuthCard((prev) => !prev)}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-[#3E2723]/15 hover:border-[#E91E63] hover:text-[#E91E63] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{showAuthCard ? 'Hide Sign In' : 'Sign In with Email'}</span>
          </button>
        )}
      </div>

      {!user && showAuthCard && (
        <div className="max-w-md bg-white rounded-3xl p-6 sm:p-7 border border-[#E91E63]/20 shadow-sm mb-8">
          <AuthForm
            title="Customer Account"
            subtitle="Sign in with email or Google to auto-fill details and track your orders."
            onSuccess={() => setShowAuthCard(false)}
          />
        </div>
      )}

      {cart.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#3E2723]/10 shadow-sm mb-12">
          <ShoppingBag className="w-10 h-10 text-[#E91E63] mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-[#3E2723] mb-2">Your order bag is empty</h2>
          <p className="text-sm text-[#6D4C41] mb-6">
            Explore our Classic, Premium, and Deluxe cakes to start building your celebration order.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('cakes')}
            className="btn-gradient px-6 py-3 rounded-xl text-sm font-semibold cursor-pointer"
          >
            Browse Cakes Gallery
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-14">
          {/* Cart Items */}
          <div className="lg:col-span-7 space-y-4">
            {cart.map((item) => (
              <div
                key={`${item.cakeId}-${item.sizeLabel}`}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-[#3E2723]/10 shadow-sm flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="w-full sm:w-28 aspect-[4/3] rounded-xl overflow-hidden shrink-0">
                  <CakeVisual
                    imageUrl={item.imageUrl}
                    name={item.cakeName}
                    tier={item.tier}
                    className="w-full h-full"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#6D4C41]">
                    {item.category} &middot; {item.tier} Tier &middot; {item.sizeLabel}
                  </p>
                  <h3 className="text-base font-semibold text-[#3E2723] truncate">
                    {item.cakeName}
                  </h3>
                  <p className="text-sm font-semibold text-[#E91E63] tabular-nums mt-1">
                    {formatKES(item.unitPrice)} each
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center border border-[#3E2723]/15 rounded-xl bg-[#FFF8F0]">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.cakeId, item.sizeLabel, -1)}
                      aria-label={`Decrease quantity of ${item.cakeName}`}
                      className="p-2 text-[#3E2723] hover:text-[#E91E63] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.cakeId, item.sizeLabel, 1)}
                      aria-label={`Increase quantity of ${item.cakeName}`}
                      className="p-2 text-[#3E2723] hover:text-[#E91E63] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[92px]">
                    <span className="text-sm font-bold text-[#3E2723] tabular-nums">
                      {formatKES(item.unitPrice * item.quantity)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.cakeId, item.sizeLabel)}
                    aria-label={`Remove ${item.cakeName}`}
                    className="p-2 text-[#6D4C41] hover:text-[#C2185B] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {/* Order Totals Summary */}
            <div className="bg-white rounded-2xl p-5 border border-[#3E2723]/10 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#6D4C41]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#3E2723]">{formatKES(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6D4C41]">
                <span>Eldoret Delivery</span>
                <span className="tabular-nums font-medium text-[#3E2723]">
                  {deliveryFee === 0 ? 'Free' : formatKES(deliveryFee)}
                </span>
              </div>
              <div className="border-t border-[#3E2723]/10 pt-2.5 flex justify-between text-base font-bold text-[#3E2723]">
                <span>Total Due</span>
                <span className="tabular-nums text-[#E91E63]">{formatKES(grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Checkout Form */}
          <form
            onSubmit={handleCheckout}
            className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-[#3E2723]/10 shadow-sm space-y-4"
          >
            <h2 className="text-xl font-bold text-[#3E2723]">Delivery &amp; Checkout Details</h2>

            <div>
              <label htmlFor="checkout-name" className="block text-xs font-medium text-[#3E2723] mb-1">
                Full Name
              </label>
              <input
                id="checkout-name"
                type="text"
                required
                maxLength={100}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g., Faith Chebet"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#3E2723] mb-1">
                  Phone Number
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  maxLength={24}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+254 799 474 782"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
                />
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-xs font-medium text-[#3E2723] mb-1">
                  Email Address
                </label>
                <input
                  id="checkout-email"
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
              <label htmlFor="checkout-address" className="block text-xs font-medium text-[#3E2723] mb-1">
                Delivery Address (Eldoret &amp; Surroundings)
              </label>
              <input
                id="checkout-address"
                type="text"
                required
                maxLength={300}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="e.g., Elgon View, Kapsoya, Annex, or Uganda Road"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm focus:outline-none focus:border-[#E91E63]"
              />
            </div>

            <div>
              <label htmlFor="checkout-date" className="block text-xs font-medium text-[#3E2723] mb-1">
                Delivery Date
              </label>
              <input
                id="checkout-date"
                type="date"
                required
                min={getTomorrowIso()}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm tabular-nums focus:outline-none focus:border-[#E91E63]"
              />
            </div>

            <div>
              <label htmlFor="checkout-message" className="block text-xs font-medium text-[#3E2723] mb-1">
                Custom Message on Cake (Optional)
              </label>
              <input
                id="checkout-message"
                type="text"
                maxLength={150}
                value={cakeMessage}
                onChange={(e) => setCakeMessage(e.target.value)}
                placeholder="e.g., Heri njema ya kuzaliwa, Neema!"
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
              className="btn-gradient w-full py-3.5 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Placing Order...' : `Confirm Order — ${formatKES(grandTotal)}`}
            </button>
          </form>
        </div>
      )}

      {/* Authenticated User's Order History */}
      {user && myOrders.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-2xl text-[#3E2723] mb-4">Your Recent Orders</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-2xl p-5 border border-[#3E2723]/10 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-bold text-[#3E2723] tabular-nums">{ord.orderNumber}</p>
                  <p className="text-xs text-[#6D4C41]">
                    Delivery: {ord.deliveryDate} &middot; {ord.items.length} item(s)
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#E91E63] tabular-nums">
                    {formatKES(ord.totalAmount)}
                  </p>
                  <p className="text-xs font-semibold text-[#3E2723]">{ord.status}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default CartPage;
