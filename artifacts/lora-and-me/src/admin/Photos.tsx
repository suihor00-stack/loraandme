import { useLanguage } from "./language";
import { useRef, useState, useEffect } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, X } from "lucide-react";

export type Photo = { src: string; file?: File; uploaded?: string };
const maxCount = 6;
const maxBytes = 3 * 1024 * 1024;
async function encode(file: File) {
  let source: ImageBitmap;
  try {
    source = await createImageBitmap(file);
  } catch {
    throw Error("无法读取照片，请改用 JPG、PNG 或 WebP");
  }
  const canvas = document.createElement("canvas");
  try {
    const factor = Math.min(1, 1920 / Math.max(source.width, source.height));
    canvas.width = Math.max(1, Math.round(source.width * factor));
    canvas.height = Math.max(1, Math.round(source.height * factor));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("请换用较小的照片");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    for (const q of [0.88, 0.76, 0.62]) {
      const encoded = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", q),
      );
      if (encoded && encoded.size <= maxBytes) return encoded;
    }
    throw Error("压缩后仍超过 3 MB，请换用较小的照片");
  } finally {
    source.close();
    canvas.width = canvas.height = 0;
  }
}
export async function uploadPhotos(
  photos: Photo[],
  progress: (s: string) => void,
) {
  if (!photos.length) throw Error("请至少添加一张商品照片");
  const urls = [];
  for (const [i, photo] of photos.entries()) {
    if (photo.file && !photo.uploaded) {
      progress("处理照片 " + (i + 1) + " / " + photos.length);
      const body = await encode(photo.file);
      const response = await fetch("/api/admin/photos", {
        method: "POST",
        body,
        headers: { "Content-Type": "image/jpeg" },
        signal: AbortSignal.timeout(35000),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.image)
        throw Error(result?.error || "上传未完成，请重试");
      photo.uploaded = result.image;
    }
    urls.push(photo.uploaded || photo.src);
  }
  return urls;
}
export function Photos({
  photos,
  setPhotos,
  demo,
}: {
  photos: Photo[];
  setPhotos: (photos: Photo[]) => void;
  demo: boolean;
}) {
  const { tr } = useLanguage();
  const picker = useRef<HTMLInputElement>(null);
  const owned = useRef(new Set<string>());
  const [entry, change] = useState(""),
    [warning, warn] = useState("");
  const [drag, highlight] = useState(false);
  useEffect(
    () => () => {
      owned.current.forEach((src) => URL.revokeObjectURL(src));
      owned.current.clear();
    },
    [],
  );
  function add(files: File[]) {
    if (photos.length + files.length > maxCount)
      return warn("每款最多 6 张，请减少选中的照片");
    if (
      !files.length ||
      files.some(
        (f) =>
          !["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
          !f.size ||
          f.size > 15 * 1024 * 1024,
      )
    )
      return warn("请使用每张不超过 15 MB 的 JPG、PNG 或 WebP");
    const batch = files.map((file) => {
      const src = URL.createObjectURL(file);
      owned.current.add(src);
      return { file, src };
    });
    warn("");
    setPhotos([...photos, ...batch]);
  }
  function move(i: number, target: number) {
    const next = [...photos];
    const [photo] = next.splice(i, 1);
    next.splice(target, 0, photo);
    warn("");
    setPhotos(next);
  }
  function remove(i: number) {
    const src = photos[i].src;
    if (owned.current.delete(src)) URL.revokeObjectURL(src);
    warn("");
    setPhotos(photos.filter((_, n) => n !== i));
  }
  function attach() {
    const src = entry.trim();
    if (
      !/^(\/images\/[\w./-]+|https:\/\/[^\s/]+\/\S+)$/.test(src) ||
      src.includes("..") ||
      photos.some((item) => item.src === src)
    )
      return warn("请输入新的 /images/ 路径或完整 HTTPS 图片链接");
    if (photos.length >= maxCount) return warn("每款最多 6 张");
    setPhotos([...photos, { src }]);
    change("");
    warn("");
  }
  return (
    <section className="lmPhotos" aria-label={tr("商品照片")}>
      <div className="lmPhotoTitle">
        {tr("商品照片")} <span>{photos.length} / 6</span>
      </div>
      {photos.length > 0 && (
        <div className="lmPhotoGrid">
          {photos.map(({ src }, i) => (
            <div className="lmThumb" key={src}>
              <img
                src={src}
                alt={tr("商品照片 ") + (i + 1)}
                referrerPolicy="no-referrer"
              />
              <button
                type="button"
                className="lmRemove"
                aria-label={tr("移除照片 ") + (i + 1)}
                onClick={() => remove(i)}
              >
                <X size={15} />
              </button>
              <div>
                <button
                  type="button"
                  aria-label={tr("前移照片 ") + (i + 1)}
                  disabled={i === 0}
                  onClick={() => move(i, i - 1)}
                >
                  <ArrowLeft size={14} />
                </button>
                {i === 0 ? (
                  <b>{tr("主图")}</b>
                ) : (
                  <button type="button" onClick={() => move(i, 0)}>
                    {tr("设主图")}
                  </button>
                )}
                <button
                  type="button"
                  aria-label={tr("后移照片 ") + (i + 1)}
                  disabled={i === photos.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {photos.length < maxCount && (
        <>
          <input
            ref={picker}
            hidden
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => {
              add(Array.from(e.target.files || []));
              e.target.value = "";
            }}
          />
          <button
            type="button"
            className={"lmDrop" + (drag ? " lmDragging" : "")}
            onClick={() => picker.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              highlight(true);
            }}
            onDragLeave={() => highlight(false)}
            onDrop={(e) => {
              e.preventDefault();
              highlight(false);
              if (!e.currentTarget.matches(":disabled"))
                add(Array.from(e.dataTransfer.files));
            }}
          >
            <ImagePlus size={21} />
            {tr("选择或拖入照片")}
          </button>
          <small>
            {tr("JPG、PNG 或 WebP，每张最多 15 MB。")}
            {demo
              ? tr("离线体验仅本页预览。")
              : tr(
                  "保存时压缩并上传，持有链接的人可查看图片。移除照片不会删除云端文件。",
                )}
          </small>
          <details>
            <summary>{tr("使用图片链接")}</summary>
            <div className="lmAttach">
              <input
                aria-label={tr("图片地址")}
                placeholder={tr("/images/ 或 https://")}
                value={entry}
                maxLength={1000}
                onChange={(e) => change(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    attach();
                  }
                }}
              />
              <button type="button" onClick={attach}>
                {tr("添加")}
              </button>
            </div>
          </details>
        </>
      )}
      {warning && <p role="alert">{tr(warning)}</p>}
    </section>
  );
}
