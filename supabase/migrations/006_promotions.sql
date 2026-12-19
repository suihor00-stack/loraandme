-- Run after 005. Preview only. Monetary values in cents, percentages in basis points.
begin;
create table if not exists lora_preview.promos (
  code text primary key check(code ~ '^[A-Z0-9_-]{2,32}$'),
  revision integer not null default 1,
  rule jsonb not null
);
create table if not exists lora_preview.cost_settings (
  singleton boolean primary key check(singleton),
  revision integer not null default 1,
  amounts jsonb not null default '{}'
);
insert into lora_preview.cost_settings(singleton) values(true) on conflict do nothing;
-- Keep all internal costs separate from orders and from public receipt functions.
create table if not exists lora_preview.order_costs (
  order_id uuid primary key references lora_preview.orders(id),
  revision integer not null default 1,
  estimate jsonb not null,
  actual jsonb not null default '{}'
);
alter table lora_preview.promos enable row level security;
alter table lora_preview.cost_settings enable row level security;
alter table lora_preview.order_costs enable row level security;
revoke all on lora_preview.promos,lora_preview.cost_settings,lora_preview.order_costs from public,anon,authenticated;
create index if not exists promo_usage on lora_preview.orders ((shipping->>'code')) where shipping ? 'code';

create or replace view lora_preview.redemptions as
 select shipping->>'code' as code,lower(trim(customer->>'email')) as email
 from lora_preview.orders where shipping ? 'code' and state not in ('cancelled','expired')
 and not (provider='simulation' and state='pending' and expires_at<=now());
revoke all on lora_preview.redemptions from public,anon,authenticated;

create or replace function lora_preview.check_rule(r jsonb) returns void
language plpgsql set search_path='' as $$
declare f text; v jsonb;
begin
 if not coalesce(jsonb_typeof(r)='object' and r->>'kind' in ('percent','fixed','delivery')
  and jsonb_typeof(r->'active')='boolean' and jsonb_typeof(r->'stack')='boolean'
  and jsonb_typeof(r->'zones')='array' and jsonb_array_length(r->'zones')>0
  and (r->'zones') <@ '["WM","EM","SG"]'::jsonb and jsonb_typeof(r->'exclude')='array'
  and jsonb_typeof(r->'start')='string' and jsonb_typeof(r->'end')='string',false)
  then raise exception 'invalid_promo'; end if;
 if coalesce(nullif(r->>'start','')::date,'-infinity') > coalesce(nullif(r->>'end','')::date,'infinity')
  then raise exception 'invalid_promo'; end if;
 foreach f in array array['percent','limit','perEmail','minMY','minSG','fixedMY','fixedSG','capMY','capSG'] loop
   v:=r->f;
   if jsonb_typeof(v) is distinct from 'number' or v::text !~ '^[0-9]{1,8}$' then raise exception 'invalid_promo'; end if;
 end loop;
 if r->>'kind'='percent' and (r->>'percent')::int not between 1 and 10000 then raise exception 'invalid_promo'; end if;
 if r->>'kind'='fixed' and (((r->'zones') ?| array['WM','EM'] and (r->>'fixedMY')::int=0)
    or ((r->'zones') ? 'SG' and (r->>'fixedSG')::int=0)) then raise exception 'invalid_promo'; end if;
end $$;

-- Preview uses the same arithmetic as final checkout. Only the latter receives
-- verified line prices and stock via 004 while holding its advisory lock.
create or replace function lora_preview.discount_quote(
 items jsonb, zone text, code text, email text, draft jsonb default null
) returns jsonb language plpgsql set search_path='' as $$
declare
 m text:=case when zone='SG' then 'SG' else 'MY' end;
 d date:=(now() at time zone 'Asia/Singapore')::date;
 r jsonb; rev int; cfg lora_preview.shipping; rate jsonb;
 subtotal bigint; eligible bigint; off bigint:=0; cap int; fee int; threshold int;
 used int; customer_used int; stack boolean; normal_fee int;
