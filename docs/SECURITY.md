# Security & RLS Matrix — BACHAT CLUB

## Row-Level Security (RLS) Matrix

| Table | Customer | Supplier | Admin |
|---|---|---|---|
| `profiles` | Read/update own row (cannot change `role`) | Read/update own row | Read/update all |
| `group_deals` | Read `OPEN` / public deals | CRUD own deals (tier/price edits blocked once participants > 0) | Read/update all |
| `deal_participants` | Read/insert/update own rows; public sees aggregate counts only | Read aggregate counts & fulfilment fields for own deals (no phone/address PII) | Read all |
| `orders` / `payments` | Read own orders & payments | Read limited fulfilment fields for own deals | Read all |
| `supplier_documents` | None | Read/insert own | Read all |
| `admin_logs` | None | None | Read/insert |

## Key Controls
1. **No client-submitted prices**: `join_deal` and `confirm_demo_payment` compute prices server-side via `get_deal_price(deal_id)`.
2. **Service role isolation**: `SUPABASE_SERVICE_ROLE_KEY` is never exposed to client bundles.
3. **Duplicate protection**: `UNIQUE (deal_id, user_id)` on `deal_participants` and `orders`.
4. **PII minimization**: Phone numbers and delivery addresses are excluded from public feeds and comments.
