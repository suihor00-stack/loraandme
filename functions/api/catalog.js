export async function onRequestGet({ env }) {
  const headers = { "Cache-Control": "no-store" };
  try {
    if (!env.SUPABASE_PUBLISHABLE_KEY?.startsWith("sb_publishable_"))
      throw Error();
    const res = await fetch(
      env.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/rpc/lora_catalog",
      {
        headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY },
        signal: AbortSignal.timeout(7000),
      },
    );
    if (res.ok) return Response.json(await res.json(), { headers });
  } catch {}
  return Response.json(
    { error: "Catalog unavailable" },
    { status: 503, headers },
  );
}