begin
 if zone is null or zone not in ('EM','WM','SG') or jsonb_typeof(items) is distinct from 'array'
    or jsonb_array_length(items) not between 1 and 40 then raise exception 'invalid_cart'; end if;
 if draft is null then
   select p.rule,p.revision into r,rev from lora_preview.promos p where p.code=discount_quote.code for share;
   if not found or not (r->>'active')::boolean or d<nullif(r->>'start','')::date or d>nullif(r->>'end','')::date then
     raise exception 'promo_unavailable'; end if;
   select count(*),count(*) filter(where u.email=lower(trim(discount_quote.email)))
     into used,customer_used from lora_preview.redemptions u where u.code=discount_quote.code;
   if ((r->>'limit')::int>0 and used>=(r->>'limit')::int)
     or ((r->>'perEmail')::int>0 and (coalesce(trim(email),'')='' or customer_used>=(r->>'perEmail')::int))
     then raise exception 'promo_limit'; end if;
 else
   r:=draft;
   perform lora_preview.check_rule(r);
 end if;
 if not ((r->'zones') ? zone) then raise exception 'promo_zone'; end if;
 select sum((x->>'price')::bigint*(x->>'qty')::int),
   coalesce(sum((x->>'price')::bigint*(x->>'qty')::int)
     filter(where not ((r->'exclude') ? split_part(x->>'id',':',1))),0)
   into subtotal,eligible from jsonb_array_elements(items) x;
 if subtotal is null or subtotal not between 1 and 99999999 then raise exception 'invalid_cart'; end if;
 if eligible<=0 or (r->>'kind'='delivery' and eligible<>subtotal) then raise exception 'promo_excluded'; end if;
 if eligible<(r->>('min'||m))::int then raise exception 'promo_min'; end if;
 select * into strict cfg from lora_preview.shipping where singleton for share;
 rate:=cfg.rates->zone;
 threshold:=(rate->>'threshold')::int;
 normal_fee:=(rate->>'fee')::int;
 if r->>'kind'='percent' then
   off:=round(eligible*(r->>'percent')::int/10000.0);
   cap:=(r->>('cap'||m))::int;
   if cap>0 then off:=least(off,cap); end if;
 elsif r->>'kind'='fixed' then
   off:=least(eligible,(r->>('fixed'||m))::int);
 end if;
 stack:=(r->>'stack')::boolean or r->>'kind'='delivery';
 fee:=case when r->>'kind'='delivery' or threshold=0 or (stack and subtotal-off>=threshold) then 0 else normal_fee end;
 if subtotal<=off or subtotal-off+fee>=subtotal+(case when subtotal>=threshold then 0 else normal_fee end)
    then raise exception 'promo_no_saving'; end if;
 return jsonb_build_object('zone',zone,'revision',cfg.revision,'subtotal',subtotal,'threshold',threshold,
   'fee',fee,'discount',off,'code',code,'stack',stack,'promoRevision',rev);
end $$;

create or replace function lora_preview.apply_promo() returns trigger
language plpgsql set search_path='' as $$
declare promo jsonb:=new.customer->'promo'; q jsonb;
begin
 if promo is null then return new; end if;
 q:=lora_preview.discount_quote(new.items,new.shipping->>'zone',promo->>'code',new.customer->>'email');
 if q is distinct from promo then raise exception 'promo_changed'; end if;
 new.shipping:=q;
 new.total:=(q->>'subtotal')::int-(q->>'discount')::int+(q->>'fee')::int;
 new.customer:=new.customer-'promo';
 return new;
end $$;
-- PostgreSQL applies same-kind triggers in name order, after quote_delivery.
drop trigger if exists validate_promo on lora_preview.orders;
create trigger validate_promo before insert on lora_preview.orders for each row execute function lora_preview.apply_promo();

create or replace function lora_preview.estimate(items jsonb,zone text,total int) returns jsonb
language plpgsql stable set search_path='' as $$
declare m text:=case when zone='SG' then 'SG' else 'MY' end; a jsonb; goods bigint;
begin
 select amounts into a from lora_preview.cost_settings where singleton;
 select case when count(*)=count(a->>('unit'||m||':'||(x->>'id')))
  then sum((a->>('unit'||m||':'||(x->>'id')))::bigint*(x->>'qty')::int) end
  into goods from jsonb_array_elements(items) x;
 return jsonb_build_object('goods',goods,'packing',a->('pack'||m),'delivery',a->('ship'||zone),
   'stripe',round(total::numeric*(a->>('pct'||m))::int/10000)+(a->>('base'||m))::int,
   'warning',coalesce((a->>'warning')::int,0));
