-- HATTRICK Athletic Streetwear — Supabase PostgreSQL Schema
-- Run this script in Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  subtitle text not null default '',
  description text not null default '',
  category text not null check (category in ('tracksuits', 'hoodies', 'pants', 'tees', 'accessories')),
  collection_tag text not null default 'trending' check (collection_tag in ('trending', 'best_seller', 'new_arrival')),
  price numeric(10, 2) not null check (price >= 0),
  compare_at_price numeric(10, 2),
  images text[] not null default '{}',
  badge_text text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.products add column if not exists sort_order integer not null default 0;

-- 2. Product Variants (Size + Color + Stock)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null,
  color_name text not null,
  color_hex text not null default '#161C20',
  sku text unique not null,
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  unique (product_id, size, color_name)
);

-- 3. Shipping Rates by Governorate
create table if not exists public.shipping_rates (
  id uuid primary key default gen_random_uuid(),
  governorate text unique not null,
  fee numeric(10, 2) not null check (fee >= 0),
  estimated_days text not null default '2 - 4 أيام عمل',
  is_active boolean not null default true
);

-- 4. Promo Codes
create table if not exists public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(10, 2) not null check (discount_value > 0),
  min_order_amount numeric(10, 2) not null default 0,
  max_uses integer,
  used_count integer not null default 0,
  expires_at timestamptz,
  is_active boolean not null default true
);

-- 5. Flash Offers & Countdown
create table if not exists public.flash_offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  badge_text text not null default 'عرض لفترة محدودة',
  cta_text text not null default 'تسوق العرض الآن',
  cta_href text not null default '#collections',
  ends_at timestamptz not null,
  is_active boolean not null default true
);

-- 6. Orders (Guest COD + Tracking)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  tracking_token text unique not null,
  status text not null default 'pending' check (status in ('pending', 'preparing', 'shipped', 'delivered', 'cancelled')),
  customer_name text not null,
  customer_phone text not null,
  governorate text not null,
  address text not null,
  notes text,
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  discount_amount numeric(10, 2) not null default 0 check (discount_amount >= 0),
  shipping_fee numeric(10, 2) not null default 0 check (shipping_fee >= 0),
  total numeric(10, 2) not null check (total >= 0),
  promo_code text,
  payment_method text not null default 'cod' check (payment_method in ('cod')),
  bosta_tracking_number text,
  bosta_delivery_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders add column if not exists bosta_tracking_number text;
alter table public.orders add column if not exists bosta_delivery_id text;

-- 7. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  variant_id uuid not null references public.product_variants(id),
  product_name text not null,
  size text not null,
  color_name text not null,
  unit_price numeric(10, 2) not null,
  quantity integer not null check (quantity > 0),
  line_total numeric(10, 2) not null
);

-- 8. Store Settings (Shipping Mode & Free Shipping Threshold)
create table if not exists public.store_settings (
  id text primary key default 'default',
  shipping_mode text not null default 'bosta_live' check (shipping_mode in ('bosta_live', 'manual_rates')),
  free_shipping_threshold numeric(10, 2) not null default 0 check (free_shipping_threshold >= 0),
  store_config jsonb,
  updated_at timestamptz not null default now()
);

alter table public.store_settings add column if not exists store_config jsonb;

alter table public.store_settings enable row level security;
drop policy if exists "Public read store settings" on public.store_settings;
create policy "Public read store settings" on public.store_settings for select using (true);

insert into public.store_settings (id, shipping_mode, free_shipping_threshold)
values ('default', 'bosta_live', 0)
on conflict (id) do nothing;

-- Indexes
create index if not exists idx_products_slug on public.products(slug);
create index if not exists idx_variants_product on public.product_variants(product_id);
create index if not exists idx_orders_tracking_token on public.orders(tracking_token);

-- Enable Row Level Security
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.shipping_rates enable row level security;
alter table public.promo_codes enable row level security;
alter table public.flash_offers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Public Read Policies (Catalog, Shipping, Offers)
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products" on public.products for select using (is_active = true);

drop policy if exists "Public read active variants" on public.product_variants;
create policy "Public read active variants" on public.product_variants for select using (is_active = true);

