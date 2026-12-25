"use client";

import dynamic from "next/dynamic";

// Everything here needs the browser (workers, IndexedDB, canvas), so nothing is rendered on the server.
export const PlaygroundLoader = dynamic(() => import("./Playground"), {
  ssr: false,
  loading: () => <div className="grid h-[calc(100dvh-3.5rem)] place-items-center text-xs text-muted">Opening the lab…</div>,
});
