// Everything the playground records lives in this browser's IndexedDB. API keys never do.
const STORES = ["datasets", "strategies", "versions", "runs", "chats", "meta"] as const;
export type StoreName = (typeof STORES)[number];
let handle: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  handle ??= new Promise((res, rej) => {
    const q = indexedDB.open("edgekit-playground", 1);
    q.onupgradeneeded = () => {
      for (const s of STORES) {
        q.result.createObjectStore(s, { keyPath: s === "datasets" || s === "meta" ? "key" : "id" });
      }
    };
    q.onsuccess = () => res(q.result);
    q.onerror = () => rej(q.error);
  });
  return handle;
}

async function tx<T>(store: StoreName, mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(store, mode);
    const q = f(t.objectStore(store));
    t.oncomplete = () => res(q.result);
    t.onerror = t.onabort = () => rej(t.error ?? q.error);
  });
}

export const db = {
  get: <T>(s: StoreName, k: string) => tx(s, "readonly", (o) => o.get(k)) as Promise<T | undefined>,
  all: <T>(s: StoreName) => tx(s, "readonly", (o) => o.getAll()) as Promise<T[]>,
  put: (s: StoreName, v: unknown) => tx(s, "readwrite", (o) => o.put(v)),
  del: (s: StoreName, k: string) => tx(s, "readwrite", (o) => o.delete(k)),
  /** Remove the whole database. Used only by "delete everything". */
  wipe: async () => {
    (await open()).close();
    handle = null;
    await new Promise<void>((res) => { const q = indexedDB.deleteDatabase("edgekit-playground"); q.onsuccess = q.onerror = q.onblocked = () => res(); });
  },
};
