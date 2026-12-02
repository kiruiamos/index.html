import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { SEED_CAKES, SEED_REVIEWS } from '../data/seedCatalog';
import { Cake, ContactMessage, Order, OrderStatus, Review } from '../types';

export function formatKES(amount: number): string {
  return `KES ${Math.round(amount).toLocaleString('en-KE')}`;
}

export function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith('svg:') || trimmed.startsWith('/src/assets/images/')) {
    return trimmed;
  }
  if (trimmed.startsWith('data:image/jpeg;base64,') || trimmed.startsWith('data:image/png;base64,') || trimmed.startsWith('data:image/webp;base64,')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return 'svg:birthday-confetti';
  }
  return 'svg:birthday-confetti';
}

export async function fetchCakes(): Promise<{ cakes: Cake[]; seededInDb: boolean }> {
  try {
    const snap = await getDocs(collection(db, 'cakes'));
    if (snap.empty) {
      return { cakes: SEED_CAKES, seededInDb: false };
    }
    const loaded: Cake[] = snap.docs.map((d) => {
      const data = d.data() as Omit<Cake, 'id'>;
      return { id: d.id, ...data };
    });
    loaded.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.name.localeCompare(b.name));
    return { cakes: loaded, seededInDb: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'cakes');
  }
}

