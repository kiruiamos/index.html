# Security Specification — ELDO CAKES

## 1. Data Invariants
1. **Catalog Integrity (`/cakes`)**: Only verified administrators (`isAdmin()`) may create, update, or delete cakes. Every cake document must include valid category, quality tier (`Classic | Premium | Deluxe`), non-empty bounded `sizes` array (1–6 items), and `minPrice <= maxPrice`.
2. **Public Review Integrity (`/reviews`)**: Reviews contain no PII (no email/phone/address). Ratings must be integers between `1` and `5`. Comments and reviewer names are strictly length-bounded, `createdAt` must equal `request.time`, and shadow/extra keys are rejected via `hasOnly`. Only admins can update or delete reviews.
3. **Order PII Isolation (`/orders`)**: Orders contain customer PII (`phone`, `email`, `deliveryAddress`). Unauthenticated users and other customers can NEVER `get` or `list` orders. Only `isAdmin()` or the authenticated owner (`resource.data.userId == request.auth.uid`) may read an order. On creation, `status` must be `'Pending'`, `totalAmount > 0`, `items` must be non-empty (`1..25`), and `createdAt == request.time`. Only admins may transition order status or delete orders, and terminal states (`Delivered`, `Cancelled`) are locked unless overridden by an admin.
4. **Contact Inquiry PII Isolation (`/messages`)**: Contact messages contain `email` and message body. Only `isAdmin()` may `get`, `list`, `update`, or `delete` messages. Public creation enforces `status == 'Unread'`, `createdAt == request.time`, and strict field bounds.
5. **Admin Registry (`/admins`)**: Only verified admins may list, create, update, or delete admin records. Users may never self-assign admin privileges.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Cake Creation**: Guest POST to `/cakes/malicious-cake` -> DENIED (`!isAdmin()`).
2. **Cake Shadow Field Injection**: Admin POST to `/cakes/cake-99` with extra `{ isVerified: true }` -> DENIED (`hasOnly` check).
3. **Invalid Quality Tier**: Admin POST to `/cakes/cake-99` with `tier: "Ultra"` -> DENIED (enum check).
4. **Oversized Document ID Poisoning**: Write to `/reviews/<150-char string>` -> DENIED (`isValidId` <= 128 chars).
5. **Out-of-Bounds Rating**: Create `/reviews/rev-1` with `rating: 10` or `rating: 0` -> DENIED (`rating >= 1 && rating <= 5`).
6. **Client-Spoofed Timestamp**: Create `/reviews/rev-1` with `createdAt: "2020-01-01T00:00:00Z"` -> DENIED (`createdAt == request.time`).
7. **Guest Order List Scraping**: Unauthenticated `list` on `/orders` -> DENIED (`isAdmin()` or owner query required).
8. **Cross-User Order Read**: Authenticated user A reads user B's order `/orders/ord-b` -> DENIED (`resource.data.userId == request.auth.uid` fails).
9. **Pre-Confirmed Order Status Bypass**: Guest creates `/orders/ord-1` with `status: "Delivered"` -> DENIED (`status == 'Pending'` enforced).
10. **Negative / Zero Order Total**: Create `/orders/ord-1` with `totalAmount: -500` -> DENIED (`totalAmount > 0` enforced).
11. **Guest Reading Contact Messages**: Authenticated non-admin calls `list` on `/messages` -> DENIED (`isAdmin()` required).
12. **Self-Assigned Admin Escalation**: Authenticated non-admin writes `/admins/<myUid>` -> DENIED (`isAdmin()` required).
