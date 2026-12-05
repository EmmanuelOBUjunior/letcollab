"use client";
// TEMPORARY: reports how long opening a document took. Remove after.
import { useEffect } from "react";
const send = (text: string) =>
  fetch("/api/dev-notes", { method: "POST", body: text, keepalive: true }).catch(() => {});
export const DevTiming = ({ step }: { step: string }) => {
  useEffect(() => {
    let since = "";
    try {
      const clicked = Number(sessionStorage.getItem("docClick"));
      if (clicked) since = ` ${Date.now() - clicked} ms after click`;
    } catch {}
    send(`${step}${since}`);
    if (step.endsWith(": loaded")) {
      const slow = (performance.getEntriesByType("resource") as PerformanceResourceTiming[])
        .filter((e) => e.duration > 300)
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 8)
        .map((e) => `${Math.round(e.duration)}ms ${Math.round(e.transferSize / 1024)}KB ${e.name.replace(location.origin, "").slice(0, 90)}`);
      slow.forEach((line) => send("  slow file: " + line));
    }
  }, [step]);
  return null;
};
