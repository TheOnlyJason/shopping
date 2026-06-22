-- Atelier Dai — schema
-- Enums
create type product_kind as enum ('original', 'print');
create type product_status as enum ('draft', 'available', 'sold', 'archived');
create type order_status as enum ('pending', 'paid', 'fulfilled', 'shipped', 'delivered', 'cancelled', 'refunded');
create type source_type as enum ('own', 'supplier');

-- Collections
create table collections (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  sort int default 0,
  created_at timestamptz default now()
);

-- Products
create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text,
  description text,
  story text,
  artist text default 'Jason Dai',
  year int,
  medium text,
  category product_kind not null default 'original',
  status product_status not null default 'draft',
  featured boolean default false,
  hero_image text,
  images text[] default '{}',
  tags text[] default '{}',
  collection_id uuid references collections(id) on delete set null,
  -- resale / sourcing (future markup feature)
  source source_type not null default 'own',
  supplier_name text,
  supplier_url text,
  supplier_cost numeric(10,2),
  markup_type text check (markup_type in ('percent','fixed')),
  markup_value numeric(10,2),
  sort int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index products_status_idx on products(status);
create index products_collection_idx on products(collection_id);
create index products_featured_idx on products(featured);

-- Variants
create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  name text not null,
  sku text unique,
  price numeric(10,2) not null,
  compare_at_price numeric(10,2),
  currency text default 'usd',
  inventory integer not null default 1,
  is_original boolean default true,
  width_in numeric, height_in numeric, depth_in numeric, weight_oz numeric,
  supplier_cost numeric(10,2),
  position int default 0,
  created_at timestamptz default now()
);
create index variants_product_idx on product_variants(product_id);

-- Orders
create table orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique,
  email text,
  status order_status not null default 'pending',
  stripe_session_id text unique,
  stripe_payment_intent text,
  subtotal numeric(10,2),
  shipping numeric(10,2) default 0,
  tax numeric(10,2) default 0,
  total numeric(10,2),
  currency text default 'usd',
  customer_name text,
  shipping_address jsonb,
  carrier text,
  tracking_number text,
  tracking_url text,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index orders_status_idx on orders(status);
create index orders_created_idx on orders(created_at desc);

-- Order items
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  variant_id uuid references product_variants(id) on delete set null,
  title text,
  variant_name text,
  unit_price numeric(10,2),
  quantity int default 1,
  image text
);
create index order_items_order_idx on order_items(order_id);

-- updated_at trigger
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;
create trigger products_updated_at before update on products for each row execute function set_updated_at();
create trigger orders_updated_at before update on orders for each row execute function set_updated_at();

-- Row Level Security
alter table collections enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

create policy "public read collections" on collections for select to anon, authenticated using (true);
create policy "public read live products" on products for select to anon, authenticated using (status in ('available','sold'));
create policy "public read live variants" on product_variants for select to anon, authenticated
  using (exists (select 1 from products p where p.id = product_variants.product_id and p.status in ('available','sold')));
-- orders & order_items: no anon/authenticated policies => locked. Server uses service_role (bypasses RLS).

-- Storage bucket for future image uploads
insert into storage.buckets (id, name, public) values ('art','art', true) on conflict (id) do nothing;
create policy "public read art" on storage.objects for select to anon, authenticated using (bucket_id = 'art');
