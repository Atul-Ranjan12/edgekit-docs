import { useEffect, useState } from "react";
import type { CalcJobs } from "./calc.worker";

let worker: Worker | null = null, seq = 0;
const waiting = new Map<number, { res: (v: never) => void; rej: (e: Error) => void }>();

/** Run a heavy calculation off the main thread. */
export function calc<K extends keyof CalcJobs>(job: K, a: CalcJobs[K]["in"]): Promise<CalcJobs[K]["out"]> {
  if (!worker) {
    worker = new Worker(new URL("./calc.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => { const w = waiting.get(data.id); waiting.delete(data.id); if (w) { if (data.err) w.rej(new Error(data.err)); else w.res(data.out as never); } };
    worker.onerror = (e) => { waiting.forEach((w) => w.rej(new Error(e.message || "The calculation could not run."))); waiting.clear(); worker?.terminate(); worker = null; };
  }
  const id = ++seq;
  return new Promise((res, rej) => { waiting.set(id, { res: res as (v: never) => void, rej }); worker!.postMessage({ id, job, a }); });
}

/** The result of a calculation for the given input. The last answer stays on screen while a new one is worked out. */
export function useCalc<K extends keyof CalcJobs>(job: K, input: CalcJobs[K]["in"] | null): { value: CalcJobs[K]["out"] | null; busy: boolean } {
  const [got, setGot] = useState<{ input: unknown; value: CalcJobs[K]["out"] | null }>({ input: null, value: null });
  useEffect(() => {
    if (!input) return;
    let live = true;
    calc(job, input).then((value) => { if (live) setGot({ input, value }); }, () => { if (live) setGot({ input, value: null }); });
    return () => { live = false; };
  }, [job, input]);
  return { value: input ? got.value : null, busy: !!input && got.input !== input };
}