drop policy if exists "Public read active shipping" on public.shipping_rates;
create policy "Public read active shipping" on public.shipping_rates for select using (is_active = true);

drop policy if exists "Public read active offers" on public.flash_offers;
create policy "Public read active offers" on public.flash_offers for select using (is_active = true);

-- Atomic COD Order Creation RPC (Runs with SECURITY DEFINER via Service Role)
create or replace function public.create_cod_order(
  p_customer_name text,
  p_customer_phone text,
  p_governorate text,
  p_address text,
  p_notes text,
  p_promo_code text,
  p_items jsonb,
  p_shipping_fee numeric default null
) returns jsonb
language plpgsql
security definer
as $$
declare
  v_item jsonb;
  v_variant record;
  v_shipping_fee numeric(10, 2);
  v_subtotal numeric(10, 2) := 0;
  v_discount numeric(10, 2) := 0;
  v_total numeric(10, 2) := 0;
  v_promo record;
  v_applied_promo text := null;
  v_order_id uuid;
  v_order_code text;
  v_tracking_token text;
  v_qty integer;
  v_free_threshold numeric(10, 2) := 0;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'السلة فارغة';
  end if;

  -- 1. Lookup Shipping Rate (prefer live Bosta fee if passed)
  if p_shipping_fee is not null and p_shipping_fee >= 0 then
    v_shipping_fee := p_shipping_fee;
  else
    select fee into v_shipping_fee
    from public.shipping_rates
    where governorate = p_governorate and is_active = true;

    if not found then
      raise exception 'المحافظة غير مدعومة حالياً للشحن';
    end if;
  end if;

  -- 2. Validate & Lock Variants
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'كمية غير صالحة';
    end if;

    select pv.id, pv.product_id, pv.size, pv.color_name, pv.stock, p.name, p.price, p.is_active as product_active
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = (v_item->>'variant_id')::uuid and pv.is_active = true
    for update;

    if not found or not v_variant.product_active then
      raise exception 'أحد المنتجات المختارة غير متاح حالياً';
    end if;

    if v_variant.stock < v_qty then
      raise exception 'الكمية المطلوبة غير متوفرة للمنتج: % (%)', v_variant.name, v_variant.size;
    end if;

    v_subtotal := v_subtotal + (v_variant.price * v_qty);
  end loop;

  -- 3. Validate Promo Code if provided
  if p_promo_code is not null and length(trim(p_promo_code)) > 0 then
    select * into v_promo
    from public.promo_codes
    where upper(code) = upper(trim(p_promo_code)) and is_active = true
    for update;

    if not found then
      raise exception 'كود الخصم غير صحيح أو منتهي';
    end if;

    if v_promo.expires_at is not null and v_promo.expires_at < now() then
      raise exception 'انتهت صلاحية كود الخصم';
    end if;

    if v_promo.max_uses is not null and v_promo.used_count >= v_promo.max_uses then
      raise exception 'تم استهلاك الحد الأقصى لكود الخصم';
    end if;

    if v_subtotal < v_promo.min_order_amount then
      raise exception 'الحد الأدنى لتطبيق الكود هو % ج.م', v_promo.min_order_amount;
    end if;

    if v_promo.discount_type = 'percentage' then
      v_discount := round((v_subtotal * v_promo.discount_value) / 100.0, 2);
    else
      v_discount := least(v_promo.discount_value, v_subtotal);
    end if;

    v_applied_promo := v_promo.code;

    update public.promo_codes
    set used_count = used_count + 1
    where id = v_promo.id;
  end if;

  select coalesce(free_shipping_threshold, 0) into v_free_threshold
  from public.store_settings
  where id = 'default';

  if v_free_threshold > 0 and v_subtotal >= v_free_threshold then
    v_shipping_fee := 0;
  end if;

  v_total := greatest(v_subtotal - v_discount, 0) + v_shipping_fee;
  v_order_code := 'HT-' || upper(substring(encode(gen_random_bytes(3), 'hex') from 1 for 6));
  v_tracking_token := encode(gen_random_bytes(10), 'hex');

  -- 4. Insert Order
  insert into public.orders (
    order_code, tracking_token, status, customer_name, customer_phone,
    governorate, address, notes, subtotal, discount_amount, shipping_fee,
    total, promo_code, payment_method
  ) values (
    v_order_code, v_tracking_token, 'pending', trim(p_customer_name), trim(p_customer_phone),
    p_governorate, trim(p_address), nullif(trim(coalesce(p_notes, '')), ''),
    v_subtotal, v_discount, v_shipping_fee, v_total, v_applied_promo, 'cod'
  ) returning id into v_order_id;

  -- 5. Insert Order Items & Decrement Stock
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;

    select pv.id, pv.product_id, pv.size, pv.color_name, p.name, p.price
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = (v_item->>'variant_id')::uuid;

    insert into public.order_items (
      order_id, product_id, variant_id, product_name, size, color_name,
      unit_price, quantity, line_total
    ) values (
      v_order_id, v_variant.product_id, v_variant.id, v_variant.name,
      v_variant.size, v_variant.color_name, v_variant.price, v_qty, v_variant.price * v_qty
    );

    update public.product_variants
    set stock = stock - v_qty
    where id = v_variant.id;
  end loop;

  return jsonb_build_object(
    'order_code', v_order_code,
    'tracking_token', v_tracking_token,
    'total', v_total
  );
