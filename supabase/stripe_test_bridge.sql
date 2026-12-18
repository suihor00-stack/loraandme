-- Optional after 004. Generates a new Stripe test callback key, invalidating the previous one.
-- Save the single result privately in Cloudflare preview secrets. Never send a screenshot.
with secret as materialized (select gen_random_uuid()::text||gen_random_uuid()::text as token),
saved as (insert into lora_preview.bridge(id,digest)
select true,sha256(convert_to(token,'UTF8')) from secret
on conflict(id) do update set digest=excluded.digest returning id)
select token as lora_order_token from secret,saved;
