# Lora & Me 商品后台 · 颜色、尺寸与共用库存

此包基于 GitHub 的 suihor00-stack/loraandme，版本 1482beb。保留现有店铺设计、市场判断、美元待定及关闭结账的状态。后台提供商品、相册、单规格或多规格库存管理，马新价格分别设置。未启用订单、收款、自动扣库存、云端文件删除或商品删除操作。

## 1  先确认数据库和账号

在 Supabase 选中 loraandme。截图中的 main 属于生产环境。建议先用测试项目完成以下步骤。若使用现有项目，请确认允许创建以下对象并先保存已有数据。Supabase 的 GitHub 连接可以留空。

1. 在 SQL Editor 的 New query 中粘贴 supabase/migrations/001_lora.sql，核对项目后只运行一次。此事务创建 lora_products 和 lora_admins 两张表、RLS 策略、版本触发器和公开的 lora_catalog() 函数，导入 12 款原站示例商品。重名会报错，脚本不会删除或覆盖现有表。若之前已执行成功，无需再运行。
2. 打开 Table Editor，确认 lora_products 有 12 行、lora_admins 为空。示例商品按原站可见，库存 NULL 表示待盘点。公开函数只返回已上架且库存非零或待盘点的商品资料。材质、低敏等属性来自原站示例，请在正式开卖前逐一核实。
3. 在 Authentication → Users → Add user 创建自己控制的邮箱账号，设置独立的强密码，确保邮箱已确认。后台使用该账号登录。不要使用数据库密码。若项目只供内部管理使用，可在 Auth 设置关闭公众注册。
4. 从 Users 复制该用户的 User UID。在新的 SQL 查询中将下方占位符替换成自己的 UID 并执行。没有任何账号会自动成为管理员。此账号可以修改所有商品。

```sql
insert into public.lora_admins(user_id)
values ('替换为管理员的用户UUID'::uuid);
```

若要撤回权限，在 Table Editor 中仅删除 lora_admins 对应的授权行。登录会话最长一小时，过期后需重新登录。该版本未实现多因素登录，正式启用前建议在 Cloudflare 限制 /api/admin/login 的请求频率。

## 启用本机照片上传

已运行 001_lora.sql 的项目请勿重新建表。在同一 Supabase 项目的 SQL Editor 新建查询，仅运行一次 supabase/migrations/002_product_photos.sql。结果应显示 lora-product-photos、true 和 3145728。脚本只创建一个公开读取的商品图片桶，并添加限定管理员在 catalog/ 下新增 JPEG 的策略。启用前请检查项目现有 Storage 策略是否对其他用户授予跨桶权限。无需新增密钥。只使用链接时不需要运行此脚本。

每款最多 6 张照片。支持 JPG、PNG、WebP，每张原图不超过 15 MB。上传前按比例缩至最长边不超过 1920 像素，并转为不超过 3 MB 的 JPEG，透明处填白色。保存商品才开始上传。只上传可公开展示的照片，即使商品未上架，拿到链接的人也能查看。移除照片只解除关联，保存失败时也可能留下已上传的图片。确认其他商品未引用后才在 Storage 中清理。附图链接保存在 specs.gallery，主图仍为 image。旧商品首次编辑相册后才用自选照片替代示例模特照。请关闭旧版管理页面，避免旧版保存时漏掉附图。

## 启用多规格商品与中英文界面

已完成商品上传的店铺只需在同一个 Supabase 项目的 SQL Editor 新建查询，运行一次 supabase/migrations/003_variants.sql。不要重复运行 001 和 002。003 会增加 variants 字段、SKU 唯一性检查和汇总逻辑，并更新店铺目录函数。原商品保留单规格，价格、图片和库存不变。首次运行后 products 与 single_sku 应相等。关闭旧的后台标签页，刷新新版 /admin。

- 登录页、后台右上角和编辑窗口可切换 English 或中文。浏览器会记住选择。商品名称、规格文字和介绍按录入的原文展示。
- 在商品照片下方点击「添加规格」。每个组合独占一个 SKU，不能与商品主 SKU 或其他商品的 SKU 相同。可只填颜色或尺寸，也可以两项都填。每款最多 60 个组合。多张图片时，点击对应缩略图指定规格照片。
- 各规格分别填写 RM、S$ 和两地共用的可售件数。新规格默认库存为 0，请按实物填写。保存时会用规格库存的合计代替单品库存。任一规格库存为 0–5 时，该商品计入低库存。个别规格缺货时不可选，整款无货时自动隐藏。移除最后一个规格后会回到单品模式，请核实价格及库存再保存。
- 商品列表展示各市场有货规格的最低价。顾客选择组合后看到对应价格和照片，购物袋按规格分行。店铺只接收是否有货，不接收库存数或内部 SKU。购物袋暂存于浏览器，不预留库存。尚未启用分仓、自动扣库存和实际付款。
- 店铺和后台预览若连接同一 Supabase，保存会影响该库。建议先新建下架测试商品。上架前核对可见性，使用无痕窗口查看店铺并检查马新价格。

