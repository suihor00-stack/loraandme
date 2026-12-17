import { useSyncExternalStore } from "react";
const english: Record<string, string> = {
  尺寸说明: "Size guide",
  项链: "Necklaces",
  耳饰: "Earrings",
  戒指: "Rings",
  手链: "Bracelets",
  日常: "Everyday",
  约会: "Date night",
  通勤: "Work days",
  礼物: "Gift",
  低敏: "Hypoallergenic",
  防水: "Water-resistant",
  抗氧化: "Tarnish-resistant",
  已下架: "Hidden",
  售罄: "Sold out",
  上架中: "Live",
  全部商品: "All",
  待盘点: "Uncounted",
  低库存: "Low stock",
  "未连接 Pages Functions": "Pages Functions unavailable",
  连接失败: "Connection failed",
  请稍后重试: "Please try again later",
  请重新登录: "Sign in again",
  商品管理: "Products",
  "登出失败，请重试": "Could not sign out. Please retry.",
  已保存: "saved",
  管理员登录: "Admin sign in",
  邮箱: "Email",
  密码: "Password",
  "正在连接…": "Connecting…",
  登录后台: "Sign in",
  仅限已授权的店铺管理员: "Authorized store administrators only",
  "离线体验 · 刷新后重置": "Offline demo · Resets on refresh",
  查看店铺: "View store",
  退出: "Sign out",
  新增商品: "Add product",
  搜索商品: "Search products",
  "搜索名称或 SKU": "Name or SKU",
  筛选分类: "Filter by category",
  全部分类: "All categories",
  刷新商品: "Refresh products",
  "商品 ·": "Products ·",
  分类: "Category",
  马来西亚: "Malaysia",
  新加坡: "Singapore",
  库存: "Stock",
  状态: "Status",
  规格: "Variant",
  "起价 ": "From ",
  没有符合条件的商品: "No products match your filters",
  清除筛选: "Clear filters",
  "单品或任一规格剩余 0 至 5 件计为低库存。待盘点表示库存未知，库存合计为 0 时商品会自动隐藏。":
    "Low stock includes products with 0–5 units of any variant. Uncounted stock is unknown. Products with zero total stock are hidden.",
  请至少添加一张商品照片: "Add at least one product photo",
  商品资料: "Product details",
  编辑商品: "Edit product",
  关闭: "Close",
  商品名称: "Product name",
  "网址代号（英文小写、数字和短横线）":
    "URL slug (lowercase letters, numbers and hyphens)",
  "马来西亚 · RM": "Malaysia · RM",
  "新加坡 · S$": "Singapore · S$",
  库存数量: "Stock quantity",
  上架: "Published",
  首页推荐: "Featured",
  "库存为 0 时自动隐藏，补货后已勾选上架的商品会恢复展示。":
    "Published products are hidden at zero stock and reappear once restocked.",
  "请先执行 003_variants.sql，再刷新后台":
    "Run 003_variants.sql first, then refresh the dashboard.",
  商品介绍: "Description",
  材质: "Material",
  尺寸: "Size",
  取消: "Cancel",
  "保存中…": "Saving…",
  保存商品: "Save product",
  "无法读取照片，请改用 JPG、PNG 或 WebP":
    "Cannot read this photo. Use JPG, PNG or WebP.",
  请换用较小的照片: "Try a smaller photo.",
  "压缩后仍超过 3 MB，请换用较小的照片":
    "Still over 3 MB after compression. Try a smaller photo.",
  "处理照片 ": "Processing photo ",
  "上传未完成，请重试": "Upload incomplete. Try again.",
  "每款最多 6 张，请减少选中的照片":
    "Select fewer photos. The limit is six per product.",
  "请使用每张不超过 15 MB 的 JPG、PNG 或 WebP":
    "Use JPG, PNG or WebP up to 15 MB each.",
  "请输入新的 /images/ 路径或完整 HTTPS 图片链接":
    "Enter a new /images/ path or a full HTTPS photo URL.",
  "每款最多 6 张": "Up to six photos per product.",
  商品照片: "Product photos",
  "商品照片 ": "Product photo ",
  "移除照片 ": "Remove photo ",
  "前移照片 ": "Move photo earlier ",
  主图: "Cover",
  设主图: "Set cover",
  "后移照片 ": "Move photo later ",
  选择或拖入照片: "Choose or drop photos",
  "JPG、PNG 或 WebP，每张最多 15 MB。": "JPG, PNG or WebP, up to 15 MB each. ",
  "离线体验仅本页预览。": "Previewed on this page only.",
  "保存时压缩并上传，持有链接的人可查看图片。移除照片不会删除云端文件。":
    "Photos are compressed and uploaded on save. Anyone with the link can view them. Removing a photo keeps its file in storage.",
  使用图片链接: "Use a photo link",
  图片地址: "Photo URL",
  "/images/ 或 https://": "/images/ or https://",
  添加: "Add",
  请为每个规格填写颜色或尺寸: "Enter a color or size for each variant.",
  "请检查重复的 SKU 或颜色尺寸组合":
    "Check for duplicate SKUs or color and size combinations.",
  颜色与尺寸: "Color and size",
  "每个组合使用独立 SKU，马新共用库存。添加规格后，商品库存按规格合计，售价显示有货规格的起价。":
    "Use a unique SKU for each combination. Malaysia and Singapore share stock. The list shows total stock and the lowest in-stock price for each market.",
  移除规格: "Remove variant",
  颜色: "Color",
  共用库存: "Shared stock",
  添加规格: "Add variant",
  请求来源无效: "Invalid request origin",
  数据过长: "Request too large",
  数据格式有误: "Invalid data format",
  "请先配置 Cloudflare Pages 的 Supabase 连接":
    "Configure Supabase in Cloudflare Pages first.",
  请填写邮箱及密码: "Enter your email and password.",
  "登录次数过多，请稍后再试": "Too many attempts. Try again later.",
  "账号或密码有误，或账号未启用":
    "Incorrect sign-in details or inactive account.",
  请检查管理员表及权限配置:
    "Check administrator permissions and table configuration.",
  此账号没有管理员权限: "This account does not have admin access.",
  "单张图片压缩后不能超过 3 MB": "Compressed photos must be under 3 MB.",
  请选择照片: "Choose a photo",
  "图片格式有误，请重新选择": "Invalid image format. Choose another photo.",
  图片超出存储限制: "Photo exceeds the storage limit.",
  "请确认已在 Supabase 运行 002_product_photos.sql 并检查图片上传权限":
    "Check that you ran 002_product_photos.sql in Supabase and have permission to upload.",
  "图片上传失败，请稍后重试": "Photo upload failed. Please retry.",
  找不到接口: "Endpoint not found",
  商品加载失败: "Could not load products",
  操作不支持: "Unsupported action",
  "请检查商品资料、图片地址、价格和库存":
    "Check product details, image URLs, prices and stock.",
  "请检查规格、库存及重复的 SKU": "Check variants, stock and duplicate SKUs.",
  版本号无效: "Invalid revision",
  请填写初始库存: "Enter the initial stock quantity.",
  "商品网址或 SKU 已被使用": "Product URL or SKU already in use.",
  "保存失败，请检查资料与权限":
    "Could not save. Check details and permissions.",
  "商品已被修改，请刷新后重试": "This product has changed. Refresh and retry.",
  "暂时无法连接数据库，请稍后再试": "Database unavailable. Try again later.",
};
const key = "lora-admin-language";
let lang = "zh";
try {
  if (localStorage.getItem(key) === "en") lang = "en";
} catch {}
const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function toggle() {
  lang = lang === "zh" ? "en" : "zh";
  try {
    localStorage.setItem(key, lang);
  } catch {}
  listeners.forEach((fn) => fn());
}
const translate = (text: string) =>
  english[text] ?? text.replace(/^处理照片 /, "Processing photo ");
const original = (text: string) => text;
export function useLanguage() {
  const current = useSyncExternalStore(subscribe, () => lang);
  return { lang: current, tr: current === "en" ? translate : original };
}
export function LanguageButton() {
  const { lang } = useLanguage();
  return (
    <button type="button" className="lmLanguage" onClick={toggle}>
      {lang === "zh" ? "English" : "中文"}
    </button>
  );
}
