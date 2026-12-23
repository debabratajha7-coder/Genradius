"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SoldOutToggle({
  id,
  initialSoldOut,
}: {
  id: string;
  initialSoldOut: boolean;
}) {
  const router = useRouter();
  const [soldOut, setSoldOut] = useState(initialSoldOut);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    const next = !soldOut;
    setBusy(true);
    setSoldOut(next);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ soldOut: next }),
      });
      if (!res.ok) {
        setSoldOut(!next);
      } else {
        router.refresh();
      }
    } catch {
      setSoldOut(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={soldOut}
      className={`inline-flex items-center gap-1.5 rounded-md border-2 border-[var(--ink)] px-2.5 py-1 text-[11px] font-extrabold uppercase shadow-[2px_2px_0_0_var(--ink)] transition disabled:opacity-60 ${
        soldOut
          ? "bg-[var(--ink)] text-white"
          : "bg-[var(--olive)] text-[var(--ink)]"
      }`}
    >
      <span>{soldOut ? "Sold Out: ON" : "In Stock"}</span>
    </button>
  );
}