end;
$$;

-- Storage Bucket for Product Images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images" on storage.objects
for select using (bucket_id = 'product-images');

-- Seed Shipping Rates (Egypt Governorates)
insert into public.shipping_rates (governorate, fee, estimated_days) values
  ('القاهرة', 55, '1 - 2 يوم عمل'),
  ('الجيزة', 55, '1 - 2 يوم عمل'),
  ('الإسكندرية', 65, '2 - 3 أيام عمل'),
  ('القليوبية', 60, '2 - 3 أيام عمل'),
  ('الدقهلية', 70, '2 - 4 أيام عمل'),
  ('الشرقية', 70, '2 - 4 أيام عمل'),
  ('الغربية', 70, '2 - 4 أيام عمل'),
  ('المنوفية', 70, '2 - 4 أيام عمل'),
  ('كفر الشيخ', 75, '3 - 4 أيام عمل'),
  ('البحيرة', 75, '3 - 4 أيام عمل'),
  ('الإسماعيلية', 75, '2 - 4 أيام عمل'),
  ('بورسعيد', 75, '2 - 4 أيام عمل'),
  ('السويس', 75, '2 - 4 أيام عمل'),
  ('الفيوم', 80, '3 - 5 أيام عمل'),
  ('بني سويف', 80, '3 - 5 أيام عمل'),
  ('المنيا', 85, '3 - 5 أيام عمل'),
  ('أسيوط', 90, '3 - 5 أيام عمل'),
  ('سوهاج', 95, '4 - 6 أيام عمل'),
  ('قنا', 95, '4 - 6 أيام عمل'),
  ('الأقصر', 100, '4 - 6 أيام عمل'),
  ('أسوان', 105, '4 - 6 أيام عمل'),
  ('البحر الأحمر', 105, '4 - 6 أيام عمل'),
  ('مطروح', 105, '4 - 6 أيام عمل')
on conflict (governorate) do nothing;

-- Seed Promo Codes
insert into public.promo_codes (code, discount_type, discount_value, min_order_amount) values
  ('HATTRICK10', 'percentage', 10, 500),
  ('DROP150', 'fixed', 150, 1200)
on conflict (code) do nothing;

-- Seed Active Flash Offer (48 hours from now)
insert into public.flash_offers (title, subtitle, badge_text, cta_text, cta_href, ends_at, is_active)
select
  'دروب سترايك الجديد — خصم يصل إلى 25%',
  'تشكيلة محدودة من الأطقم والهوديز الكاجوال بخامات قطنية ثقيلة وقصّات أوفرسايز عصرية.',
  'عرض لفترة محدودة',
  'تسوق العرض الآن',
  '#collections',
  now() + interval '48 hours',
  true
where not exists (select 1 from public.flash_offers);
