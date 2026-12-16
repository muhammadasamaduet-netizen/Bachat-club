-- BACHAT CLUB: Initial Schema, State Machines, Pricing RPCs, and RLS
-- Ordered, idempotent where possible.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Enums
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('customer', 'supplier', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE supplier_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE deal_status AS ENUM (
    'DRAFT', 'PENDING_APPROVAL', 'OPEN', 'LOCKED',
    'CLOSED_SUCCESS', 'FAILED', 'CANCELLED', 'FULFILLING', 'COMPLETED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE order_status AS ENUM (
    'PARTICIPATION_PENDING', 'GROUP_FORMING', 'TARGET_REACHED',
    'PAYMENT_PENDING', 'PAYMENT_CONFIRMED', 'PREPARING',
    'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE proposal_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'QUOTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Tables
CREATE TABLE IF NOT EXISTS neighbourhoods (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Peshawar',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_initial TEXT NOT NULL DEFAULT '',
  display_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'customer',
  neighbourhood_slug TEXT REFERENCES neighbourhoods(slug),
  phone TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  address TEXT NOT NULL,
  neighbourhood_slug TEXT NOT NULL REFERENCES neighbourhoods(slug),
  status supplier_status NOT NULL DEFAULT 'PENDING',
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS supplier_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  doc_type TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_categories (
  slug TEXT PRIMARY KEY,
  label TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  category_slug TEXT NOT NULL REFERENCES product_categories(slug),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  retail_price NUMERIC(12,2) NOT NULL CHECK (retail_price > 0),
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS group_deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE RESTRICT,
  neighbourhood_slug TEXT NOT NULL REFERENCES neighbourhoods(slug),
  tier_basis TEXT NOT NULL DEFAULT 'units' CHECK (tier_basis IN ('units', 'participants')),
  min_qty INTEGER NOT NULL CHECK (min_qty > 0),
  max_qty INTEGER NOT NULL CHECK (max_qty >= min_qty),
  per_user_min INTEGER NOT NULL DEFAULT 1 CHECK (per_user_min > 0),
  per_user_max INTEGER NOT NULL DEFAULT 5 CHECK (per_user_max >= per_user_min),
  total_committed_units INTEGER NOT NULL DEFAULT 0 CHECK (total_committed_units >= 0 AND total_committed_units <= max_qty),
  participant_count INTEGER NOT NULL DEFAULT 0 CHECK (participant_count >= 0),
  status deal_status NOT NULL DEFAULT 'DRAFT',
  deadline_at TIMESTAMPTZ NOT NULL,
  delivery_options TEXT[] NOT NULL DEFAULT ARRAY['pickup'],
  cancellation_terms TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS deal_price_tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID NOT NULL REFERENCES group_deals(id) ON DELETE CASCADE,
  min_qty INTEGER NOT NULL CHECK (min_qty > 0),
  max_qty INTEGER CHECK (max_qty IS NULL OR max_qty >= min_qty),
  unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price > 0),
  UNIQUE (deal_id, min_qty)
);

CREATE TABLE IF NOT EXISTS deal_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID NOT NULL REFERENCES group_deals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  fulfilment_type TEXT NOT NULL CHECK (fulfilment_type IN ('pickup', 'delivery')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (deal_id, user_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID NOT NULL REFERENCES group_deals(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_at_join NUMERIC(12,2) NOT NULL,
  final_unit_price NUMERIC(12,2),
  retail_price_at_creation NUMERIC(12,2) NOT NULL,
  status order_status NOT NULL DEFAULT 'GROUP_FORMING',
  payment_confirmed BOOLEAN NOT NULL DEFAULT false,
  fulfilment_type TEXT NOT NULL CHECK (fulfilment_type IN ('pickup', 'delivery')),
  neighbourhood_slug TEXT NOT NULL REFERENCES neighbourhoods(slug),
  is_demo BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (deal_id, user_id)
);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  method TEXT NOT NULL CHECK (method IN ('cash_pickup', 'cod', 'easypaisa', 'jazzcash')),
  amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
  idempotency_key TEXT UNIQUE NOT NULL,
  reference_id TEXT NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS group_deal_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  category_slug TEXT NOT NULL REFERENCES product_categories(slug),
  neighbourhood_slug TEXT NOT NULL REFERENCES neighbourhoods(slug),
  expected_qty INTEGER NOT NULL CHECK (expected_qty > 0),
  preferred_price NUMERIC(12,2) NOT NULL CHECK (preferred_price > 0),
  deadline_at TIMESTAMPTZ NOT NULL,
  description TEXT NOT NULL,
  status proposal_status NOT NULL DEFAULT 'PENDING',
  admin_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES group_deals(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS deal_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID NOT NULL REFERENCES group_deals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES profiles(id),
  action TEXT NOT NULL,
  target_table TEXT NOT NULL,
  target_id UUID,
  before_state JSONB,
  after_state JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_deals_feed ON group_deals(neighbourhood_slug, status, deadline_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_title_trgm ON products USING gin (title gin_trgm_ops);

-- Server-side pricing function (mirrors lib/pricing.ts)
CREATE OR REPLACE FUNCTION get_deal_price(p_deal_id UUID)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_units INTEGER;
  v_retail NUMERIC;
  v_price NUMERIC;
BEGIN
  SELECT gd.total_committed_units, p.retail_price
  INTO v_units, v_retail
  FROM group_deals gd
  JOIN products p ON p.id = gd.product_id
  WHERE gd.id = p_deal_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Deal not found';
  END IF;

  SELECT dpt.unit_price INTO v_price
  FROM deal_price_tiers dpt
  WHERE dpt.deal_id = p_deal_id
    AND GREATEST(1, v_units) >= dpt.min_qty
    AND (dpt.max_qty IS NULL OR GREATEST(1, v_units) <= dpt.max_qty)
  ORDER BY dpt.min_qty DESC
  LIMIT 1;

  RETURN LEAST(COALESCE(v_price, v_retail), v_retail);
END;
$$;

-- Atomic join_deal RPC
CREATE OR REPLACE FUNCTION join_deal(
  p_deal_id UUID,
  p_quantity INTEGER,
  p_fulfilment_type TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_deal group_deals%ROWTYPE;
  v_retail NUMERIC;
  v_unit_price NUMERIC;
  v_order_id UUID;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_deal FROM group_deals WHERE id = p_deal_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Deal not found'; END IF;
  IF v_deal.status <> 'OPEN' THEN RAISE EXCEPTION 'Deal is not OPEN'; END IF;
  IF v_deal.deadline_at <= now() THEN RAISE EXCEPTION 'Deal deadline passed'; END IF;
  IF p_quantity < v_deal.per_user_min OR p_quantity > v_deal.per_user_max THEN
    RAISE EXCEPTION 'Quantity out of per-user bounds';
  END IF;
  IF v_deal.total_committed_units + p_quantity > v_deal.max_qty THEN
    RAISE EXCEPTION 'Insufficient remaining capacity';
  END IF;

  INSERT INTO deal_participants (deal_id, user_id, quantity, fulfilment_type)
  VALUES (p_deal_id, v_uid, p_quantity, p_fulfilment_type);

  UPDATE group_deals
  SET total_committed_units = total_committed_units + p_quantity,
      participant_count = participant_count + 1,
      status = CASE WHEN total_committed_units + p_quantity >= max_qty THEN 'LOCKED'::deal_status ELSE status END,
      updated_at = now()
  WHERE id = p_deal_id;

  SELECT p.retail_price INTO v_retail FROM products p WHERE p.id = v_deal.product_id;
  v_unit_price := get_deal_price(p_deal_id);

  INSERT INTO orders (
    deal_id, user_id, quantity, unit_price_at_join,
    retail_price_at_creation, status, fulfilment_type, neighbourhood_slug, is_demo
  )
  VALUES (
    p_deal_id, v_uid, p_quantity, v_unit_price,
    v_retail, 'GROUP_FORMING', p_fulfilment_type, v_deal.neighbourhood_slug, v_deal.is_demo
  )
  RETURNING id INTO v_order_id;

  RETURN v_order_id;
END;
$$;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

-- Basic RLS Policies
CREATE POLICY "profiles_own_read" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "deals_public_read" ON group_deals FOR SELECT USING (status IN ('OPEN', 'LOCKED', 'CLOSED_SUCCESS', 'FULFILLING', 'COMPLETED', 'FAILED'));
CREATE POLICY "orders_own_read" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "notifications_own_read" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "notifications_own_update" ON notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "comments_public_read" ON deal_comments FOR SELECT USING (true);
CREATE POLICY "comments_auth_insert" ON deal_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
