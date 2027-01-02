# Alpha Store Backend & DB Roadmap

## Completed in Phase 1
- **Neon PostgreSQL async DB layer** (`backend/app/db/base.py`, `backend/app/db/session.py`).
- **SQLAlchemy 2.x models** (`backend/app/db/models/category.py`, `backend/app/db/models/product.py`):
  - `categories`
  - `products` (price/MRP in paise, bilingual fields, `main_image_url`, JSONB `attributes`)
  - `product_images` (multi-image gallery per product)
  - `inventory` (`quantity_available`, `quantity_reserved`, `low_stock_threshold`, non-negative check constraints)
  - `inventory_logs` (audit trail table ready for mutations)
- **Idempotent seed script** (`backend/app/db/seed.py`) with 6 categories and 10 products (including running shoes for chat recommendations).
- **Public catalog read APIs**:
  - `GET /api/v1/categories`
  - `GET /api/v1/products` (search, category, price range, `in_stock`, sort, pagination)
  - `GET /api/v1/products/{slug_or_id}`
- **Database-backed AI Chat**:
  - `POST /api/v1/chat` (JWT-protected) queries real in-stock products with image URLs and quantities from Neon Postgres.

---

## Remaining Plan

### Phase 2 — Alembic Migrations
1. Add `alembic>=1.14.0,<2.0.0` to `backend/requirements.txt`.
2. Run `alembic init -t async alembic` inside `backend/`.
3. Point `alembic/env.py` at `Base.metadata` and `settings.async_database_url`.
4. Generate the initial baseline migration (`alembic revision --autogenerate -m "create catalog and inventory tables"`) and run `alembic upgrade head`.
5. Remove `Base.metadata.create_all` from `app/db/seed.py` once Alembic manages schema creation.

### Phase 3 — Search & Query Indexes
- Add a PostgreSQL GIN index for full-text search on `products` (`to_tsvector('english', title_en || ' ' || desc_en)`) or enable `pg_trgm` for fuzzy `ILIKE` matching.
- Verify query plans for `GET /api/v1/products` with combined category + price + stock filters.

### Phase 4 — Protected Admin CRUD & Atomic Inventory Updates
Protect all mutation routes with `Depends(get_current_user)` plus an admin role/claim check:
- `POST /api/v1/products` — create product, image row(s), and initial inventory row in a single DB transaction.
- `PATCH /api/v1/products/{id}` — update metadata, pricing, `main_image_url`, `attributes`, or `is_active`.
- `POST /api/v1/products/{id}/images` & `DELETE /api/v1/products/{id}/images/{image_id}` — manage gallery images.
- `PATCH /api/v1/products/{id}/inventory` — atomic stock adjustment using conditional SQL updates (`quantity_available + :delta >= 0`) and append an `inventory_logs` entry (`restock`, `order`, `cancel`, `adjustment`).
- `DELETE /api/v1/products/{id}` — soft delete (`is_active = false`).

### Phase 5 — Frontend Catalog Cutover
1. Update `frontend/lib/api/catalog.ts` and Zod schemas to read directly from `GET /api/v1/products` and `GET /api/v1/categories` instead of DummyJSON/FreeAPI.
2. Update `ShoppingAssistant.tsx` to render `product.image_url` and live `quantity_available` returned by `POST /api/v1/chat`.
3. Update `ProductDetailClient.tsx` to render the full `images[]` gallery and `attributes` comparison specs.

### Phase 6 — Orders & Cart Persistence (Future)
- Add `carts`, `cart_items`, `orders`, `order_items`, and `addresses` tables keyed by Neon Auth user ID (`sub` string).
- Replace hardcoded order tracking in `POST /api/v1/chat` and `AccountClient.tsx` with real Postgres order queries scoped to `current_user.id`.
- Wire checkout to atomically reserve/decrement `inventory.quantity_available` and write `inventory_logs`.

### Phase 7 — Verification & CI
- Add `pytest` + `pytest-asyncio` tests covering:
  - JWT validation (valid, expired, wrong issuer, missing token).
  - `GET /api/v1/products` filters and pagination.
  - `POST /api/v1/chat` DB lookup and `401` when unauthenticated.
  - Atomic stock updates never driving `quantity_available` below `0`.
