"use client";

import { useRef, useState } from "react";
import { compressImage } from "../lib/image";
import { setSourceImage } from "../lib/repo";
import Icon from "./Icon";

/**
 * Replace the screenshot on one saved post. Lives outside the card's <a> because
 * a button nested in an anchor is invalid and its click would navigate.
 */
export default function ScreenshotButton({
  sourceId,
  hasImage,
  onSaved,
  label = "Screenshot",
}: {
  sourceId: string;
  hasImage: boolean;
  onSaved: () => void;
  label?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      await setSourceImage(sourceId, await compressImage(file));
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That image could not be saved.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => pick(e.target.files?.[0])}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        aria-label={hasImage ? `Replace ${label}` : `Add ${label}`}
        className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[10.5px] font-bold text-brand-deep shadow-sm transition-colors hover:bg-white disabled:opacity-60"
      >
        <Icon name={hasImage ? "image" : "plus"} size={11} />
        {busy ? "Saving" : hasImage ? "Replace" : "Add shot"}
      </button>
      {error && (
        <p className="absolute inset-x-2 bottom-2 rounded-[7px] bg-[#fbe9e9] px-2 py-1 text-[10.5px] text-[#9c3535]">
          {error}
        </p>
      )}
    </>
  );
}
