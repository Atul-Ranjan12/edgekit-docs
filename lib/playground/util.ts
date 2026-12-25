export const uid = () => crypto.randomUUID();

/** cyrb53: small, fast, good enough to fingerprint code and data (not a security hash). */
export function hash(s: string): string {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

export const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));
export const isAbort = (e: unknown) => e instanceof Error && (e.name === "AbortError" || e.name === "APIUserAbortError");

const INT = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }), P6 = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 6 }), P5 = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 5 });
export const fmt = {
  r: (x: number, d = 1) => `${x >= 0 ? "+" : "−"}${Math.abs(x).toFixed(d)}R`,
  n: (x: number | null | undefined, d = 2) => (x == null ? "–" : x < 0 ? `−${Math.abs(x).toFixed(d)}` : x.toFixed(d)),
  pct: (x: number, d = 0) => `${x < 0 ? "−" : ""}${Math.abs(x * 100).toFixed(d)}%`,
  int: (x: number) => INT.format(Math.round(x)),
  day: (ms: number) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
  time: (ms: number) => new Date(ms).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
  stamp: (s: number) => new Date(s * 1000).toISOString().slice(0, 16).replace("T", " "),
  price: (x: number) => (x >= 1000 ? P6 : P5).format(x),
};

export function download(name: string, body: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
