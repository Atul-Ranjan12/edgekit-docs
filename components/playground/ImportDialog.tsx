"use client";

import { useMemo, useState } from "react";
import { Dialog } from "./Dialog";
import { lab, useLab } from "@/lib/playground/lab";
import { BOOK_COLUMNS, IMPORT_TFS, Importer, KIND_LABEL, MIN_IMPORT_BARS, missing, remap, ROLE_LABEL, ROLES_FOR, TIME_ZONES, type Kind, type Plan, type Role } from "@/lib/playground/importer";

const field = "mt-1 w-full cursor-pointer rounded-lg border border-border bg-bg px-2.5 py-2 text-xs text-fg outline-none focus:border-accent!";
const stampText = (ms: number) => new Date(ms).toISOString().slice(0, 16).replace("T", " ") + " UTC";

/** Shown when a file needs a choice before it is read: what each column is, how dates are written, what to build from it. */
export function ImportDialog() {
  const { importing } = useLab();
  if (!importing) return null;
  if (!importing.plan) {
    return (
      <Dialog title={"Could not read " + importing.file.name} onClose={() => lab.set({ importing: null })}>
        <div className="space-y-3 p-4 text-xs leading-5 text-fg-soft">
          <p role="alert" className="text-danger">{importing.error}</p>
          <p>The playground reads text files of prices: CSV, TSV or TXT, also inside a .gz or .zip. A spreadsheet has to be saved as CSV first.</p>
        </div>
      </Dialog>
    );
  }
  return <Body key={importing.file.name + importing.file.size + importing.file.lastModified} first={importing.plan} />;
}