export async function seedCatalogToFirestore(): Promise<void> {
  try {
    const existing = await getDocs(collection(db, 'cakes'));
    if (!existing.empty) return;

    const batch = writeBatch(db);
    for (const cake of SEED_CAKES) {
      const ref = doc(db, 'cakes', cake.id);
      batch.set(ref, {
        name: cake.name,
        description: cake.description,
        category: cake.category,
        tier: cake.tier,
        flavor: cake.flavor,
        imageUrl: cake.imageUrl,
        sizes: cake.sizes,
        minPrice: cake.minPrice,
        maxPrice: cake.maxPrice,
        isFeatured: cake.isFeatured,
        isAvailable: cake.isAvailable,
        avgRating: cake.avgRating,
        reviewCount: cake.reviewCount,
        createdAt: serverTimestamp(),
      });
    }

    for (const review of SEED_REVIEWS) {
      const rRef = doc(db, 'reviews', review.id);
      batch.set(rRef, {
        cakeId: review.cakeId,
        cakeName: review.cakeName,
        reviewerName: review.reviewerName,
        rating: review.rating,
        comment: review.comment,
        userId: null,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'cakes');
  }
}

export async function syncKenyanCatalogToFirestore(): Promise<void> {
  try {
    const [existingCakesSnap, existingReviewsSnap] = await Promise.all([
      getDocs(collection(db, 'cakes')),
      getDocs(collection(db, 'reviews')),
    ]);

    const existingCakeTimestamps = new Map<string, unknown>();
    existingCakesSnap.docs.forEach((d) => {
      const data = d.data();
      if (data.createdAt) {
        existingCakeTimestamps.set(d.id, data.createdAt);
      }
    });

    const existingReviewTimestamps = new Map<string, unknown>();
    existingReviewsSnap.docs.forEach((d) => {
      const data = d.data();
      if (data.createdAt) {
        existingReviewTimestamps.set(d.id, data.createdAt);
      }
    });

    const batch = writeBatch(db);
    for (const cake of SEED_CAKES) {
      const ref = doc(db, 'cakes', cake.id);
      const prevCreatedAt = existingCakeTimestamps.get(cake.id);
      if (prevCreatedAt) {
        batch.set(ref, {
          name: cake.name,
          description: cake.description,
          category: cake.category,
          tier: cake.tier,
          flavor: cake.flavor,
          imageUrl: cake.imageUrl,
          sizes: cake.sizes,
          minPrice: cake.minPrice,
          maxPrice: cake.maxPrice,
          isFeatured: cake.isFeatured,
          isAvailable: cake.isAvailable,
          avgRating: cake.avgRating,
          reviewCount: cake.reviewCount,
          createdAt: prevCreatedAt,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, {
          name: cake.name,
          description: cake.description,
          category: cake.category,
          tier: cake.tier,
          flavor: cake.flavor,
          imageUrl: cake.imageUrl,
          sizes: cake.sizes,
          minPrice: cake.minPrice,
          maxPrice: cake.maxPrice,
          isFeatured: cake.isFeatured,
          isAvailable: cake.isAvailable,
          avgRating: cake.avgRating,
          reviewCount: cake.reviewCount,
          createdAt: serverTimestamp(),
        });
      }
    }

    for (const review of SEED_REVIEWS) {
      const rRef = doc(db, 'reviews', review.id);
      const prevCreatedAt = existingReviewTimestamps.get(review.id);
      batch.set(rRef, {
        cakeId: review.cakeId,
        cakeName: review.cakeName,
        reviewerName: review.reviewerName,
        rating: review.rating,
        comment: review.comment,
        userId: null,
        createdAt: prevCreatedAt ?? serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'cakes');
  }
}

export async function upsertCake(
  cakeData: Omit<Cake, 'id' | 'minPrice' | 'maxPrice' | 'avgRating' | 'reviewCount' | 'createdAt'>,
  existingCake?: Cake
): Promise<void> {
  const prices = cakeData.sizes.map((s) => s.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const safeImageUrl = sanitizeImageUrl(cakeData.imageUrl);

  const id = existingCake ? existingCake.id : `cake-${Date.now()}`;
  const ref = doc(db, 'cakes', id);

  try {
    if (existingCake) {
      await setDoc(ref, {
        name: cakeData.name.trim(),
        description: cakeData.description.trim(),
        category: cakeData.category,
        tier: cakeData.tier,
        flavor: cakeData.flavor.trim(),
        imageUrl: safeImageUrl,
        sizes: cakeData.sizes,
        minPrice,
        maxPrice,
        isFeatured: cakeData.isFeatured,
        isAvailable: cakeData.isAvailable,
        avgRating: existingCake.avgRating ?? 5.0,
        reviewCount: existingCake.reviewCount ?? 0,
        createdAt: existingCake.createdAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        name: cakeData.name.trim(),
        description: cakeData.description.trim(),
        category: cakeData.category,
        tier: cakeData.tier,
        flavor: cakeData.flavor.trim(),
        imageUrl: safeImageUrl,
        sizes: cakeData.sizes,
        minPrice,
        maxPrice,
        isFeatured: cakeData.isFeatured,
        isAvailable: cakeData.isAvailable,
        avgRating: 5.0,
        reviewCount: 0,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingCake ? OperationType.UPDATE : OperationType.CREATE, `cakes/${id}`);
  }
}

export async function deleteCake(cakeId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'cakes', cakeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cakes/${cakeId}`);
  }
}

export async function fetchReviews(): Promise<Review[]> {
  try {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    if (snap.empty) {
      return SEED_REVIEWS;
    }
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Review, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function submitReview(payload: {
  cakeId: string;
  cakeName: string;
  reviewerName: string;
  rating: number;
  comment: string;
  userId?: string | null;
}): Promise<Review> {
  const id = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const ref = doc(db, 'reviews', id);
  const docData = {
    cakeId: payload.cakeId,
    cakeName: payload.cakeName.trim(),
    reviewerName: payload.reviewerName.trim(),
    rating: Math.min(5, Math.max(1, Math.round(payload.rating))),
    comment: payload.comment.trim(),
    userId: payload.userId ?? null,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, docData);
    return { id, ...docData, createdAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

export async function placeOrder(payload: Omit<Order, 'id' | 'orderNumber' | 'status' | 'createdAt'>): Promise<Order> {
  const id = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const orderNumber = `ELDO-${String(Date.now()).slice(-6)}`;
  const ref = doc(db, 'orders', id);

  const docData = {
    orderNumber,
    customerName: payload.customerName.trim(),
    phone: payload.phone.trim(),
    email: payload.email.trim(),
    deliveryAddress: payload.deliveryAddress.trim(),
    deliveryDate: payload.deliveryDate,
    cakeMessage: payload.cakeMessage.trim(),
    items: payload.items,
    totalAmount: Number(payload.totalAmount),
    status: 'Pending' as OrderStatus,
    userId: payload.userId ?? null,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, docData);
    return { id, ...docData, createdAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
  }
}

export async function fetchOrdersForAdmin(): Promise<Order[]> {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Order, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchMyOrders(uid: string): Promise<Order[]> {
  try {
    const q = query(collection(db, 'orders'), where('userId', '==', uid), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Order, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'messages', id), {
      name: payload.name.trim(),
      email: payload.email.trim(),
      subject: payload.subject.trim(),
      message: payload.message.trim(),
      status: 'Unread',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `messages/${id}`);
  }
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  try {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ContactMessage, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'messages');
  }
}

export async function markMessageStatus(messageId: string, status: 'Read' | 'Unread'): Promise<void> {
  try {
    await updateDoc(doc(db, 'messages', messageId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `messages/${messageId}`);
  }
}

export async function deleteContactMessage(messageId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'messages', messageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `messages/${messageId}`);
  }
}