## 2  将代码放入测试分支

代码包提供两种等价形式，任选一种。先确认 Replit 项目和 GitHub 当前分支已同步，保存尚未提交的改动。不要将 ZIP、离线体验页面或任何密钥放入网站发布目录。

- 推荐方式：把 lora-admin.patch 放在仓库的同级目录，在仓库根目录执行下方命令。若 check 失败，请将冲突文件与新版本对比，保留 Replit 较新的设计，不要强制覆盖。
- 另一种方式：在测试分支按 changes/ 内的相对路径合并源文件。注意 changes/ 只包含改动部分。与 main.tsx、home.tsx、drawer-edit.tsx、going-out-chat.tsx 有冲突时需要手工合并。

```sh
git switch -c feature/lora-admin
git apply --check ../lora-admin.patch
git apply ../lora-admin.patch
pnpm install --frozen-lockfile
pnpm --filter @workspace/lora-and-me typecheck
VITE_LIVE_CATALOG=true pnpm --filter @workspace/lora-and-me build
```

确认改动清单后，将测试分支提交并推送到 GitHub。先查看 Pages 的 Preview 部署，再合并到生产分支。不要将正常开发分支的提交强制推送到 main。

## 3  Cloudflare Pages 连接 Supabase

打开 Workers & Pages → loraandme.pages.dev 对应的 Pages 项目 → Settings → Variables and Secrets。先设置 Preview 环境。保持原有的构建命令和输出目录，确保从仓库根目录构建，并部署根目录 functions/。无需改 DNS 或同名独立 Worker。

| 名称 | 来源与用途 |
| --- | --- |
| SUPABASE_URL | Supabase 项目首页的 https 开头项目 URL |
| SUPABASE_PUBLISHABLE_KEY | Settings → API Keys 中的 sb_publishable_ 开头的 Publishable key。填入 Pages 的运行时变量 |
| VITE_LIVE_CATALOG | 构建时设为 true，店面才会读取远端商品。未设置时沿用原来的静态数据 |

仅使用 Publishable key 和登录用户的会话。无需 service_role、sb_secret_、数据库密码或 GitHub Token。不要把这些凭据发给他人或放进仓库。使用项目默认 Data API，public schema 需可用。即使关闭新表自动授权，脚本仍会显式授予所需权限。测试环境请避免将生产项目连接到不可信的分支。

保存变量后重新部署。调用 /api/catalog 应收到 JSON 商品列表。打开 /admin 登录，修改一款测试商品的价格，刷新 /shop，切换马来西亚和新加坡检查各自价格。库存改为 0 后商品应隐藏。恢复库存、下架、重新上架并测试退出。未登录打开 /api/admin/products 应返回 401。

## 4  上线与回退

确认测试通过后，在 Production 环境重复数据库准备与变量设置，核对项目地址及授权用户，合并并重新部署。若测试和生产使用同一 Supabase 项目，只运行一次 SQL，测试改动也会保留。启用后店面每次重新载入会读取最新商品。数据连接异常时提供重试，不会让已下架商品因静态回退而重新出现。也可以直接添加永久 HTTPS 图片 URL 或站内 /images/ 路径。原有穿搭推荐和礼物匹配仍含手工挑选的商品 ID，新商品不会自动加入每套搭配。

紧急情况下，使用 Pages 的已知正常部署回退。也可以删除 VITE_LIVE_CATALOG 后重新构建，使店面恢复到旧的静态目录，旧价格和商品会重新出现。回退不会移除数据库资料。需要停用管理员时一并撤销授权。

## 5  验证说明

本地跑过 TypeScript 检查、Vite 构建、桌面及手机宽度的浏览器测试。tests/catalog.mjs 使用 PGlite 运行 SQL，并以模拟的 Auth 和 REST 验证 Pages 函数。Node 24 环境下可在单独的测试副本安装 @electric-sql/pglite 0.6.3，运行 node tests/catalog.mjs。真实 Supabase 与 Cloudflare 的联调仍需在配置后执行。当前目录适用于小型商品库，批量扩充到 Data API 单次返回上限前应增加分页。
