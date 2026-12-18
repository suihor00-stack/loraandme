-- Run once after 003. Test ledger only. No updates to products, storage or auth.
begin;
create schema lora_preview;
revoke all on schema lora_preview from public,anon,authenticated;

create table lora_preview.orders (
  id uuid primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now()+interval '45 minutes'),
  member_id uuid,
  receipt_hash bytea not null,
  provider text not null check(provider in ('simulation','stripe_test')),
  market text not null check(market in ('MY','SG')),
  customer jsonb not null,
  items jsonb not null,
  total integer not null check(total between 1 and 99999999),
  state text not null default 'pending' check(state in
   ('pending','paid','shipped','delivered','cancelled','expired','refunding','refunded')),
  session_id text unique,
  payment_id text unique,
  paid_at timestamptz,
  carrier text, tracking text, shipped_at timestamptz,
  refund_id text unique, refunded_at timestamptz,
  history jsonb not null default '[]'
);
create index on lora_preview.orders(member_id,created_at);
alter table lora_preview.orders enable row level security;
revoke all on lora_preview.orders from public,anon,authenticated;
-- Only needed for test Stripe callbacks. The server token never appears in the shop.
create table lora_preview.bridge (id boolean primary key check(id), digest bytea not null);
revoke all on lora_preview.bridge from public,anon,authenticated;
alter table lora_preview.bridge enable row level security;

create function lora_preview.safe_order(o lora_preview.orders) returns jsonb
language sql stable set search_path='' as $$
  select (to_jsonb(o)-array['member_id','receipt_hash','session_id','payment_id','refund_id','history','items'])
   || jsonb_build_object('is_member',o.member_id is not null,'items',(select jsonb_agg(x-'sku'-'available_after') from jsonb_array_elements(o.items) x))
$$;

-- Serialize the short checkout transaction across both markets. Test stock is
-- on-hand minus pending and sold quantities. Never mutate the merchant's counts.
create view lora_preview.used as
select x->>'id' as line_id,sum((x->>'qty')::int)::int as qty
from lora_preview.orders o cross join lateral jsonb_array_elements(o.items) x
where o.state not in ('cancelled','expired') and (o.state<>'refunded' or o.shipped_at is not null)
 and not (o.provider='simulation' and o.state='pending' and o.expires_at<=now())
group by 1;
revoke all on lora_preview.used from public,anon,authenticated;

