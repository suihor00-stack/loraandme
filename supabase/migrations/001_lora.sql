-- Run once as project owner in the Supabase SQL Editor. No account is promoted here.
begin;
create table public.lora_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.lora_admins enable row level security;
revoke all on public.lora_admins from public, anon, authenticated;
grant select on public.lora_admins to authenticated;
create policy "Read own membership" on public.lora_admins for select
  to authenticated using (user_id = (select auth.uid()));

create table public.lora_products (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,62}$' and id not in ('constructor','prototype')),
  sku text unique not null check (sku ~ '^[A-Z0-9][A-Z0-9_-]{0,47}$'),
  name text not null check (length(trim(name)) between 1 and 120),
  category text not null check (category in ('necklaces','earrings','bracelets','rings')),
  image text not null check (length(image) <= 1000 and (image ~ '^/images/[a-zA-Z0-9_./-]+$' or image ~ '^https://[^ /]+/[^ ]+$')),
  note text not null check (length(note) <= 1500),
  specs jsonb not null check (jsonb_typeof(specs) = 'object' and specs ?& array['material','size','hypoallergenic','waterResistant','tarnishResistant']
    and jsonb_typeof(specs->'material') = 'string' and jsonb_typeof(specs->'size') = 'string'
    and jsonb_typeof(specs->'hypoallergenic') = 'boolean' and jsonb_typeof(specs->'waterResistant') = 'boolean'
    and jsonb_typeof(specs->'tarnishResistant') = 'boolean'),
  moods text[] not null default '{}' check (moods <@ array['everyday','date-night','work-days','gift']),
  featured boolean not null default false,
  myr_cents integer not null check (myr_cents between 1 and 99999999),
  sgd_cents integer not null check (sgd_cents between 1 and 99999999),
  stock integer check (stock between 0 and 1000000), -- NULL = original uncounted sample
  published boolean not null default false,
  position integer not null default 1000,
  revision integer not null default 1
);
alter table public.lora_products enable row level security;
revoke all on public.lora_products from public, anon, authenticated;
grant select on public.lora_products to authenticated;
grant insert (id,sku,name,category,image,note,specs,moods,featured,myr_cents,sgd_cents,stock,published),
      update (sku,name,category,image,note,specs,moods,featured,myr_cents,sgd_cents,stock,published)
  on public.lora_products to authenticated;
create policy "Catalog staff" on public.lora_products to authenticated
  using (exists (select 1 from public.lora_admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.lora_admins where user_id = (select auth.uid())));

create function public.lora_bump() returns trigger language plpgsql set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  return new;
end $$;
revoke all on function public.lora_bump() from public, anon, authenticated;
create trigger bump_revision before update on public.lora_products
  for each row execute function public.lora_bump();

-- The only anonymous operation. Deliberately omit SKU, quantity, drafts and revision.
create function public.lora_catalog() returns table (
  id text, name text, category text, image text, note text, specs jsonb, moods text[],
  featured boolean, myr_cents integer, sgd_cents integer
) language sql stable security definer set search_path = '' as $$
  select p.id,p.name,p.category,p.image,p.note,p.specs,p.moods,p.featured,p.myr_cents,p.sgd_cents
  from public.lora_products p where p.published and (p.stock is null or p.stock > 0)
  order by p.position,p.id
