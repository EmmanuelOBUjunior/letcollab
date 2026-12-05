"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { deleteDocument } from "@/lib/actions/room.actions";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "./ui/button";

const DeleteModal = ({
  roomId,
  title,
  open: controlledOpen,
  onOpenChange,
}: DeleteModalProps) => {
  const [ownOpen, setOwnOpen] = useState(false);
  // A menu can open this box itself; then there's no trash button.
  const controlled = controlledOpen !== undefined;
  const open = controlled ? controlledOpen : ownOpen;
  const setOpen = (isOpen: boolean) => {
    if (!controlled) setOwnOpen(isOpen);
    onOpenChange?.(isOpen);
  };
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const router = useRouter();

  const deleteDocumentHandler = async () => {
    setLoading(true);
    setFailed(false);

    try {
      const deleted = await deleteDocument(roomId);

      if (deleted) {
        setOpen(false);
        router.replace("/");
      } else {
        setFailed(true);
      }
    } catch (error) {
      setFailed(true);
      console.log("Error notif:", error);
    }

    setLoading(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        setFailed(false);
      }}
    >
      {!controlled && (
        <DialogTrigger asChild>
          <Button
            aria-label={title ? `Delete ${title}` : "Delete document"}
            className="min-w-9 rounded-xl bg-transparent p-2 transition-all hover:bg-dark-400 focus-visible:ring-blue-400 focus-visible:ring-offset-0"
          >
            <Image
              src="/assets/icons/delete.svg"
              alt=""
              width={20}
              height={20}
              className="mt-1"
            />
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="shad-dialog">
        <DialogHeader>
          <Image
            src="/assets/icons/delete-modal.svg"
            alt=""
            width={48}
            height={48}
            className="mb-4"
          />
          <DialogTitle>Delete document</DialogTitle>
          <DialogDescription className="break-words text-blue-100">
            {title ? <>&ldquo;{title}&rdquo;</> : "This document"} will be
            deleted for everyone. You can&apos;t undo this.
          </DialogDescription>
        </DialogHeader>

        {failed && (
          <p role="alert" className="text-sm text-red-500">
            The document couldn&apos;t be deleted. Please try again.
          </p>
        )}

        <DialogFooter className="mt-5">
          <DialogClose asChild>
            <Button type="button" className="w-full bg-dark-400 text-white">
              Cancel
            </Button>
          </DialogClose>

          <Button
            variant="destructive"
            onClick={deleteDocumentHandler}
            disabled={loading}
            className="gradient-red w-full"
          >
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteModal;
