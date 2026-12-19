"use client";

import { useEffect, useRef } from "react";

export function TempleSwingScene() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<{ push: (strength?: number) => void; dispose: () => void } | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;

    void import("./templeSwingScene").then(({ startTempleSwingScene }) => {
      if (cancelled) return;
      apiRef.current = startTempleSwingScene(host);
    });

    return () => {
      cancelled = true;
      apiRef.current?.dispose();
      apiRef.current = null;
    };
  }, []);

  return (
    <div
      ref={hostRef}
      onClick={() => apiRef.current?.push(0.9)}
      className="relative h-full w-full cursor-pointer [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
    />
  );
}
