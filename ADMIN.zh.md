# Lora & Me 商品、运费、优惠码与订单利润

此包基于 GitHub 的 suihor00-stack/loraandme，版本 1482beb。新增的订单流程只在 feature-catalog-admin.loraandme.pages.dev 开放给已登录的店铺管理员测试，暂不接受真实付款。商品和规格仍共用现有的 Supabase 商品库。下载的离线版只演示商品管理。

## 已完成 005 的店铺只需运行 006

在 Supabase 的 loraandme 项目中，打开 SQL Editor → New query，运行 supabase/migrations/006_promotions.sql 全文。首次显示 promotions_preview 为 ready，promo_codes 为 0。脚本保留现有商品、运费、订单和 Stripe 配置，重复运行不会清除优惠码及成本。无需重新运行旧脚本。尚未完成 005 时先按下文顺序完成前置步骤。

### 成本与利润

1. 在 https://feature-catalog-admin.loraandme.pages.dev/admin#costs 登录。按订单币种分别填入每件进货成本、每单包装、实际付给快递的运费，以及 Stripe 百分比费率和每单固定费。使用同一货币核算，若以马币进货，请自行折算后填写新币成本。费率 3 表示 3%。留空表示未知，确认免费才填 0。填写预警利润率，例如 20 表示低于 20% 时提醒。保存后对新订单和预测有效。
2. 预估利润 = 商品折后金额 + 顾客支付的运费 − 进货成本 − 包装 − 快递 − Stripe 手续费。预估手续费按实付总额乘费率再加固定费。利润率分母为实付总额。结果未扣广告、人工、税费等，不能视作净利润。成本未知时不显示利润。预警只给管理员看，不拦截付款。没有设置预警线时仍会提示零利润和亏损。
3. 新订单会保存当时的预估成本，之后改默认值不会改写旧单。在「订单与报表」打开订单，展开「核对或补录实际成本」，逐项填写整笔订单的实际支出，保存后覆盖对应估值。留空恢复估值。旧单可以补录四项。尚未自动读取 Stripe 清算流水。退款中的订单和已退款订单暂停计算利润。取消、过期订单不显示利润。

### 优惠码

在 https://feature-catalog-admin.loraandme.pages.dev/admin#promos 选择「新建优惠码」。默认停用。建议先在「活动利润预测」填入商品数量、选择地区，试算折后利润。模拟忽略启用状态、日期、库存与限次。可保存为停用状态，或勾选「启用此优惠码」再保存。点击列表中的优惠码可修改或停用。代码不区分大小写，保存后代码本身固定，换名称请新建一个。

- 每单一个码。百分比按可参与商品的总额计算，10 表示减 10%，最高减免额按币种设置。固定金额按马币和新币独立设置。免邮码免去整单运费。折后商品金额需大于 0，还需满足支付平台最低金额要求。
- 最低消费按符合条件商品的折前小计判断。排除某商品会排除其所有规格。免邮码遇到被排除商品时整单不可用。低于门槛、用码后总价没有降低，或优惠规则变化时系统会提示。
- 启用叠加时，按全部商品的折后小计判断是否满额免邮。关闭时仍收标准运费，原本全区免邮的地区除外。日期按 UTC+8 计算，包含截止日。次数限额留空或填 0 为不限。待付款占用次数，取消或过期后释放，已退款仍计次。每邮箱上限按下单邮箱匹配，不等同于身份验证。
- 在结账页填邮箱、选择地区，输入优惠码并点击 Apply。更换邮箱或地区需重新确认。Stripe 测试页将折后商品合并为一行，运费另列。订单与回执保留商品明细、优惠码、减免及运费，不含成本。
- 示例仅供测试，系统没有自动创建。新建 TEST10，设置减 10%，西马，启用并保存。Gold / 40 一件 RM59 减 RM5.90 加 RM8 运费，预计 RM61.10。保持 Stripe Sandbox，勿使用真实银行卡。

## 已完成 004 的店铺只需运行 005

在 Supabase 的 loraandme 项目中，打开 SQL Editor → New query，粘贴 supabase/migrations/005_shipping.sql 全文并运行。结果显示 shipping_preview 为 ready，首次 revision 为 1。脚本新增预览费率和下单运费核对，保留原有订单、商品及库存。重复运行会保留已保存费率。无需重新运行 001 至 004 或 stripe_test_bridge.sql。

打开 https://feature-catalog-admin.loraandme.pages.dev/admin#shipping 登录，在「运费设置」按地区修改每单运费和免邮门槛，点击「保存运费」。新订单按收货地区的商品实际售价之和判断免邮，运费不计入。当前无额外优惠码。费率或门槛设为 0 表示该地区全免。保存后请重新打开购物袋或刷新结账页，已生成的订单保留下单时金额。

| 配送地区 | 每单运费 | 免邮门槛 | 测试邮编 | Gold / 40 单件示例 |
| --- | --- | --- | --- | --- |
| 西马 | RM8 | RM248 | 50450 | RM59 + RM8 = RM67 |
| 东马（含纳闽） | RM15 | RM298 | 88000 | RM59 + RM15 = RM74 |
| 新加坡 | S$8 | S$88 | 018956 | S$19 + S$8 = S$27 |

