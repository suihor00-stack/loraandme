/**
 * GET /api/market/detect
 *
 * 取代 artifacts/api-server 裡的同名路由。前端只需要知道客人在哪個市場
 * （馬來西亞 / 新加坡 / 其他），好決定顯示 RM 還是 S$。
 *
 * 那支 Express 路由做的事就是讀 CDN 注入的國碼標頭 —— 而我們本來就跑在
 * Cloudflare 上，它每個請求都附上 cf-ipcountry。所以這裡不需要伺服器，
 * 一個 Pages Function 就夠，而且是免費方案的一部分。
 *
 * 回傳的格式必須跟 src/lib/market-detection.ts 期望的一致。
 */

/** 只接受兩個大寫英文字母，排除 Cloudflare 用來表示「不知道」的那幾個代碼。 */
function normaliseCountry(raw) {
  if (typeof raw !== 'string') return null;
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return null;
  if (code === 'XX' || code === 'ZZ' || code === 'T1') return null;
  return code;
}

function marketFor(country) {
  if (country === 'MY') return 'MY';
  if (country === 'SG') return 'SG';
  return 'INTL';
}

const json = (body) =>
  new Response(JSON.stringify(body), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      // 每個訪客的國家不同，不能讓 CDN 把某個人的結果快取給其他人
      'cache-control': 'no-store',
    },
  });

export function onRequestGet(context) {
  const { request } = context;

  const country =
    normaliseCountry(request.cf && request.cf.country) ||
    normaliseCountry(request.headers.get('cf-ipcountry'));

  if (country) {
    return json({
      detected: true,
      countryCode: country,
      market: marketFor(country),
      source: 'proxy_header',
      fallbackApplied: false,
    });
  }

  // 讀不到國家就退回馬來西亞 —— 前端也有同樣的後備，兩邊一致。
  return json({
    detected: false,
    countryCode: null,
    market: 'MY',
    source: 'unavailable',
    fallbackApplied: true,
  });
}