$$;
revoke all on function public.lora_catalog() from public, anon, authenticated;
grant execute on function public.lora_catalog() to anon, authenticated;
insert into public.lora_products (id,sku,name,category,image,note,specs,moods,featured,myr_cents,sgd_cents,stock,published,position,revision) values
('little-heart','LITTLE-HEART','Fine Pendant Necklace','necklaces','/images/v2-p-necklace.jpg','I picked this as the easiest starting layer; wear it alone at the collarbone or under an open shirt.','{"material":"316L stainless steel, 18K gold plated","hypoallergenic":true,"waterResistant":true,"tarnishResistant":true,"size":"40 cm + 5 cm extender"}',array['everyday','gift'],true,4900,1500,null,true,1,1),
('pearl-drop','PEARL-DROP','Pearl Drop Earrings','earrings','/images/v2-p-earrings.jpg','I love the soft contrast here; pull your hair back and let them catch the light from desk to dinner.','{"material":"Freshwater pearl, 316L steel hooks, 18K gold plated","hypoallergenic":true,"waterResistant":false,"tarnishResistant":true,"size":"Drop 2.8 cm"}',array['date-night','work-days'],true,3900,1200,null,true,2,1),
('stack-trio','STACK-TRIO','Stacking Ring Trio','rings','/images/v2-p-rings.jpg','I picked a set you can make your own; stack all three on one finger or split them across your hand.','{"material":"316L stainless steel, 18K gold plated","hypoallergenic":true,"waterResistant":true,"tarnishResistant":true,"size":"US 5 / 6 / 7, band 1.5 mm"}',array['everyday'],true,4500,1400,null,true,3,1),
('starry-bracelet','STARRY-BRACELET','Fine Chain Bracelet','bracelets','/images/v2-p-bracelet.jpg','The barely-there chain is why I reach for it; wear it on its own or beside your watch.','{"material":"316L stainless steel, 18K gold plated","hypoallergenic":true,"waterResistant":true,"tarnishResistant":true,"size":"16 cm + 3 cm extender"}',array['everyday','gift'],true,3500,1100,null,true,4,1),
('huggie-hoops','HUGGIE-HOOPS','Mini Huggie Hoops','earrings','/images/v2-ear.jpg','I chose these for the just-right scale; they make a clean little finish with hair up or down.','{"material":"316L stainless steel, 18K gold plated","hypoallergenic":true,"waterResistant":true,"tarnishResistant":true,"size":"Inner diameter 9 mm"}',array['everyday','work-days'],true,2900,900,null,true,5,1),
('layer-set','LAYER-SET','Two-Layer Chain Set','necklaces','/images/v2-neck.jpg','Two lengths give you that finished look in one step; wear with a simple neckline and call it done.','{"material":"316L stainless steel, 18K gold plated","hypoallergenic":true,"waterResistant":true,"tarnishResistant":true,"size":"38 cm and 45 cm"}',array['date-night','gift'],true,6900,2100,null,true,6,1),
('pearl-ring','PEARL-RING','Single Pearl Ring','rings','/images/v2-p-rings.jpg','A small pearl feels a little unexpected; let it be the only ring on your hand for dinner.','{"material":"Freshwater pearl, 316L stainless steel, 18K gold plated","hypoallergenic":true,"waterResistant":false,"tarnishResistant":true,"size":"Adjustable, fits US 5–8"}',array['date-night'],false,3200,1000,null,true,7,1),
('name-bar','NAME-BAR','Slim Bar Necklace','necklaces','/images/v2-p-necklace.jpg','I like its clean, unfussy line for busy days; let it peek out above a shirt collar.','{"material":"316L stainless steel, 18K gold plated","hypoallergenic":true,"waterResistant":true,"tarnishResistant":true,"size":"42 cm, bar 2.5 cm"}',array['work-days'],false,5500,1700,null,true,8,1),
('sparkle-studs','SPARKLE-STUDS','Crystal Studs','earrings','/images/v2-p-earrings.jpg','For the days you want a tiny point of light; wear them with anything, especially a second piercing.','{"material":"Cubic zirconia, 316L steel posts, 18K gold plated","hypoallergenic":true,"waterResistant":true,"tarnishResistant":true,"size":"Stone 4 mm"}',array['everyday','gift'],false,1900,600,null,true,9,1),
('pearl-bracelet','PEARL-BRACELET','Pearl Bead Bracelet','bracelets','/images/v2-wrist.jpg','I love the mix of pearl and gold; it sits softly beside a watch or looks lovely on its own.','{"material":"Freshwater pearls, 18K gold plated beads, stretch cord","hypoallergenic":true,"waterResistant":false,"tarnishResistant":true,"size":"Stretch, fits 15–17 cm wrist"}',array['date-night','gift'],false,4200,1300,null,true,10,1),
('dome-ring','DOME-RING','Soft Dome Ring','rings','/images/v2-hand.jpg','A little more shape without feeling loud; I wear it alone on a hand that’s otherwise bare.','{"material":"316L stainless steel, 18K gold plated","hypoallergenic":true,"waterResistant":true,"tarnishResistant":true,"size":"US 6 / 7, width 6 mm"}',array['work-days'],false,3800,1200,null,true,11,1),
('charm-bundle','CHARM-BUNDLE','Charm Bracelet Set','bracelets','/images/v2-p-bracelet.jpg','I picked this when one small detail won’t do; wear the charms together for an easy personal touch.','{"material":"316L stainless steel, 18K gold plated","hypoallergenic":true,"waterResistant":true,"tarnishResistant":true,"size":"17 cm + 3 cm extender, 3 charms"}',array['gift'],false,8900,2700,null,true,12,1);
commit;
