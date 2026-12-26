import type { Imported, Plan } from "./importer";

let worker: Worker | null = null, seq = 0;
const waiting = new Map<number, { res: (v: never) => void; rej: (e: Error) => void; progress?: (p: number) => void }>();

function ask<T>(msg: object, progress?: (p: number) => void): Promise<T> {
  if (!worker) {
    worker = new Worker(new URL("./import.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => {
      const w = waiting.get(data.id);
      if (!w) return;
      if (data.progress !== undefined) return w.progress?.(data.progress);
      waiting.delete(data.id);
      if (data.err) w.rej(new Error(data.err)); else w.res(data.out as never);
    };
    worker.onerror = (e) => { waiting.forEach((w) => w.rej(new Error(e.message || "The file could not be read."))); waiting.clear(); worker?.terminate(); worker = null; };
  }
  const id = ++seq;
  return new Promise<T>((res, rej) => { waiting.set(id, { res: res as (v: never) => void, rej, progress }); worker!.postMessage({ id, ...msg }); });
}

/** Look at a file and propose how to read it. Runs in a worker and reads only the start and the end. */
export const sniffFile = (file: File) => ask<Plan>({ type: "sniff", file });
/** Read the whole file through a plan, in a worker, reporting how far it has got (0 to 1). */
export const importFile = (file: File, plan: Plan, progress?: (p: number) => void) => ask<Imported>({ type: "run", file, plan }, progress);

export const FILE_TYPES = ".csv,.txt,.tsv,.prn,.gz,.zip,text/csv,text/plain";
/** Ask the person for a market file. */
export function pickFile(then: (f: File) => void) {
  const input = Object.assign(document.createElement("input"), { type: "file", accept: FILE_TYPES });
  input.onchange = () => { const f = input.files?.[0]; if (f) then(f); };
  input.click();
}
