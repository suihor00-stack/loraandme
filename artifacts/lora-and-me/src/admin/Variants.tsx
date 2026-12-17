import type { Variant } from "./catalog";
import type { Photo } from "./Photos";
import { useLanguage } from "./language";
import { Plus, Trash2 } from "lucide-react";

export type Draft = Variant & { src?: string };

export function readVariants(
  drafts: Draft[],
  photos: Photo[],
  data: FormData,
  parent: string,
) {
  const skus = new Set([parent]),
    labels = new Set<string>();
  return drafts.map(({ id, src }) => {
    const field = (key: string) => String(data.get(id + key) ?? "").trim();
    const color = field("color"),
      size = field("size"),
      sku = field("sku").toUpperCase();
    const pair = JSON.stringify([color.toLowerCase(), size.toLowerCase()]);
    if (!color && !size) throw Error("请为每个规格填写颜色或尺寸");
    if (skus.has(sku) || labels.has(pair))
      throw Error("请检查重复的 SKU 或颜色尺寸组合");
    labels.add(pair);
    skus.add(sku);
    return {
      id,
      sku,
      color,
      size,
      stock: Number(field("stock")),
      myr_cents: Math.round(Number(field("myr")) * 100),
      sgd_cents: Math.round(Number(field("sgd")) * 100),
      photo: Math.max(
        0,
        photos.findIndex((p) => p.src === src),
      ),
    };
  });
}

export function Variants({
  drafts,
  change,
  photos,
}: {
  drafts: Draft[];
  change: (v: Draft[]) => void;
  photos: Photo[];
}) {
  const { tr } = useLanguage();
  function add(form: HTMLFormElement) {
    const data = new FormData(form);
    const prefix = drafts.at(-1)?.id ?? "";
    const base = String(data.get("sku") || "")
      .trim()
      .toUpperCase()
      .slice(0, 45);
    const used = new Set(
      drafts.map((v) =>
        String(data.get(v.id + "sku"))
          .trim()
          .toUpperCase(),
      ),
    );
    let n = 1;
    const child = () => base + "-" + String(n).padStart(2, "0");
    while (used.has(child())) n++;
    change([
      ...drafts,
      {
        id: crypto.randomUUID(),
        sku: base ? child() : "",
        color: "",
        size: "",
        stock: 0,
        photo: 0,
        src: photos[0]?.src,
        myr_cents: Math.round(Number(data.get(prefix + "myr")) * 100),
        sgd_cents: Math.round(Number(data.get(prefix + "sgd")) * 100),
      },
    ]);
  }
  return (
    <section className="lmVariants">
      <strong>
        {tr("颜色与尺寸")} · {drafts.length}
      </strong>
      <small>
        {tr(
          "每个组合使用独立 SKU，马新共用库存。添加规格后，商品库存按规格合计，售价显示有货规格的起价。",
        )}
      </small>
      {drafts.map((v, i) => (
        <div key={v.id} className="lmVariant">
          <div className="lmVariantHead">
            <strong>
              {tr("规格")} {i + 1}
            </strong>
            <button
              type="button"
              onClick={() => change(drafts.filter((d) => d.id !== v.id))}
            >
              <Trash2 size={14} />
              {tr("移除规格")}
            </button>
          </div>
          <div className="lmPair">
            <label>
              {tr("颜色")}
              <input
                name={v.id + "color"}
                maxLength={48}
                placeholder="Gold"
                defaultValue={v.color}
              />
            </label>
            <label>
              {tr("尺寸")}
              <input
                name={v.id + "size"}
                maxLength={48}
                placeholder="US 6"
                defaultValue={v.size}
              />
            </label>
            <label>
              SKU
              <input
                name={v.id + "sku"}
                required
                maxLength={48}
                pattern="[A-Za-z0-9][A-Za-z0-9_\-]*"
                defaultValue={v.sku}
              />
            </label>
            <label>
              {tr("共用库存")}
              <input
                name={v.id + "stock"}
                type="number"
                min="0"
                max="1000000"
                required
                defaultValue={v.stock}
              />
            </label>
            {(["myr", "sgd"] as const).map((k) => {
              const amount = k === "myr" ? v.myr_cents : v.sgd_cents;
              return (
                <label key={k}>
                  {k === "myr" ? "RM" : "S$"}
                  <input
                    type="number"
                    required
                    name={v.id + k}
                    min=".01"
                    step=".01"
                    max="999999.99"
                    defaultValue={amount ? (amount / 100).toFixed(2) : ""}
                  />
                </label>
              );
            })}
          </div>
          {photos.length > 1 && (
            <div className="lmVariantPics">
              {photos.map((photo, j) => (
                <button
                  key={photo.src}
                  type="button"
                  aria-label={tr("商品照片 ") + (j + 1)}
                  aria-pressed={
                    Math.max(
                      0,
                      photos.findIndex((p) => p.src === v.src),
                    ) === j
                  }
                  onClick={() =>
                    change(
                      drafts.map((d) =>
                        d.id === v.id ? { ...d, src: photo.src } : d,
                      ),
                    )
                  }
                >
                  <img alt="" src={photo.src} />
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
      {drafts.length < 60 && (
        <button
          type="button"
          className="lmAddOption"
          onClick={(e) => add(e.currentTarget.form!)}
        >
          <Plus size={16} />
          {tr("添加规格")}
        </button>
      )}
    </section>
  );
}
