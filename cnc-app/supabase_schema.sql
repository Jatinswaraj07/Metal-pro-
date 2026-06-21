-- =============================================================
-- CNC Workshop Manager — Database Schema
-- Paste this entire file into Supabase SQL Editor and click RUN.
-- Safe to run once on a fresh project.
-- =============================================================

-- ---------- WORKSHOPS (one row per company/shop) ----------
create table if not exists workshops (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  join_code text not null unique, -- workers use this code to find their workshop
  created_at timestamptz default now()
);

-- ---------- WORKERS / MANAGERS (custom auth via name + PIN, not Supabase Auth) ----------
create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references workshops(id) on delete cascade,
  name text not null,
  pin_hash text not null,           -- sha256 hash of 4-digit pin, never store raw
  role text not null default 'worker' check (role in ('manager','worker')),
  permissions jsonb not null default '{"calculator":true,"jobcard":true,"billing":true}',
  active boolean not null default true,
  created_at timestamptz default now()
);
create index if not exists idx_members_workshop on members(workshop_id);

-- ---------- JOB CARDS ----------
create table if not exists job_cards (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references workshops(id) on delete cascade,
  created_by uuid references members(id),
  page_no text,
  party_name text,
  job_name text,
  start_date date,
  end_date date,
  start_time time,
  end_time time,
  machine_name text,
  operators_name text,
  program_no text,
  raw_material_size_x numeric,
  raw_material_size_y numeric,
  final_material_size_x numeric,
  final_material_size_y numeric,
  material_wt numeric,
  run_time_hours numeric,
  run_time_minutes numeric,
  qty numeric,
  delivery_date date,
  note text,
  status text not null default 'open' check (status in ('open','in_progress','completed','on_hold')),
  extra_fields jsonb not null default '[]', -- [{label, value}]
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_jobcards_workshop on job_cards(workshop_id);

-- ---------- JOB CARD LINE ITEMS (the operations table at bottom of paper card) ----------
create table if not exists job_card_items (
  id uuid primary key default gen_random_uuid(),
  job_card_id uuid not null references job_cards(id) on delete cascade,
  sr_no integer,
  operation text,        -- e.g. Drilling, Turning, Milling
  description text,
  qty numeric,
  remarks text,
  created_at timestamptz default now()
);
create index if not exists idx_jobitems_jobcard on job_card_items(job_card_id);

-- ---------- BILLING ----------
create table if not exists bills (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references workshops(id) on delete cascade,
  created_by uuid references members(id),
  job_card_id uuid references job_cards(id),
  bill_no text,
  bill_date date default current_date,
  party_name text,
  party_address text,
  party_gstin text,
  subtotal numeric default 0,
  tax_percent numeric default 0,
  tax_amount numeric default 0,
  discount numeric default 0,
  total numeric default 0,
  notes text,
  extra_fields jsonb not null default '[]',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_bills_workshop on bills(workshop_id);

-- ---------- BILL LINE ITEMS ----------
create table if not exists bill_items (
  id uuid primary key default gen_random_uuid(),
  bill_id uuid not null references bills(id) on delete cascade,
  description text,
  shape text,
  metal text,
  weight_kg numeric,
  qty numeric default 1,
  rate numeric default 0,
  amount numeric default 0,
  created_at timestamptz default now()
);
create index if not exists idx_billitems_bill on bill_items(bill_id);

-- ---------- BILL PHOTOS (up to 5 finished-product images per bill) ----------
create table if not exists bill_photos (
  id uuid primary key default gen_random_uuid(),
  bill_id uuid not null references bills(id) on delete cascade,
  storage_path text not null,
  created_at timestamptz default now()
);

-- ---------- ROW LEVEL SECURITY ----------
-- App uses a custom PIN-based login (not Supabase Auth), so we allow access
-- via the anon key and enforce workshop isolation in the app layer using the
-- workshop_id the member belongs to. RLS is enabled with permissive policies
-- scoped to authenticated anon usage; the app never exposes other workshops'
-- join codes or ids to the client beyond what's needed.

alter table workshops enable row level security;
alter table members enable row level security;
alter table job_cards enable row level security;
alter table job_card_items enable row level security;
alter table bills enable row level security;
alter table bill_items enable row level security;
alter table bill_photos enable row level security;

drop policy if exists "allow all workshops" on workshops;
create policy "allow all workshops" on workshops for all using (true) with check (true);

drop policy if exists "allow all members" on members;
create policy "allow all members" on members for all using (true) with check (true);

drop policy if exists "allow all job_cards" on job_cards;
create policy "allow all job_cards" on job_cards for all using (true) with check (true);

drop policy if exists "allow all job_card_items" on job_card_items;
create policy "allow all job_card_items" on job_card_items for all using (true) with check (true);

drop policy if exists "allow all bills" on bills;
create policy "allow all bills" on bills for all using (true) with check (true);

drop policy if exists "allow all bill_items" on bill_items;
create policy "allow all bill_items" on bill_items for all using (true) with check (true);

drop policy if exists "allow all bill_photos" on bill_photos;
create policy "allow all bill_photos" on bill_photos for all using (true) with check (true);

-- ---------- STORAGE BUCKET FOR PHOTOS ----------
insert into storage.buckets (id, name, public)
values ('bill-photos', 'bill-photos', true)
on conflict (id) do nothing;

drop policy if exists "public read bill photos" on storage.objects;
create policy "public read bill photos" on storage.objects
  for select using (bucket_id = 'bill-photos');

drop policy if exists "public upload bill photos" on storage.objects;
create policy "public upload bill photos" on storage.objects
  for insert with check (bucket_id = 'bill-photos');

drop policy if exists "public delete bill photos" on storage.objects;
create policy "public delete bill photos" on storage.objects
  for delete using (bucket_id = 'bill-photos');

-- ---------- AUTO updated_at TRIGGER ----------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_jobcards_updated on job_cards;
create trigger trg_jobcards_updated before update on job_cards
  for each row execute function set_updated_at();

drop trigger if exists trg_bills_updated on bills;
create trigger trg_bills_updated before update on bills
  for each row execute function set_updated_at();

-- =============================================================
-- Done. You should see 7 new tables in Table Editor:
-- workshops, members, job_cards, job_card_items, bills, bill_items, bill_photos
-- =============================================================
