# Orders and customers audit

| Feature | Status | Evidence |
| --- | --- | --- |
| Cart | Implemented | `src/components/cart-context.tsx` stores browser-local items and supports quantity and removal. `src/app/cart/page.tsx` renders the bag. |
| Checkout | Partially implemented | `src/components/checkout-page.tsx` collects delivery details and payment preference, then displays a review notice. It explicitly does not submit an order. |
| Payments | Not implemented | Payment preferences exist in checkout UI. No payment processing integration established. |
| Orders and status | Partially implemented | `src/app/account/orders` and `src/lib/account/server.ts` provide account order views and reads. Local migration declares orders, order_items and order_status_events. Checkout creation is absent. |
| Accounts | Partially implemented | `src/app/account`, `src/components/account/auth-forms.tsx` and `src/app/auth/callback/route.ts` provide customer account flows. Live behavior unverified. |
| Addresses | Partially implemented | `src/app/account/addresses/page.tsx`, `src/components/account/account-addresses-view.tsx` and `customer_addresses` migration declaration. |
| Shipping | Partially implemented | Checkout collects shipping details; orders migration includes tracking fields. Carrier fulfillment integration unverified. |
| Returns and refunds | Partially implemented | `src/app/account/returns` and `return_requests` declaration cover return requests. Refund status exists in orders; processing refunds is not established. |
| Discounts and coupons | Partially implemented | Cart promotional copy exists in `cart-context.tsx`; a redemption and pricing service was not established. |
| Wishlist | Implemented locally | `src/components/collection-wishlist-button.tsx` and `saved-items-page.tsx` use browser storage. Declared wishlist_items does not establish synchronization. |
| Support and certificates | Partially implemented | `src/app/account/support` and `certificates` expose views backed by account data helpers and local table declarations. |

## Dependencies
Order creation needs authoritative prices, stock allocation, currency and address snapshots, payment status and fulfillment rules. Define returns and refund workflows before building operator screens. Live data and deployment remain unverified.
