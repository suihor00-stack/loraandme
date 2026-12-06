import { useBag } from "@/hooks/use-bag";

export function GiftCardEditor({ idPrefix }: { idPrefix: string }) {
  const bag = useBag();
  const messageId = `${idPrefix}-gift-message`;
  return <div className="border-t border-[#3D2C29]/15 py-4">
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={bag.giftCard.enabled} onChange={(e) => bag.setGiftCard({ ...bag.giftCard, enabled: e.target.checked })} className="accent-[#66364D]"/>
      Add a handwritten card
    </label>
    {bag.giftCard.enabled && <div className="mt-3 rounded bg-[#F8F1E6] p-3 text-[#3D2C29]">
      <label htmlFor={messageId} className="text-xs font-medium">Your message · local design preview</label>
      <textarea id={messageId} maxLength={180} value={bag.giftCard.message} onChange={(e) => bag.setGiftCard({ ...bag.giftCard, message: e.target.value })} placeholder="Write a little note…" className="mt-2 min-h-20 w-full resize-y bg-transparent text-sm outline-none" data-testid={`textarea-${idPrefix}-gift-message`}/>
      <div className="mt-2 flex items-start justify-between gap-3 text-[11px] text-[#3D2C29]">
        <p role="status" aria-live="polite">{bag.giftCardStorageAvailable ? "Saved in this browser only. Not sent with an order." : "Storage is unavailable, so this note is only held for this session."}</p>
        <button onClick={() => bag.setGiftCard({ enabled: false, message: "" })} className="shrink-0 underline underline-offset-2">Remove card</button>
      </div>
    </div>}
  </div>;
}