create function public.lora_order_preview(op text, args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  staff boolean := exists(select 1 from public.lora_admins where user_id=auth.uid());
  bridge boolean := exists(select 1 from lora_preview.bridge where digest=sha256(convert_to(args->>'token','UTF8')));
  oid uuid := (args->>'id')::uuid;
  o lora_preview.orders;
  p public.lora_products;
  x jsonb; v jsonb; selected jsonb := '[]'; keys text[] := '{}';
  cart_key text; qty int; available int; amount int; total_cents bigint:=0; label text;
  destination text:=args->>'market';
  new_state text; result jsonb;
begin
  if op='mine' and auth.uid() is not null then
    return coalesce((select jsonb_agg(
      case when t.state='pending' and t.provider='simulation' and t.expires_at<=now()
      then lora_preview.safe_order(t)||jsonb_build_object('state','expired')
      else lora_preview.safe_order(t) end order by t.created_at desc)
      from lora_preview.orders t where t.member_id=auth.uid()),'[]');
  end if;
  if op='receipt' then
    select * into o from lora_preview.orders where id=oid and
      (member_id=auth.uid() or (member_id is null and receipt_hash=sha256(convert_to(args->>'receipt','UTF8'))));
    if not found then raise exception 'access_denied'; end if;
    if o.provider='simulation' and o.state='pending' and o.expires_at<=now() then o.state:='expired'; end if;
    return lora_preview.safe_order(o);
  end if;
  if not staff and not (bridge and op in ('get','attach','paid','expire','refund_result')) then
    raise exception 'access_denied';
  end if;
  if op='list' then
    update lora_preview.orders set state='expired' where state='pending' and provider='simulation' and expires_at<=now();
    return coalesce((select jsonb_agg((to_jsonb(t)-'receipt_hash'-'session_id'-'payment_id'-'refund_id')
      order by t.created_at desc) from lora_preview.orders t),'[]');
  end if;
  if op='create' then
    perform pg_advisory_xact_lock(765491332);
    if oid is null or destination is null or destination not in ('MY','SG') or
       coalesce(length(args->>'receipt'),0)<32 or jsonb_typeof(args->'customer') is distinct from 'object'
       or jsonb_typeof(args->'lines') is distinct from 'array' or jsonb_array_length(args->'lines') not between 1 and 40
       then raise exception 'invalid_cart'; end if;
    select * into o from lora_preview.orders where id=oid;
    if found then
      if o.receipt_hash is distinct from sha256(convert_to(args->>'receipt','UTF8')) then raise exception 'duplicate_order'; end if;
      return to_jsonb(o)-'receipt_hash';
    end if;
    for x in select value from jsonb_array_elements(args->'lines') order by value->>'id' loop
      cart_key:=x->>'id'; qty:=(x->>'qty')::int;
      if cart_key is null or cart_key=any(keys) or qty is null or qty not between 1 and 99 then raise exception 'invalid_cart'; end if;
      keys:=array_append(keys,cart_key);
      select * into p from public.lora_products where id=split_part(cart_key,':',1) and published for share;
      if not found then raise exception 'unavailable'; end if;
      if p.variants='[]' then
        if p.id<>cart_key then raise exception 'unavailable'; end if;
        v:=to_jsonb(p); label:='';
      else
        select value into v from jsonb_array_elements(p.variants) where p.id||':'||(value->>'id')=cart_key;
        if not found then raise exception 'unavailable'; end if;
        label:=concat_ws(' / ',nullif(v->>'color',''),nullif(v->>'size',''));
      end if;
      available:=(v->>'stock')::int - coalesce((select u.qty from lora_preview.used u where u.line_id=cart_key),0);
      if available is null then raise exception 'uncounted: %',p.name; end if;
      if available<qty then raise exception 'insufficient_stock: %',p.name; end if;
      amount:=(v->>(case destination when 'MY' then 'myr_cents' else 'sgd_cents' end))::int;
      if (x->>'price')::int is distinct from amount then raise exception 'price_changed'; end if;
      total_cents:=total_cents+amount::bigint*qty;
      selected:=selected||jsonb_build_object('id',cart_key,'name',p.name,'variant',label,
        'qty',qty,'price',amount,'sku',v->>'sku','available_after',available-qty);
    end loop;
    if total_cents not between 1 and 99999999 then raise exception 'invalid_cart'; end if;
    insert into lora_preview.orders(id,member_id,receipt_hash,provider,market,customer,items,total,history)
    values(oid,(args->>'member')::uuid,sha256(convert_to(args->>'receipt','UTF8')),
      args->>'provider',destination,args->'customer',selected,total_cents,
      jsonb_build_array(jsonb_build_object('at',now(),'state','pending','by',auth.uid()))) returning * into o;
    return to_jsonb(o)-'receipt_hash';
  end if;
  select * into o from lora_preview.orders where id=oid for update;
  if not found or (not staff and o.provider<>'stripe_test') then raise exception 'access_denied'; end if;
  if op='get' then return to_jsonb(o)-'receipt_hash'; end if;
  if op='attach' and o.provider='stripe_test' and o.state='pending' and args->>'session' like 'cs_test_%'
    and (o.session_id is null or o.session_id=args->>'session') then
    update lora_preview.orders set session_id=args->>'session' where id=oid returning * into o;
    return to_jsonb(o)-'receipt_hash';
  end if;
  if op in ('paid','expire') and o.provider='stripe_test' and
     ((o.session_id is null and (op<>'expire' or o.expires_at>now())) or (args->>'session') is distinct from o.session_id) then raise exception 'session_mismatch'; end if;
  if op='paid' and o.paid_at is not null and o.payment_id=args->>'payment' then return to_jsonb(o)-'receipt_hash'; end if;
  if op='expire' and o.state in ('cancelled','expired') then return to_jsonb(o)-'receipt_hash'; end if;
  if op='paid' and o.state='pending' and (o.provider='stripe_test' or now()<o.expires_at)
    and (args->>'amount')::int=o.total and args->>'currency'=(case when o.market='MY' then 'myr' else 'sgd' end)
    and length(args->>'payment')>0 then
    o.paid_at:=now(); o.payment_id:=args->>'payment'; new_state:='paid';
  elsif op in ('cancel','expire') and o.state='pending' and (o.provider='simulation' or op='expire') then
    new_state:=case when op='cancel' or args->>'cancel'='true' then 'cancelled' else 'expired' end;
  elsif op='ship' and o.state='paid' and length(trim(args->>'carrier')) between 1 and 60
     and length(trim(args->>'tracking')) between 1 and 100 then
    o.carrier:=trim(args->>'carrier'); o.tracking:=trim(args->>'tracking'); o.shipped_at:=now(); new_state:='shipped';
  elsif op='deliver' and o.state='shipped' then new_state:='delivered';
  elsif op='refund' and o.state in ('paid','shipped','delivered') then o.refund_id:=null; new_state:='refunding';
  elsif op='refund_result' and o.state='refunding' and args->>'payment'=o.payment_id and
    (args->>'amount')::int=o.total and length(args->>'refund')>0 then
    o.refund_id:=args->>'refund';
    if args->>'status'='succeeded' then o.refunded_at:=now();new_state:='refunded';
    elsif args->>'status' in ('failed','canceled') then
      new_state:=o.history->-2->>'state';
    else new_state:='refunding'; end if;
  elsif op='refund_result' and o.state='refunded' and args->>'refund'=o.refund_id then return to_jsonb(o)-'receipt_hash';
  else raise exception 'invalid_transition'; end if;
  update lora_preview.orders t set state=new_state,paid_at=o.paid_at,payment_id=o.payment_id,
    carrier=o.carrier,tracking=o.tracking,shipped_at=o.shipped_at,refund_id=o.refund_id,refunded_at=o.refunded_at,
    history=case when t.state=new_state then t.history else t.history||jsonb_build_object('at',now(),'state',new_state,'by',auth.uid()) end
    where t.id=oid returning * into o;
  return to_jsonb(o)-'receipt_hash';
end $$;
revoke all on function public.lora_order_preview(text,jsonb) from public;
grant execute on function public.lora_order_preview(text,jsonb) to anon,authenticated;
notify pgrst,'reload schema';
commit;
select 'ready' as order_preview, count(*) as test_orders from lora_preview.orders;
