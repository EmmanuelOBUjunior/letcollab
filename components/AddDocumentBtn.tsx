"use client";
import Image from "next/image";
import { useState } from "react";
import { Button } from "./ui/button";
import { createDocument } from "@/lib/actions/room.actions";
import { useRouter } from "next/navigation";

const AddDocumentBtn = () => {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [failed, setFailed] = useState(false);

  const addDocumentHandler = async () => {
    setCreating(true);
    setFailed(false);

    try {
      const room = await createDocument();
      if (room) {
        // Stay in the "creating" state until the new document opens.
        router.push(`/documents/${room.id}`);
        return;
      }
    } catch (error) {
      console.log("Could not create a blank document", error);
    }

    setFailed(true);
    setCreating(false);
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <Button
        type="button"
        onClick={addDocumentHandler}
        disabled={creating}
        className="gradient-blue flex h-11 gap-1 shadow-md ring-offset-dark-100 focus-visible:ring-blue-100"
      >
        <Image src="/assets/icons/add.svg" alt="" width={24} height={24} />
        {creating ? "Creating..." : "New document"}
      </Button>
      {failed && (
        <p role="alert" className="text-sm text-red-400">
          The document wasn&apos;t created. Try again.
        </p>
      )}
    </div>
  );
};

export default AddDocumentBtn;
