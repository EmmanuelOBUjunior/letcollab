import Image from "next/image";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import UserTypeSelector from "./UserTypeSelector";
import { Button } from "./ui/button";
import {
  removeCollaborator,
  updateDocumentAccess,
} from "@/lib/actions/room.actions";

const accessText = { editor: "can edit", viewer: "can view", creator: "Owner" };

const Collaborator = ({
  roomId,
  creatorId,
  collaborator,
  isYou,
  canManage,
}: CollaboratorProps) => {
  const [busy, setBusy] = useState(false);
  const [userType, setUserType] = useState<UserType>(
    collaborator.userType || "viewer"
  );
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const { email } = collaborator;
  // People without an account (or whose lookup failed) only have an email.
  const hasName = collaborator.name && collaborator.name !== email;
  const displayName = hasName ? collaborator.name : email;
  const isOwner = creatorId === collaborator.id;

  // Show a newer access level after the list refreshes.
  useEffect(() => {
    setUserType(collaborator.userType || "viewer");
  }, [collaborator.userType]);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(timer);
  }, [saved]);

  const run = async (action: () => Promise<ShareResult>) => {
    setBusy(true);
    setError("");
    setSaved(false);
    let result: ShareResult;
    try {
      result = await action();
    } catch (err) {
      console.error(err);
      result = { error: "Something went wrong. Try again." };
    }
    setError(result.error ?? "");
    setBusy(false);
    return result;
  };

  const changeAccess = async (type: string) => {
    const previous = userType;
    const result = await run(() =>
      updateDocumentAccess({ roomId, email, userType: type as UserType })
    );
    if (result.error) setUserType(previous);
    else setSaved(true);
  };

  const remove = async () => {
    const result = await run(() => removeCollaborator({ roomId, email }));
    if (result.error) setConfirming(false);
  };

  const showControls = canManage && !isOwner && !isYou;

  return (
    <li className="py-3">
      <div className="flex items-center gap-3">
        {collaborator.avatar ? (
          <Image
            src={collaborator.avatar}
            alt=""
            width={36}
            height={36}
            className="size-9 shrink-0 rounded-full"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-dark-400 text-sm uppercase text-white"
          >
            {displayName.charAt(0)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">
            {displayName}
            {isYou && <span className="font-normal text-blue-100"> (you)</span>}
          </p>
          {hasName && (
            <p className="truncate text-sm text-blue-100/70">{email}</p>
          )}
        </div>

        {showControls ? (
          <div className="flex shrink-0 items-center">
            <UserTypeSelector
              userType={userType}
              setUserType={setUserType}
              onClickHandler={changeAccess}
              label={`Access for ${displayName}`}
            />
            <button
              type="button"
              onClick={() => setConfirming(true)}
              disabled={busy}
              aria-label={`Remove ${displayName}`}
              title={`Remove ${displayName}`}
              className="flex size-8 items-center justify-center rounded-md text-blue-100 hover:bg-dark-400 hover:text-red-400 disabled:opacity-50"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        ) : (
          <p className="shrink-0 text-sm text-blue-100">
            {isOwner ? "Owner" : accessText[userType]}
          </p>
        )}
      </div>

      <div aria-live="polite" className="pl-12">
        {busy && !confirming && (
          <p className="pt-1 text-xs text-blue-100/70">Saving...</p>
        )}
        {saved && <p className="pt-1 text-xs text-green-400">Saved</p>}
        {error && (
          <p role="alert" className="pt-1 text-sm text-red-400">
            {error}
          </p>
        )}
      </div>

      {confirming && (
        <div className="ml-12 mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-dark-400/60 p-2 text-sm text-white">
          <span className="mr-auto">Remove {displayName}?</span>
          <Button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={busy}
            className="h-8 bg-dark-400 px-3 text-white hover:bg-dark-500"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={remove}
            disabled={busy}
            className="gradient-red h-8 px-3"
          >
            {busy ? "Removing..." : "Remove"}
          </Button>
        </div>
      )}
    </li>
  );
};

export default Collaborator;
