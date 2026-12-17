-- Run once after 001. No product data is replaced. Existing listings default
-- to single-SKU. Each variant has one stock count shared across MY and SG.
begin;
alter table public.lora_products add column variants jsonb not null default '[]'
  check (jsonb_typeof(variants)='array' and jsonb_array_length(variants)<=60);
grant insert (variants), update (variants) on public.lora_products to authenticated;

-- Enforce SKU uniqueness, even for concurrent saves of different products.
create table public.lora_sku_registry (
  sku text primary key check (sku ~ '^[A-Z0-9][A-Z0-9_-]{0,47}$'),
  product_id text not null references public.lora_products(id) on delete cascade,
  variant_id uuid unique,
  colour text, size_label text,
  unique(product_id,colour,size_label)
);
alter table public.lora_sku_registry enable row level security;
revoke all on public.lora_sku_registry from public, anon, authenticated;
insert into public.lora_sku_registry(sku,product_id) select sku,id from public.lora_products;

create function public.lora_variant_totals() returns trigger
language plpgsql set search_path='' as $$
declare v jsonb;
begin
  if new.variants = '[]'::jsonb then return new; end if;
  for v in select value from jsonb_array_elements(new.variants) loop
    if not (v ?& array['id','sku','color','size','myr_cents','sgd_cents','stock','photo'])
      or jsonb_typeof(v->'id') <> 'string' or jsonb_typeof(v->'sku') <> 'string'
      or jsonb_typeof(v->'color') <> 'string' or jsonb_typeof(v->'size') <> 'string'
      or length(trim(v->>'color'))>48 or length(trim(v->>'size'))>48
      or length(trim(v->>'color')) + length(trim(v->>'size')) = 0
      or jsonb_typeof(v->'stock') <> 'number' or (v->>'stock')::int not between 0 and 1000000
      or jsonb_typeof(v->'myr_cents') <> 'number' or (v->>'myr_cents')::int not between 1 and 99999999
      or jsonb_typeof(v->'sgd_cents') <> 'number' or (v->>'sgd_cents')::int not between 1 and 99999999
      or jsonb_typeof(v->'photo') <> 'number' or (v->>'photo')::int not between 0 and jsonb_array_length(coalesce(new.specs->'gallery','[]'))
    then raise exception 'Invalid variant' using errcode='23514'; end if;
  end loop;
  select sum(stock), coalesce(min(myr_cents) filter(where stock>0),min(myr_cents)),
    coalesce(min(sgd_cents) filter(where stock>0),min(sgd_cents))
  into new.stock,new.myr_cents,new.sgd_cents
  from jsonb_to_recordset(new.variants) as vrow(stock int,myr_cents int,sgd_cents int);
  return new;
end $$;
revoke all on function public.lora_variant_totals() from public, anon, authenticated;
create trigger lora_totals before insert or update on public.lora_products
  for each row execute function public.lora_variant_totals();

create function public.lora_register_skus() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if tg_op='UPDATE' and old.sku=new.sku and old.variants=new.variants then return new; end if;
  delete from public.lora_sku_registry where product_id=new.id;
  insert into public.lora_sku_registry(sku,product_id) values(new.sku,new.id);
  insert into public.lora_sku_registry(sku,product_id,variant_id,colour,size_label)
    select value->>'sku',new.id,(value->>'id')::uuid,lower(trim(value->>'color')),lower(trim(value->>'size'))
    from jsonb_array_elements(new.variants);
  return new;
end $$;
revoke all on function public.lora_register_skus() from public, anon, authenticated;
create trigger lora_skus after insert or update on public.lora_products
  for each row execute function public.lora_register_skus();

-- Same public contract, with safe selection fields under specs.options.
create or replace function public.lora_catalog() returns table (
  id text, name text, category text, image text, note text, specs jsonb, moods text[],
  featured boolean, myr_cents integer, sgd_cents integer
) language sql stable security definer set search_path = '' as $$
  select p.id,p.name,p.category,p.image,p.note,
    (p.specs-'options') || jsonb_build_object('options',coalesce((
      select jsonb_agg(jsonb_build_object(
        'id',v->>'id','color',v->>'color','size',v->>'size','photo',v->'photo',
        'myr_cents',v->'myr_cents','sgd_cents',v->'sgd_cents','available',(v->>'stock')::int>0
      ) order by n) from jsonb_array_elements(p.variants) with ordinality as opts(v,n)
    ),'[]'::jsonb)),p.moods,p.featured,p.myr_cents,p.sgd_cents
  from public.lora_products p where p.published and (p.stock is null or p.stock > 0)
  order by p.position,p.id
$$;
notify pgrst, 'reload schema';
commit;
select count(*) as products, count(*) filter(where variants='[]'::jsonb) as single_sku
from public.lora_products;
