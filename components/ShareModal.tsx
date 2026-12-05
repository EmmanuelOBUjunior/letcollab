"use client";

import { useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";
import {
  Dialog,
  DialogClose,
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
  currentUserEmail,
  title,
}: ShareDocumentDialogProps) => {
  const canManage = currentUserType === "editor";
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [invited, setInvited] = useState("");
  const [email, setEmail] = useState("");
  const [userType, setUserType] = useState<UserType>("viewer");
  const [copied, setCopied] = useState<"" | "yes" | "failed">("");

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(""), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  const isMe = (person: User) =>
    person.email.toLowerCase() === currentUserEmail.toLowerCase();

  // Owner first, then you, then everyone else by name.
  const people = [...collaborators].sort((a, b) => {
    const rank = (p: User) => (p.id === creatorId ? 0 : isMe(p) ? 1 : 2);
    return rank(a) - rank(b) || a.name.localeCompare(b.name);
  });

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || loading) return;

    setLoading(true);
    setError("");
    setInvited("");

    try {
      const result = await updateDocumentAccess({ roomId, email, userType });

      if (result.error) {
        setError(result.error);
      } else {
        setInvited(
          `${email.trim()} can now ${userType === "editor" ? "edit" : "view"}.`
        );
        setEmail("");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Try again.");
    }

    setLoading(false);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/documents/${roomId}`
      );
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        setError("");
        setInvited("");
      }}
    >
      <DialogTrigger asChild>
        <Button
          className="gradient-blue flex h-9 gap-1 px-2.5 sm:px-4"
          aria-label={canManage ? "Share" : "See who has access"}
          title={canManage ? "Share" : "See who has access"}
        >
          <Image
            alt=""
            src="/assets/icons/share.svg"
            width={20}
            height={20}
            className="min-w-4 md:size-5"
          />
          <p className="mr-1 hidden sm:block">Share</p>
        </Button>
      </DialogTrigger>
      <DialogContent className="shad-dialog max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="break-words pr-6 text-left">
            Share &ldquo;{title}&rdquo;
          </DialogTitle>
          <DialogDescription className="text-left text-blue-100">
            {canManage
              ? "People you add get a notification and can open it from their documents."
              : "Only editors can change who has access."}
          </DialogDescription>
        </DialogHeader>

        {canManage && (
          <form onSubmit={invite} noValidate className="mt-4 space-y-2">
            <Label htmlFor="share-email" className="text-blue-100">
              Add people by email
            </Label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex flex-1 rounded-md bg-dark-400">
                <Input
                  id="share-email"
                  type="email"
                  autoComplete="off"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                    setInvited("");
                  }}
                  className="share-input"
                />
                <UserTypeSelector
                  userType={userType}
                  setUserType={setUserType}
                  label="Access for new person"
                />
              </div>
              <Button
                type="submit"
                className="gradient-blue h-11 px-5"
                disabled={loading || !email.trim()}
              >
                {loading ? "Inviting..." : "Invite"}
              </Button>
            </div>
            <div aria-live="polite">
              {error && (
                <p role="alert" className="text-sm text-red-400">
                  {error}
                </p>
              )}
              {invited && (
                <p className="flex items-center gap-1 text-sm text-green-400">
                  <Check aria-hidden="true" className="size-4" />
                  {invited}
                </p>
              )}
            </div>
          </form>
        )}

        <section aria-labelledby="share-people" className="mt-2">
          <h3 id="share-people" className="text-sm font-medium text-blue-100">
            People with access ({people.length})
          </h3>
          <ul className="flex flex-col divide-y divide-dark-400">
            {people.map((person) => (
              <Collaborator
                key={person.email}
                roomId={roomId}
                creatorId={creatorId}
                collaborator={person}
                isYou={isMe(person)}
                canManage={canManage}
              />
            ))}
          </ul>
        </section>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-dark-400 pt-4">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={copyLink}
              className="h-9 gap-2 bg-dark-400 px-3 text-white hover:bg-dark-500"
            >
              <Link2 aria-hidden="true" className="size-4" />
              Copy link
            </Button>
            <span aria-live="polite" className="text-xs text-blue-100">
              {copied === "yes" && "Link copied. Only people with access can open it."}
              {copied === "failed" && "Couldn't copy. Copy it from the address bar."}
            </span>
          </div>
          <DialogClose asChild>
            <Button type="button" className="gradient-blue h-9 px-5">
              Done
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareModal;
