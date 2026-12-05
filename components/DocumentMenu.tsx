"use client";

import { MoreHorizontal, Trash2 } from "lucide-react";
import { useState } from "react";
import DeleteModal from "./DeleteModal";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

const DocumentMenu = ({ roomId, title }: { roomId: string; title: string }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <Popover open={menuOpen} onOpenChange={setMenuOpen}>
        <PopoverTrigger
          aria-label="More options"
          title="More options"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-blue-100 hover:bg-dark-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <MoreHorizontal className="size-5" />
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-52 border-dark-400 bg-dark-200 p-1 text-white dark:border-dark-400 dark:bg-dark-200"
        >
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setDeleteOpen(true);
            }}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-red-400 hover:bg-dark-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Trash2 className="size-4" />
            Delete document
          </button>
        </PopoverContent>
      </Popover>
      <DeleteModal
        roomId={roomId}
        title={title}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
};

export default DocumentMenu;
