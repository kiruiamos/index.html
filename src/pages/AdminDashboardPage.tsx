import React, { useEffect, useState } from 'react';
import {
  Check,
  Database,
  Edit2,
  LogOut,
  MailCheck,
  MessageSquare,
  Package,
  Plus,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { onAuthStateChanged, sendEmailVerification, signOut, User } from 'firebase/auth';
import { ADMIN_EMAIL, auth } from '../lib/firebase';
import AuthForm from '../components/AuthForm';
import {
  CAKE_CATEGORIES,
  Cake,
  CakeCategory,
  CakeSize,
  ContactMessage,
  Order,
  OrderStatus,
  QualityTier,
} from '../types';
import {
  deleteCake,
  deleteContactMessage,
  fetchContactMessages,
  fetchOrdersForAdmin,
  formatKES,
  markMessageStatus,
  seedCatalogToFirestore,
  syncKenyanCatalogToFirestore,
  updateOrderStatus,
  upsertCake,
} from '../services/firestoreService';
import { PHOTO_ASSET_PRESETS, SVG_ILLUSTRATION_PRESETS } from '../data/seedCatalog';
import CakeVisual from '../components/CakeVisual';

interface AdminDashboardPageProps {
  cakes: Cake[];
  seededInDb: boolean;
  onRefreshCatalog: () => Promise<void>;
}

type AdminTab = 'cakes' | 'orders' | 'messages';

const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Confirmed', 'Baking', 'Delivered', 'Cancelled'];

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  cakes,
  seededInDb,
  onRefreshCatalog,
}) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authLoading, setAuthLoading] = useState(true);
  const [verifyNotice, setVerifyNotice] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('cakes');

  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  // Cake Form Modal / Editor state
  const [editingCake, setEditingCake] = useState<Cake | null>(null);
  const [showCakeForm, setShowCakeForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CakeCategory>('Birthday');
  const [tier, setTier] = useState<QualityTier>('Premium');
  const [flavor, setFlavor] = useState('');
  const [imageUrl, setImageUrl] = useState(PHOTO_ASSET_PRESETS[0].url);
  const [sizes, setSizes] = useState<CakeSize[]>([
    { label: '1kg', price: 2400 },
    { label: '2kg', price: 4000 },
  ]);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const isAuthorizedAdmin = Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const loadAdminData = async () => {
    setDataLoading(true);
    try {
      if (!seededInDb) {
        await seedCatalogToFirestore();
        await onRefreshCatalog();
      }
      const [ords, msgs] = await Promise.all([fetchOrdersForAdmin(), fetchContactMessages()]);
      setOrders(ords);
      setMessages(msgs);
    } catch {
      setStatusNote('Some admin data could not be loaded. Check your connection.');
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void loadAdminData();
    }
  }, [isAuthorizedAdmin]);

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    setVerifyNotice('');
    try {
      await sendEmailVerification(auth.currentUser);
      setVerifyNotice('Verification link sent. Check your inbox, then click Refresh Status.');
    } catch {
      setVerifyNotice('Please wait a moment before requesting another verification email.');
    }
  };

  const handleRefreshVerification = async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    setUser({ ...auth.currentUser } as User);
  };

  const handleSeedNow = async () => {
    setSeeding(true);
    try {
      await syncKenyanCatalogToFirestore();
      await onRefreshCatalog();
      setStatusNote('Kenyan cake varieties synced to Firestore database.');
    } finally {
      setSeeding(false);
    }
  };

  const openNewCakeForm = () => {
    setEditingCake(null);
    setName('');
    setDescription('');
    setCategory('Birthday');
    setTier('Premium');
    setFlavor('');
    setImageUrl(PHOTO_ASSET_PRESETS[0].url);
    setSizes([
      { label: '1kg', price: 2400 },
      { label: '2kg', price: 4000 },
    ]);
    setIsFeatured(false);
    setIsAvailable(true);
    setFormError('');
    setShowCakeForm(true);
  };

  const openEditCakeForm = (cake: Cake) => {
    setEditingCake(cake);
    setName(cake.name);
    setDescription(cake.description);
    setCategory(cake.category);
    setTier(cake.tier);
    setFlavor(cake.flavor);
    setImageUrl(cake.imageUrl);
    setSizes(cake.sizes.length > 0 ? cake.sizes : [{ label: '1kg', price: 1500 }]);
    setIsFeatured(cake.isFeatured);
    setIsAvailable(cake.isAvailable);
    setFormError('');
    setShowCakeForm(true);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a JPEG, PNG, or WebP image file.');
      return;
    }
    try {
      const dataUrl = await compressImageFile(file);
      if (dataUrl.length > 240000) {
        setFormError('Compressed image is still too large. Please pick a smaller file.');
        return;
      }
      setImageUrl(dataUrl);
      setFormError('');
    } catch {
      setFormError('Failed to process uploaded image.');
    }
  };

  const handleSaveCake = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (name.trim().length < 2) {
      setFormError('Cake name must be at least 2 characters.');
      return;
    }
    if (flavor.trim().length < 2) {
      setFormError('Flavor is required.');
      return;
    }
    if (description.trim().length < 5) {
      setFormError('Description must be at least 5 characters.');
      return;
    }
    const validSizes = sizes.filter((s) => s.label.trim().length > 0 && Number(s.price) > 0);
    if (validSizes.length === 0) {
      setFormError('Add at least one size with a positive price.');
      return;
    }

    setFormSaving(true);
    try {
      await upsertCake(
        {
          name,
          description,
          category,
          tier,
          flavor,
          imageUrl,
          sizes: validSizes.map((s) => ({ label: s.label.trim(), price: Number(s.price) })),
          isFeatured,
          isAvailable,
        },
        editingCake ?? undefined
      );
      await onRefreshCatalog();
      setShowCakeForm(false);
      setStatusNote(editingCake ? `Updated "${name}".` : `Added "${name}" to catalog.`);
    } catch {
      setFormError('Failed to save cake. Please check all fields.');
    } finally {
      setFormSaving(false);
    }
  };

  const handleDeleteCake = async (cake: Cake) => {
    await deleteCake(cake.id);
    await onRefreshCatalog();
    setStatusNote(`Removed "${cake.name}".`);
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatus(orderId, status);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const handleToggleMessageRead = async (msg: ContactMessage) => {
    const next = msg.status === 'Unread' ? 'Read' : 'Unread';
    await markMessageStatus(msg.id, next);
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, status: next } : m)));
  };

  const handleDeleteMessage = async (id: string) => {
    await deleteContactMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  if (authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#6D4C41]">
        Verifying admin session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 animate-fade-up">
        <div className="bg-white rounded-3xl p-7 sm:p-8 border border-[#3E2723]/10 shadow-sm">
          <AuthForm
            title="Staff & Admin Portal"
            subtitle={`Sign in with email or Google (${ADMIN_EMAIL}) to manage cakes, orders, and messages.`}
          />
        </div>
      </div>
    );
  }

  if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && !user.emailVerified) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 animate-fade-up">
        <div className="bg-white rounded-3xl p-8 border border-[#3E2723]/10 shadow-sm text-center">
          <MailCheck className="w-10 h-10 text-[#E91E63] mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#3E2723] mb-2">Verify Your Email Address</h1>
          <p className="text-sm text-[#6D4C41] mb-5">
            You signed in as <strong>{user.email}</strong>. Please click the verification link in your inbox so your admin session is verified.
          </p>
          {verifyNotice && (
            <p className="text-xs font-medium text-[#1B5E20] bg-[#E0FBF4] px-3.5 py-2.5 rounded-xl mb-4">
              {verifyNotice}
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleRefreshVerification}
              className="btn-gradient px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
            >
              I&rsquo;ve Verified &mdash; Refresh
            </button>
            <button
              type="button"
              onClick={handleResendVerification}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#3E2723]/15 hover:border-[#E91E63] cursor-pointer"
            >
              Resend Email
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#6D4C41] hover:text-[#3E2723] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 animate-fade-up">
        <div className="bg-white rounded-3xl p-8 border border-[#3E2723]/10 shadow-sm text-center">
          <ShieldAlert className="w-10 h-10 text-[#C2185B] mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#3E2723] mb-2">Restricted Admin Area</h1>
          <p className="text-sm text-[#6D4C41] mb-6">
            Signed in as <strong>{user.email}</strong>. Store management requires the owner account ({ADMIN_EMAIL}).
          </p>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#3E2723]/15 hover:border-[#E91E63] cursor-pointer"
          >
            Switch Account
          </button>
        </div>
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const unreadMessages = messages.filter((m) => m.status === 'Unread').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-4xl text-[#3E2723] mb-1">Admin Dashboard</h1>
          <p className="text-xs text-[#6D4C41]">Signed in as {user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedNow}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#FFD54F] text-[#3E2723] hover:bg-[#FFCA28] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            <span>
              {seeding ? 'Syncing...' : seededInDb ? 'Load Kenyan Varieties' : 'Sync Initial 24 Cakes'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#3E2723]/15 bg-white hover:border-[#E91E63] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {statusNote && (
        <div className="mb-6 bg-[#E0FBF4] border border-[#64FFDA] text-[#3E2723] px-4 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between">
          <span>{statusNote}</span>
          <button type="button" onClick={() => setStatusNote('')} className="font-bold cursor-pointer">
            &times;
          </button>
        </div>
      )}

      {/* Sales Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-[#3E2723]/10">
          <p className="text-xs text-[#6D4C41] mb-1">Active Sales Revenue</p>
          <p className="text-xl font-bold text-[#E91E63] tabular-nums">{formatKES(totalRevenue)}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#3E2723]/10">
          <p className="text-xs text-[#6D4C41] mb-1">Orders Queue</p>
          <p className="text-xl font-bold text-[#3E2723] tabular-nums">
            {orders.length} <span className="text-xs font-normal text-[#6D4C41]">({pendingOrders} Pending)</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#3E2723]/10">
          <p className="text-xs text-[#6D4C41] mb-1">Catalog Cakes</p>
          <p className="text-xl font-bold text-[#3E2723] tabular-nums">{cakes.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#3E2723]/10">
          <p className="text-xs text-[#6D4C41] mb-1">Customer Messages</p>
          <p className="text-xl font-bold text-[#3E2723] tabular-nums">
            {messages.length} <span className="text-xs font-normal text-[#6D4C41]">({unreadMessages} Unread)</span>
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="inline-flex p-1 bg-white rounded-xl border border-[#3E2723]/10 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('cakes')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === 'cakes' ? 'bg-[#E91E63] text-white' : 'text-[#3E2723] hover:bg-[#FFF8F0]'
            }`}
          >
            Manage Cakes ({cakes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'orders' ? 'bg-[#E91E63] text-white' : 'text-[#3E2723] hover:bg-[#FFF8F0]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Orders ({orders.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('messages')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'messages' ? 'bg-[#E91E63] text-white' : 'text-[#3E2723] hover:bg-[#FFF8F0]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Messages ({messages.length})</span>
          </button>
        </div>

        {activeTab === 'cakes' && (
          <button
            type="button"
            onClick={openNewCakeForm}
            className="btn-gradient px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Cake</span>
          </button>
        )}
      </div>

      {/* Add/Edit Cake Form */}
      {showCakeForm && activeTab === 'cakes' && (
        <form
          onSubmit={handleSaveCake}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E91E63]/25 shadow-sm mb-8 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#3E2723]">
              {editingCake ? `Edit: ${editingCake.name}` : 'Add New Cake'}
            </h2>
            <button
              type="button"
              onClick={() => setShowCakeForm(false)}
              className="text-xs font-semibold text-[#6D4C41] hover:text-[#3E2723] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Cake Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Flavor</label>
              <input
                type="text"
                required
                value={flavor}
                onChange={(e) => setFlavor(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CakeCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm"
              >
                {CAKE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Quality Tier</label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as QualityTier)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm"
              >
                <option value="Classic">Classic (800 – 1,800 KES)</option>
                <option value="Premium">Premium (2,000 – 4,500 KES)</option>
                <option value="Deluxe">Deluxe (5,000 – 15,000 KES)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-sm"
            />
          </div>

          {/* Image Upload or Preset Selector */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-3 aspect-[4/3] rounded-2xl overflow-hidden border border-[#3E2723]/10">
              <CakeVisual imageUrl={imageUrl} name={name || 'Preview'} tier={tier} className="w-full h-full" />
            </div>
            <div className="md:col-span-9 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="px-4 py-2 rounded-xl bg-[#F3E5F5] text-[#3E2723] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#E1BEE7]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Cake Photo</span>
                  <input type="file" accept="image/*" onChange={handleImageFileChange} className="sr-only" />
                </label>

                <select
                  aria-label="Choose studio photo or illustration preset"
                  value={imageUrl.startsWith('data:') ? '' : imageUrl}
                  onChange={(e) => {
                    if (e.target.value) setImageUrl(e.target.value);
                  }}
                  className="px-3 py-2 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-xs"
                >
                  <option value="">Choose Preset Visual...</option>
                  <optgroup label="Studio Photos">
                    {PHOTO_ASSET_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Cake Illustrations">
                    {SVG_ILLUSTRATION_PRESETS.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.label}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Or paste https:// image URL"
                className="w-full px-3.5 py-2 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-xs"
              />
            </div>
          </div>

          {/* Sizes & Prices */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium">Available Sizes &amp; Prices (KES)</label>
              {sizes.length < 6 && (
                <button
                  type="button"
                  onClick={() => setSizes((prev) => [...prev, { label: '3kg', price: 5000 }])}
                  className="text-xs font-semibold text-[#E91E63] cursor-pointer"
                >
                  + Add Size
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {sizes.map((s, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-[#FFF8F0] p-2 rounded-xl border border-[#3E2723]/10">
                  <input
                    type="text"
                    value={s.label}
                    onChange={(e) =>
                      setSizes((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                      )
                    }
                    placeholder="Size (e.g. 1kg)"
                    className="w-24 px-2 py-1.5 rounded-lg bg-white border border-[#3E2723]/10 text-xs"
                  />
                  <input
                    type="number"
                    min={100}
                    value={s.price}
                    onChange={(e) =>
                      setSizes((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, price: Number(e.target.value) } : item
                        )
                      )
                    }
                    placeholder="Price"
                    className="flex-1 min-w-0 px-2 py-1.5 rounded-lg bg-white border border-[#3E2723]/10 text-xs tabular-nums"
                  />
                  {sizes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSizes((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-[#C2185B] px-1.5 cursor-pointer"
                      aria-label="Remove size"
                    >
                      &times;
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="accent-[#E91E63]"
              />
              <span>Featured on Home Page</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="accent-[#E91E63]"
              />
              <span>Available for Order</span>
            </label>
          </div>

          {formError && (
            <p className="text-xs font-medium text-[#C2185B] bg-[#FCE4EC] px-3.5 py-2 rounded-xl">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={formSaving}
            className="btn-gradient px-6 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{formSaving ? 'Saving...' : editingCake ? 'Save Changes' : 'Create Cake'}</span>
          </button>
        </form>
      )}

      {/* Tab 1: Cakes Table */}
      {activeTab === 'cakes' && (
        <div className="bg-white rounded-3xl border border-[#3E2723]/10 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#3E2723]/10 text-xs text-[#6D4C41]">
                <th className="py-3.5 px-5 font-semibold">Cake</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold">Tier</th>
                <th className="py-3.5 px-4 font-semibold">Starting Price</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cakes.map((cake) => (
                <tr key={cake.id} className="border-b border-[#3E2723]/8 last:border-none hover:bg-[#FFF8F0]/60">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-14 aspect-[4/3] rounded-lg overflow-hidden shrink-0">
                        <CakeVisual imageUrl={cake.imageUrl} name={cake.name} tier={cake.tier} className="w-full h-full" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#3E2723]">{cake.name}</p>
                        <p className="text-xs text-[#6D4C41]">{cake.flavor}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#6D4C41]">{cake.category}</td>
                  <td className="py-3.5 px-4 text-xs font-medium text-[#3E2723]">{cake.tier}</td>
                  <td className="py-3.5 px-4 font-semibold tabular-nums">{formatKES(cake.minPrice)}</td>
                  <td className="py-3.5 px-4 text-xs">
                    {cake.isAvailable ? 'Available' : 'Sold Out'}
                    {cake.isFeatured ? ' · Featured' : ''}
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditCakeForm(cake)}
                      className="p-2 text-[#3E2723] hover:text-[#E91E63] cursor-pointer"
                      aria-label={`Edit ${cake.name}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCake(cake)}
                      className="p-2 text-[#6D4C41] hover:text-[#C2185B] cursor-pointer"
                      aria-label={`Delete ${cake.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 2: Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {dataLoading ? (
            <p className="text-sm text-[#6D4C41]">Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#3E2723]/10 text-sm text-[#6D4C41]">
              No customer orders have been placed yet.
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-2xl p-5 border border-[#3E2723]/10 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-bold text-[#3E2723] tabular-nums">{ord.orderNumber}</span>
                    <span className="text-[#6D4C41]">&middot;</span>
                    <span className="font-semibold text-[#3E2723]">{ord.customerName}</span>
                    <span className="text-[#6D4C41]">&middot;</span>
                    <span className="text-xs text-[#6D4C41] tabular-nums">{ord.phone}</span>
                  </div>
                  <p className="text-xs text-[#6D4C41]">
                    Delivery: <strong className="text-[#3E2723]">{ord.deliveryDate}</strong> to {ord.deliveryAddress}
                  </p>
                  <p className="text-xs text-[#3E2723]">
                    Items:{' '}
                    {ord.items.map((it) => `${it.quantity}× ${it.cakeName} (${it.sizeLabel})`).join(', ')}
                  </p>
                  {ord.cakeMessage && (
                    <p className="text-xs text-[#C2185B]">Inscription: &ldquo;{ord.cakeMessage}&rdquo;</p>
                  )}
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
                  <span className="text-base font-bold text-[#E91E63] tabular-nums">
                    {formatKES(ord.totalAmount)}
                  </span>
                  <select
                    aria-label={`Order status for ${ord.orderNumber}`}
                    value={ord.status}
                    onChange={(e) => handleOrderStatusChange(ord.id, e.target.value as OrderStatus)}
                    className="px-3 py-2 rounded-xl bg-[#FFF8F0] border border-[#3E2723]/15 text-xs font-semibold cursor-pointer"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Messages */}
      {activeTab === 'messages' && (
        <div className="space-y-4">
          {dataLoading ? (
            <p className="text-sm text-[#6D4C41]">Loading messages...</p>
          ) : messages.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#3E2723]/10 text-sm text-[#6D4C41]">
              No contact inquiries yet.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className="bg-white rounded-2xl p-5 border border-[#3E2723]/10 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6D4C41]">
                    <span className="font-semibold text-[#3E2723]">{msg.name}</span>
                    <span>&middot;</span>
                    <span>{msg.email}</span>
                    <span>&middot;</span>
                    <span className={msg.status === 'Unread' ? 'font-bold text-[#E91E63]' : ''}>
                      {msg.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#3E2723]">{msg.subject}</h3>
                  <p className="text-sm text-[#6D4C41] leading-relaxed">{msg.message}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleMessageRead(msg)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#3E2723]/15 hover:border-[#E91E63] cursor-pointer"
                  >
                    {msg.status === 'Unread' ? 'Mark Read' : 'Mark Unread'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteMessage(msg.id)}
                    aria-label="Delete message"
                    className="p-2 text-[#6D4C41] hover:text-[#C2185B] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
