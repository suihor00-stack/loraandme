-- Preview only. Run after 004. Safe to run again without resetting saved rates.
begin;
create table if not exists lora_preview.shipping (
  singleton boolean primary key check (singleton),
  revision integer not null default 1,
  rates jsonb not null
);
alter table lora_preview.shipping enable row level security;
revoke all on lora_preview.shipping from public,anon,authenticated;
insert into lora_preview.shipping(singleton,rates) values(true,
  '{"WM":{"fee":800,"threshold":25000},"EM":{"fee":1500,"threshold":30000},"SG":{"fee":800,"threshold":9000}}')
on conflict do nothing;

-- Existing orders keep their original totals and have no shipping snapshot.
alter table lora_preview.orders add column if not exists shipping jsonb;
create or replace function lora_preview.quote_delivery() returns trigger
language plpgsql set search_path='' as $$
declare
  config lora_preview.shipping;
  postcode text := new.customer->>'postcode';
  zone text;
  rate jsonb;
  fee int;
  threshold int;
  subtotal int := new.total; -- sum of validated selling prices in 004
begin
  if new.market='SG' and postcode ~ '^[0-9]{6}$' and postcode <> '000000' then
    zone := 'SG';
  elsif new.market='MY' and postcode ~ '^[0-9]{5}$' and left(postcode,2) not in ('00','92','99') then
    zone := case when left(postcode,2)::int >= 87 then 'EM' else 'WM' end;
  else
    raise exception 'shipping_address';
  end if;
  if new.customer->>'zone' is distinct from zone or new.customer->>'country' is distinct from new.market then
    raise exception 'shipping_address';
  end if;
  select * into strict config from lora_preview.shipping where singleton for share;
  rate := config.rates->zone;
  threshold := (rate->>'threshold')::int;
  fee := case when subtotal >= threshold then 0 else (rate->>'fee')::int end;
  if new.customer->'revision' is distinct from to_jsonb(config.revision)
    or new.customer->'fee' is distinct from to_jsonb(fee) then
    raise exception 'shipping_changed';
  end if;
  if subtotal+fee > 99999999 then raise exception 'invalid_cart'; end if;
  new.customer := new.customer - array['fee','revision','zone'];
  new.shipping := jsonb_build_object('zone',zone,'subtotal',subtotal,'fee',fee,
    'threshold',threshold,'revision',config.revision);
  new.total := subtotal+fee;
  return new;
end $$;
revoke all on function lora_preview.quote_delivery() from public,anon,authenticated;
drop trigger if exists quote_delivery on lora_preview.orders;
create trigger quote_delivery before insert on lora_preview.orders
for each row execute function lora_preview.quote_delivery();

create or replace function public.lora_shipping(op text,args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  z text;
  f text;
  r jsonb := args->'rates';
  v jsonb;
  result jsonb;
begin
  if op='rates' then
    return (select jsonb_build_object('revision',revision,'rates',rates) from lora_preview.shipping where singleton);
  end if;
  if not exists(select 1 from public.lora_admins where user_id=auth.uid()) then
    raise exception 'access_denied';
  end if;
  if op='checkout' then
    result := public.lora_order_preview('create',args);
    if result->>'shipping' is null then raise exception 'shipping_changed'; end if;
    return result;
  end if;
  if op is distinct from 'save' then raise exception 'access_denied'; end if;
  if jsonb_typeof(r) is distinct from 'object' or r-array['WM','EM','SG'] <> '{}'::jsonb then
    raise exception 'invalid_shipping';
  end if;
  foreach z in array array['WM','EM','SG'] loop
    if jsonb_typeof(r->z) is distinct from 'object' or (r->z)-array['fee','threshold'] <> '{}'::jsonb then
      raise exception 'invalid_shipping';
    end if;
    foreach f in array array['fee','threshold'] loop
      v:=r->z->f;
      if jsonb_typeof(v) is distinct from 'number' or v::text !~ '^[0-9]{1,8}$' then
        raise exception 'invalid_shipping';
      end if;
    end loop;
  end loop;
  update lora_preview.shipping set rates=r, revision=revision+1
    where singleton and to_jsonb(revision)=args->'revision'
    returning jsonb_build_object('revision',revision,'rates',rates) into result;
  if not found then raise exception 'shipping_changed'; end if;
  return result;
end $$;
revoke all on function public.lora_shipping(text,jsonb) from public;
grant execute on function public.lora_shipping(text,jsonb) to anon,authenticated;
notify pgrst,'reload schema';
commit;
select 'ready' as shipping_preview,revision from lora_preview.shipping;
