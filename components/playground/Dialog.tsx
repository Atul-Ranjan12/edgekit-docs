"use client";

import { useEffect, useRef } from "react";

export function Dialog({ title, onClose, wide = false, actions, children }: { title: string; onClose: () => void; wide?: boolean; actions?: React.ReactNode; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.close(); }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={`m-auto max-h-[90dvh] w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border bg-bg p-0 text-fg shadow-lg backdrop:bg-black/50 ${wide ? "max-w-5xl" : "max-w-md"}`}>
      <div className="flex max-h-[90dvh] flex-col">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <h2 className="mr-auto text-sm font-semibold">{title}</h2>{actions}
          <button aria-label="Close" onClick={onClose} className="grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg">✕</button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </dialog>
  );
}
