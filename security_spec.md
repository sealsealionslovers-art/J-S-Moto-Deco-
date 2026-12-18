# JS Moto Deco — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **PII Isolation**: Customer orders (`/orders/{orderId}`) contain customer names, mobile numbers, and full delivery addresses. Only verified store admins (`isAdmin()`) can read, list, update, or delete orders.
2. **Public-Safe Order Tracking**: Order status tracking uses `/orderTracking/{trackingId}` keyed strictly by `{orderNumber}_{phone}` with NO personal names, phone numbers, or addresses stored inside the document. `allow list` is strictly `false` to prevent enumeration.
3. **Atomic Order Creation**: Creating an order in `/orders/{orderId}` requires `existsAfter(/databases/$(database)/documents/orderTracking/$(incoming().orderNumber + '_' + incoming().phone))` so both documents are written together in one atomic batch.
4. **Validated Guest Checkout**: Guest customers can create an order ONLY with `status == 'pending'`, a valid 11-digit Bangladeshi mobile number (`^01[3-9][0-9]{8}$`), bounded strings/arrays, and server timestamp (`createdAt == request.time`, `updatedAt == request.time`).
5. **Constrained Stock Decrement**: Non-admins can only update `/products/{productId}` to decrement `stock` (strictly `>= 0` and `< existing().stock`), increment `salesCount`, and set `updatedAt == request.time`.
6. **Verified Admin Gate**: `isAdmin()` requires `request.auth != null`, `request.auth.token.email_verified == true` for bootstrapped email matching, or explicit membership in `/admins/{uid}`.

## 2. Dirty Dozen Adversarial Payloads (Must Fail with PERMISSION_DENIED)
1. Unauthenticated `list` on `/orders` (PII scraping).
2. Unauthenticated `get` on `/orders/{orderId}` (PII leak).
3. Unauthenticated `list` on `/orderTracking` (Order enumeration).
4. Authenticated non-admin `create` on `/products/{productId}` (Catalog tampering).
5. Authenticated non-admin `update` on `/products/{productId}` modifying `price` or adding shadow field `discountHack: true`.
6. Unauthenticated `update` on `/products/{productId}` setting `stock: -5` or increasing `stock`.
7. Guest `create` on `/orders/{orderId}` with `status: 'confirmed'` or `'delivered'` (State shortcutting).
8. Guest `create` on `/orders/{orderId}` with invalid phone `"12345"` or 1MB `address` string (Resource poisoning).
9. Guest `create` on `/orders/{orderId}` without matching `/orderTracking/{orderNumber}_{phone}` in same batch (Sync vulnerability).
10. Unverified email claim spoofing admin email (`email_verified: false`).
11. Authenticated non-admin `create` on `/admins/{uid}` (Self-assigned RBAC escalation).
12. Authenticated non-admin `update` on `/settings/storefront` changing `bkashNumber` or `deliveryInsideKhulna`.
