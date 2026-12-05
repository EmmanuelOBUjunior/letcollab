"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "./ui/button";
import Image from "next/image";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import UserTypeSelector from "./UserTypeSelector";
import Collaborator from "./Collaborator";
import { updateDocumentAccess } from "@/lib/actions/room.actions";

const ShareModal = ({
  roomId,
  collaborators,
  creatorId,
  currentUserType,
}: ShareDocumentDialogProps) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [invited, setInvited] = useState("");
  const [email, setEmail] = useState("");
  const [userType, setUserType] = useState<UserType>("viewer");

  const shareDocumentHandler = async () => {
    setLoading(true);
    setError("");
    setInvited("");

    try {
      const result = await updateDocumentAccess({ roomId, email, userType });

      if (result.error) {
        setError(result.error);
      } else {
        setInvited(email.trim());
        setEmail("");
      }
    } catch (error) {
      console.error(error);
      setError("Something went wrong. Please try again.");
    }

    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="gradient-blue flex h-9 gap-1 px-2.5 sm:px-4"
          disabled={currentUserType !== "editor"}
        >
          <Image
            alt="share"
            src="/assets/icons/share.svg"
            width={20}
            height={20}
            className="min-w-4 md:size-5"
          />
          <p className="mr-1 hidden sm:block">Share</p>
        </Button>
      </DialogTrigger>
      <DialogContent className="shad-dialog">
        <DialogHeader>
          <DialogTitle>Manage who can view this project</DialogTitle>
          <DialogDescription>
            Select which users can view and edit this document
          </DialogDescription>
        </DialogHeader>
        <Label htmlFor="email" className="mt-6 text-blue-100">
          Email address
        </Label>
        <div className="flex items-center gap-3">
          <div className="flex flex-1 rounded-md bg-dark-400">
            <Input
              id="email"
              placeholder="Enter email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
                setInvited("");
              }}
              className="share-input"
            />
            <UserTypeSelector userType={userType} setUserType={setUserType} />
          </div>
            <Button type = 'submit' onClick={shareDocumentHandler} className="gradient-blue flex h-full gap-1 px-5" disabled={loading}>
                {loading ? 'Sending...' : 'Invite'}
            </Button>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}
        {invited && (
          <p role="status" className="text-sm text-blue-100">
            Access saved for {invited}.
          </p>
        )}

        <div className="my-2 space-y-2">
            <ul className="flex flex-col">
                {collaborators.map((collaborator)=>(
                    <Collaborator
                    key={collaborator.email}
                    roomId= {roomId}
                    creatorId = {creatorId}
                    email= {collaborator.email}
                    collaborator = {collaborator}
                    />
                ))}
            </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareModal;