function Body({ first }: { first: Plan }) {
  const { importing, data, busy, agentBusy, loading } = useLab();
  const [plan, setPlan] = useState(first);
  const bookish = plan.kind === "quotes" || plan.kind === "book" || plan.kind === "updates" || plan.kind === "bands";
  const [where, setWhere] = useState<"new" | "add">(first.kind === "bands" ? "add" : "new");
  const target = !bookish ? "new" : plan.kind === "bands" ? "add" : where;
  // read the first rows the way the settings stand now, so a wrong choice shows before the whole file is read
  const trial = useMemo(() => {
    try { const imp = new Importer({ ...plan, tf: plan.kind === "bars" ? "" : "1m" }); imp.push(plan.sample); return { out: imp.end(), error: "" }; }
    catch (e) { return { out: null, error: e instanceof Error ? e.message : String(e) }; }
  }, [plan]);
  if (!importing) return null;
  const working = importing.progress !== null, locked = working || !!busy || agentBusy;
  const set = (p: Partial<Plan>) => setPlan({ ...plan, ...p });
  const setRole = (i: number, role: Role) => set({ roles: plan.roles.map((r, j) => (j === i ? role : role !== "skip" && role !== "x" && r === role ? "skip" : r)) });
  const fileStep = IMPORT_TFS[plan.fileTf] ?? 0;
  const tfs = plan.kind === "bars" ? Object.entries(IMPORT_TFS).filter(([, ms]) => fileStep && ms > fileStep).map(([k]) => k) : Object.keys(IMPORT_TFS);
  const lacks = missing(plan), canAdd = !!data && loading === null;
  const out = lacks.length ? null : trial.out, rep = out?.report, t0 = out?.bars?.t[0] ?? out?.book?.t[0];
  const lost = rep ? Object.entries(rep.dropped) : [];
  const dates = plan.dateOrder !== "ymd" || plan.doubts.some((d) => d.includes("day first"));
  const what = plan.kind === "bars" ? `Price bars${plan.tf ? " of " + plan.tf : ""}, as a market named ${plan.symbol || "…"}.`
    : plan.kind === "trades" ? `The trades are added up into ${plan.tf} bars, as a market named ${plan.symbol || "…"}.${rep?.hasFlow ? " Each bar gets buy volume, so delta and CVD work." : ""}`
    : target === "add" ? `Order book columns are added to ${data ? data.symbol + " " + data.tf : "the open market"}. Only bars inside the file's dates get values. The rest stay empty.`
    : `${plan.tf} bars are built from the mid price, as a market named ${plan.symbol || "…"}, with order book columns beside them.`;
  return (
    <Dialog title={"Import " + importing.file.name} wide onClose={() => { if (!working) lab.set({ importing: null }); }}>
      <div className="space-y-4 p-4 text-xs leading-5 text-fg-soft">
        <div>
          {plan.format ? <p className="text-fg">This looks like: <span className="font-medium">{plan.format}</span>. Check it below, then import.</p>
            : <p className="text-fg">This layout is not one the playground knows. Say what each column holds, in the table below.</p>}
          {[...lacks, ...plan.doubts].map((d) => <p key={d} className="text-warn">{d}</p>)}
          {importing.error && <p role="alert" className="text-danger">{importing.error}</p>}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label>Kind of file
            <select className={field} value={plan.kind} disabled={locked} onChange={(e) => setPlan(remap(plan, e.target.value as Kind))}>
              {(Object.keys(KIND_LABEL) as Kind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
            </select>
          </label>
          <label>{plan.kind === "bars" ? "Bar size" : "Build bars of"}
            <select className={field} value={plan.tf} disabled={locked || (target === "add")} onChange={(e) => set({ tf: e.target.value })}>
              {plan.kind === "bars" && <option value={plan.fileTf}>As in the file{plan.fileTf ? " (" + plan.fileTf + ")" : ""}</option>}
              {tfs.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </label>
          <label>Time zone of the file
            <select className={field} value={plan.tz} disabled={locked} title="Used only when the times in the file do not say their own zone. Dates without a time are never shifted." onChange={(e) => set({ tz: e.target.value })}>
              {TIME_ZONES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label>Market name
            <input className={field.replace("cursor-pointer ", "")} value={plan.symbol} disabled={locked || target === "add"} maxLength={40} onChange={(e) => set({ symbol: e.target.value.replace(/[^A-Za-z0-9._/-]/g, "").slice(0, 40) })} />
          </label>
          {dates && (
            <label>Dates are written
              <select className={field} value={plan.dateOrder} disabled={locked} onChange={(e) => set({ dateOrder: e.target.value as Plan["dateOrder"] })}>
                <option value="dmy">Day first (31/12/2024)</option><option value="mdy">Month first (12/31/2024)</option>{plan.dateOrder === "ymd" && <option value="ymd">Year first (2024-12-31)</option>}
              </select>
            </label>
          )}
          <label>Decimal mark
            <select className={field} value={plan.decimal} disabled={locked} onChange={(e) => set({ decimal: e.target.value as "." | "," })}>
              <option value=".">Point (1234.56)</option><option value=",">Comma (1234,56)</option>
            </select>
          </label>
          {bookish && (
            <label className="sm:col-span-2">Use it as
              <select className={field} value={target} disabled={locked || plan.kind === "bands"} onChange={(e) => setWhere(e.target.value as "new" | "add")}>
                {plan.kind !== "bands" && <option value="new">A new market, with bars built from the mid price</option>}
                <option value="add" disabled={!canAdd}>{canAdd ? `Extra columns on ${data.symbol} ${data.tf}, the market open now` : "Extra columns on the open market (wait for it to load)"}</option>
              </select>
            </label>
          )}
        </div>

        <div>
          <p className="font-medium text-fg">Columns and first rows</p>
          <div className="mt-1.5 overflow-x-auto rounded-md border border-border">
            <table className="w-full border-collapse font-mono text-[11px]">
              <thead>
                <tr className="border-b border-border bg-surface">
                  {plan.cols.map((c, i) => (
                    <th key={i} className="min-w-28 px-2 py-1.5 text-left align-top font-normal">
                      <span className="block truncate text-muted" title={c}>{c}</span>
                      {plan.roles[i] === "wide" ? <span className="mt-1 block text-fg-soft">Book level</span> : (
                        <select aria-label={"What column " + c + " holds"} className="mt-1 w-full cursor-pointer rounded border border-border bg-bg px-1 py-1 font-sans text-[11px] text-fg outline-none focus:border-accent!" value={plan.roles[i]} disabled={locked} onChange={(e) => setRole(i, e.target.value as Role)}>
                          {ROLES_FOR[plan.kind].map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                        </select>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {plan.preview.slice(0, 6).map((row, k) => <tr key={k} className="border-b border-border last:border-b-0">{plan.cols.map((_, i) => <td key={i} className={`max-w-40 truncate px-2 py-1 ${plan.roles[i] === "skip" ? "text-muted" : "text-fg-soft"}`}>{row[i] ?? ""}</td>)}</tr>)}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-md border border-border bg-surface px-3 py-2.5">
          <p className="font-medium text-fg">What will be imported</p>
          <p>{what}</p>
          {!lacks.length && trial.error && <p className="text-danger">With these settings the first rows cannot be read. {trial.error}</p>}
          {t0 !== undefined && out && (
            <p>The earliest of the first {rep!.rows.toLocaleString("en-US")} rows reads as <span className="font-mono text-fg">{stampText(t0)}</span>{out.bars && plan.kind !== "bands" ? <>, price <span className="font-mono text-fg">{out.bars.c[0]}</span></> : null}. If that is wrong, change the time zone, the date order or the decimal mark.</p>
          )}
          {lost.length > 0 && <p className="text-warn">In those rows, left out: {lost.map(([k, n]) => `${n} with ${k}`).join("; ")}.</p>}
          {rep && rep.bookCols.length > 0 && <p>Order book columns: {rep.bookCols.map((c) => <code key={c} title={BOOK_COLUMNS[c]} className="mr-1.5 font-mono text-[11px] text-fg">{c}</code>)}</p>}
          {rep?.notes.filter((n) => !n.startsWith("Bars were joined")).map((n) => <p key={n}>{n}</p>)}
          {target === "new" && <p className="text-muted">A market needs at least {MIN_IMPORT_BARS} bars. Repeated times, rows out of order and newest-first files are put right while reading, and the count of anything left out is shown in the activity log.</p>}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {working && (
            <span className="mr-auto flex min-w-40 items-center gap-2 text-muted" aria-live="polite">
              Reading the file, {Math.round((importing.progress ?? 0) * 100)}%
              <span className="h-1 w-24 overflow-hidden rounded bg-surface-2"><span className="block h-full bg-accent transition-[width]" style={{ width: `${(importing.progress ?? 0) * 100}%` }} /></span>
            </span>
          )}
          <button type="button" disabled={working} onClick={() => lab.set({ importing: null })} className="h-8 cursor-pointer rounded-md border border-border px-3 text-xs text-fg-soft hover:border-border-strong! disabled:cursor-default disabled:opacity-40">Cancel</button>
          <button type="button" disabled={locked || lacks.length > 0 || !!trial.error || (target === "new" && !plan.symbol) || (target === "add" && !canAdd)} onClick={() => void lab.runImport(plan, target)} className="h-8 cursor-pointer rounded-md bg-accent px-4 text-xs font-semibold text-accent-fg hover:opacity-90 disabled:cursor-default disabled:opacity-40">Import</button>
        </div>
      </div>
    </Dialog>
  );
}
