"use client";

import { useStatus, useSyncStatus } from "@liveblocks/react/suspense";
import { Check, CloudOff, Loader2 } from "lucide-react";

const SaveStatus = () => {
  const connection = useStatus();
  const sync = useSyncStatus({ smooth: true });

  const offline = connection === "reconnecting" || connection === "disconnected";

  const { icon, label, hint } = offline
    ? {
        icon: <CloudOff className="size-4" />,
        label: "Offline",
        hint: "Changes will save when you're back online.",
      }
    : sync === "synchronizing"
      ? {
          icon: <Loader2 className="size-4 animate-spin" />,
          label: "Saving...",
          hint: "Saving your changes.",
        }
      : {
          icon: <Check className="size-4" />,
          label: "Saved",
          hint: "All changes saved.",
        };

  return (
    <p
      role="status"
      title={hint}
      className={`shrink-0 items-center gap-1 text-xs ${
        offline ? "flex text-amber-300" : "hidden text-blue-100/70 sm:flex"
      }`}
    >
      {icon}
      <span className={offline ? "" : "hidden sm:inline"}>{label}</span>
      <span className="sr-only">{hint}</span>
    </p>
  );
};

export default SaveStatus;