表格采用店主已保存的门槛。全新安装 005 时默认门槛为 RM250、RM300、S$90，实际以后台为准。

在同一浏览器打开 https://feature-catalog-admin.loraandme.pages.dev/products/little-heart ，选 Gold / 40 并加入购物袋，切换 Deliver to，核对三地价格。邮编只检查格式和地区范围，无法核实街道。选择 Test checkout 后使用虚构资料。Stripe Sandbox 的 Checkout 保持 Adaptive Pricing 关闭。标准运费作为一项 Standard delivery 传给 Stripe，免邮时省略。全额退款包含运费。测试报表按含运费总额汇总。正式网站和真实收款设置保持不变。

## 尚未运行 004 的店铺

1. 确认 Supabase 项目为 loraandme，保存现有资料。在 SQL Editor → New query 中只运行一次 supabase/migrations/004_order_preview.sql。首次运行最后一行应显示 order_preview 为 ready，test_orders 为 0。此脚本新增独立的测试订单表与访问函数，保留现有商品、库存和管理员资料。无需重新运行 001 至 003。
2. 接着按上方说明运行 005。刷新 https://feature-catalog-admin.loraandme.pages.dev/admin#orders ，登录后进入「订单与报表」。未填写 Stripe 测试设置时默认模拟付款。若只填了一部分，付款将暂停。
3. 在同一浏览器打开 https://feature-catalog-admin.loraandme.pages.dev/products/little-heart ，选择有库存的规格并加入购物袋。选择 Malaysia 或 Singapore → Test checkout → Guest。只用测试资料，例如 guest@example.com、0000000000 和虚构地址。马来西亚邮编填 5 位，新加坡填 6 位。按上表核对测试运费。暂未另计税费。
4. 先点 Review simulated payment，再点 Simulate payment。无需银行卡。回到「订单与报表」刷新并核对订单号、商品规格、金额和状态。可另开一单测试取消，或在已付款订单测试全额退款。物流公司和单号由店主输入，送达状态也由店主手动更新。报表以新加坡时间分别显示 MYR 和 SGD 收款、退款及净额，含模拟和 Stripe 测试订单。
5. 访客可在原浏览器保留最新一张访客回执七天，请保存回执网址。会员可从购物袋的 My orders 查看该账号的订单及物流。Register 会在 Supabase Auth 真实创建用户，按项目设置可能发送验证邮件。请使用自己控制的邮箱，先检查注册开关、邮件发送和确认跳转设置。会员账号和店铺管理员的登录相互独立。

待盘点商品可展示，结账要求有库存。测试可售数量为商品库存减去测试订单已预留和售出的数量，马新共享。下单时服务端核对价格、数量并预留库存，模拟付款 45 分钟内未付会过期。Stripe 订单以 Stripe 确认过期或取消为准。取消和未发货全额退款可释放测试库存。已发货退款不自动补货。商品后台中的实物库存始终保留原值。

## 接入 Stripe 测试环境

使用独立测试环境或确认只有可信代码能部署到此 Pages 项目的 Preview。Cloudflare Preview 变量可能供其他预览分支使用。密钥只填在 Cloudflare 下述 Secret 栏，请勿通过聊天、截图、GitHub、前端或 VITE_ 变量传递。不要使用正式密钥或真实银行卡。

1. 在 Stripe Sandbox 或测试模式的开发者面板添加 Webhook endpoint，URL 为 https://feature-catalog-admin.loraandme.pages.dev/api/orders?webhook=stripe 。选择 checkout.session.completed、checkout.session.expired、refund.created、refund.updated 和 refund.failed。
2. 在完成 004 的 Supabase 项目中单独运行 supabase/stripe_test_bridge.sql。此操作会产生一个只显示一次的随机令牌，再次运行将使旧令牌失效。只将结果填入下一步的 LORA_ORDER_TOKEN，不要分享结果。
3. 在 Cloudflare Pages 的 loraandme → Settings → Variables and secrets → Preview 中新增三项 Secret，保留现有 Supabase 变量。STRIPE_TEST_KEY 填 Stripe 的 sk_test_ 测试密钥，STRIPE_TEST_WEBHOOK_SECRET 填该端点的 whsec_ 签名密钥，LORA_ORDER_TOKEN 填上一步结果。保存后重新部署预览分支。不要操作同名 Worker 或 Production。
4. 刷新后台看到 Stripe test 后，分别选择 Malaysia 和 Singapore 结账。只在 Stripe 测试页使用测试卡 4242 4242 4242 4242、未来有效期、任意三位 CVC 和虚构资料。核对 Stripe 测试面板、回执与订单后台的币种、金额和支付状态。再从订单后台发起全额退款，核对 Stripe 退款记录。若回调延迟，请在后台同步订单状态。不要重复下单。
5. 上线前仍需要正式支付与订单权限、风控、运费和税费、实物库存扣减与退货流程、邮件通知、隐私和退款政策验证。不要把测试脚本或测试密钥当作正式收款设置。

以下为首次安装和商品管理参考。已有预览店铺无需重复安装。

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
