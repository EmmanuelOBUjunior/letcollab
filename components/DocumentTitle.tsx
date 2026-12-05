"use client";

import { Pencil } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { updateDocument } from "@/lib/actions/room.actions";

export const TITLE_MAX_LENGTH = 100;

const DocumentTitle = ({
  roomId,
  title,
  canEdit,
}: {
  roomId: string;
  title: string;
  canEdit: boolean;
}) => {
  const [savedTitle, setSavedTitle] = useState(title);
  const [serverTitle, setServerTitle] = useState(title);
  const [draft, setDraft] = useState(title);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Closing the box also blurs it, so remember whether to save.
  const editingRef = useRef(false);

  // Show a newer title from the server, unless this person is changing it.
  if (serverTitle !== title) {
    setServerTitle(title);
    if (!editing && !saving) setSavedTitle(title);
  }

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const startEditing = () => {
    setDraft(savedTitle);
    setFailed(false);
    editingRef.current = true;
    setEditing(true);
  };

  const cancel = () => {
    editingRef.current = false;
    setEditing(false);
  };

  const save = async () => {
    if (!editingRef.current) return;
    editingRef.current = false;
    setEditing(false);

    const next = draft.trim();
    if (!next || next === savedTitle) return;

    setSaving(true);
    setSavedTitle(next);
    try {
      const updated = await updateDocument(roomId, next);
      if (!updated) throw new Error("Rename failed");
    } catch (error) {
      console.error(error);
      setSavedTitle(savedTitle);
      setFailed(true);
    }
    setSaving(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        maxLength={TITLE_MAX_LENGTH}
        aria-label="Document name"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={(e) => {
          if (e.key === "Enter") save();
          if (e.key === "Escape") cancel();
        }}
        className="w-full min-w-0 rounded-md bg-dark-400 px-2 py-1 text-base font-semibold text-white outline-none ring-2 ring-blue-400 sm:text-xl"
      />
    );
  }

  return (
    <div className="flex min-w-0 flex-col">
      {canEdit ? (
        <h1 className="min-w-0 text-base font-semibold sm:text-xl">
          <button
            type="button"
            onClick={startEditing}
            title="Rename document"
            className="group flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1 text-left hover:bg-dark-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <span className="truncate">{savedTitle}</span>
            <Pencil
              aria-hidden="true"
              className="hidden size-4 shrink-0 text-blue-100 opacity-60 group-hover:opacity-100 sm:block"
            />
            <span className="sr-only">(rename)</span>
          </button>
        </h1>
      ) : (
        <h1 className="truncate px-2 py-1 text-base font-semibold sm:text-xl">
          {savedTitle}
        </h1>
      )}
      {failed && (
        <p role="alert" className="px-2 text-xs text-red-400">
          The name wasn&apos;t saved. Try again.
        </p>
      )}
    </div>
  );
};

export default DocumentTitle;
