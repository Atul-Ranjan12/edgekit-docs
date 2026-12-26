// Reads market files off the main thread, so a file of hundreds of megabytes never freezes the page.
// The file never leaves this browser: it is read here, turned into bars, and the text is thrown away.
import { openFile, runImport, sniffFile, type Imported, type Plan } from "./importer";

type Ask = { id: number; type: "sniff"; file: File } | { id: number; type: "run"; file: File; plan: Plan };

self.onmessage = async ({ data }: MessageEvent<Ask>) => {
  try {
    if (data.type === "sniff") return postMessage({ id: data.id, out: await sniffFile(data.file, data.file.name) });
    const src = await openFile(data.file, data.file.name);
    let shown = 0;
    const out: Imported = await runImport(src.stream((n) => { const p = Math.min(0.99, n / Math.max(1, src.size)); if (p - shown >= 0.01) { shown = p; postMessage({ id: data.id, progress: p }); } }), data.plan);
    const buffers = new Set<ArrayBuffer>();
    const add = (a?: Float64Array) => { if (a && a.byteOffset === 0 && a.byteLength === a.buffer.byteLength) buffers.add(a.buffer as ArrayBuffer); };
    if (out.bars) { const b = out.bars; [b.t, b.o, b.h, b.l, b.c, b.v, b.bv, b.n, ...Object.values(b.x ?? {})].forEach(add); }
    if (out.book) [out.book.t, ...out.book.sum, ...out.book.cnt].forEach(add);
    (postMessage as (m: unknown, t: Transferable[]) => void)({ id: data.id, out }, [...buffers]);
  } catch (e) {
    postMessage({ id: data.id, err: e instanceof Error ? e.message : String(e) });
  }
};