end $$;
create or replace function lora_preview.capture_cost() returns trigger
language plpgsql set search_path='' as $$
begin
 insert into lora_preview.order_costs(order_id,estimate)
 values(new.id,lora_preview.estimate(new.items,new.shipping->>'zone',new.total));
 return new;
end $$;
drop trigger if exists capture_cost on lora_preview.orders;
create trigger capture_cost after insert on lora_preview.orders for each row execute function lora_preview.capture_cost();
revoke all on function lora_preview.check_rule(jsonb),
 lora_preview.discount_quote(jsonb,text,text,text,jsonb), lora_preview.apply_promo(),
 lora_preview.estimate(jsonb,text,int), lora_preview.capture_cost() from public,anon,authenticated;

create or replace function public.lora_promotions(op text,args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 c text:=upper(trim(args->>'code')); r jsonb:=args->'rule'; a jsonb:=args->'amounts';
 rev int:=(args->>'revision')::int; oid uuid:=(args->>'orderId')::uuid;
 k text; v jsonb; q jsonb; zone text:=args->>'zone'; lines jsonb:=args->'lines'; result jsonb;
begin
 if not exists(select 1 from public.lora_admins where user_id=auth.uid()) then raise exception 'access_denied'; end if;
 if op='quote' then
   return lora_preview.discount_quote(lines,zone,c,args->>'email');
 elsif op='forecast' then
   if r is null then raise exception 'invalid_promo'; end if;
   q:=lora_preview.discount_quote(lines,zone,c,'',r);
   return jsonb_build_object('quote',q,'estimate',lora_preview.estimate(lines,zone,
      (q->>'subtotal')::int-(q->>'discount')::int+(q->>'fee')::int));
 elsif op='save' then
   perform lora_preview.check_rule(r);
   if c is null or c !~ '^[A-Z0-9_-]{2,32}$' then raise exception 'invalid_promo'; end if;
   if rev=0 then
     insert into lora_preview.promos(code,rule) values(c,r) on conflict do nothing;
   else
     update lora_preview.promos set rule=r,revision=revision+1 where code=c and revision=rev;
   end if;
   if not found then raise exception 'edit_conflict'; end if;
 elsif op in ('costs','actual') then
   if jsonb_typeof(a) is distinct from 'object' then raise exception 'invalid_cost'; end if;
   for k,v in select * from jsonb_each(a) loop
     if (op='costs' and k !~ '^(unit(MY|SG):[a-zA-Z0-9_:-]+|ship(WM|EM|SG)|(pack|pct|base)(MY|SG)|warning)$')
       or (op='actual' and k not in ('goods','packing','delivery','stripe'))
       or jsonb_typeof(v)<>'number' or v::text !~ '^[0-9]{1,8}$'
       or ((k like 'pct%' or k='warning') and v::int>10000) then raise exception 'invalid_cost'; end if;
   end loop;
   if op='costs' then
     update lora_preview.cost_settings set amounts=a,revision=revision+1 where singleton and revision=rev;
     if not found then raise exception 'edit_conflict'; end if;
   else
     if rev=0 then
       insert into lora_preview.order_costs(order_id,estimate,actual)
         select id,'{}',a from lora_preview.orders where id=oid on conflict do nothing;
     else
       update lora_preview.order_costs set revision=revision+1,actual=a where order_id=oid and revision=rev;
     end if;
     if not found then raise exception 'edit_conflict'; end if;
   end if;
 elsif op not in ('config','detail') or op is null then raise exception 'access_denied'; end if;
 if op in ('actual','detail') then
   select to_jsonb(t)-'order_id' into result from lora_preview.order_costs t where order_id=oid;
   return coalesce(result,'{"revision":0,"actual":{},"estimate":{}}'::jsonb);
 end if;
 return jsonb_build_object('costs',(select to_jsonb(t)-'singleton' from lora_preview.cost_settings t where singleton),
  'promos',coalesce((select jsonb_agg(to_jsonb(p)||jsonb_build_object('used',
     (select count(*) from lora_preview.redemptions u where u.code=p.code)) order by p.code) from lora_preview.promos p),'[]'));
end $$;
revoke all on function public.lora_promotions(text,jsonb) from public,anon;
grant execute on function public.lora_promotions(text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
select 'ready' as promotions_preview,count(*) as promo_codes from lora_preview.promos;
