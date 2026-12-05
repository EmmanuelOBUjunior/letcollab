import { currentUser } from "@clerk/nextjs/server";
import { cache } from "react";
import { liveblocks } from "./liveblocks";
import { getDisplayName } from "./utils";

// Server-only helpers. Keep this file free of "use server": its exports must
// not become endpoints that the browser can call.

// Each call to Clerk's currentUser() is a network request. Remember the
// answer for the rest of the page visit, so it's only asked once.
export const getCurrentUser = cache(() => currentUser());

export const requireUser = async () => {
  const user = await getCurrentUser();
  if (!user) throw new Error("You must be signed in");

  const email = user.emailAddresses[0].emailAddress;

  return {
    id: user.id,
    email,
    name: getDisplayName(user.firstName, user.lastName, email),
    avatar: user.imageUrl,
  };
};

// Throws unless the signed-in user has the required access to the room.
export const requireRoomAccess = async (
  roomId: string,
  level: "view" | "edit"
) => {
  // Neither lookup needs the other, so run them at the same time.
  const [user, room] = await Promise.all([
    requireUser(),
    liveblocks.getRoom(roomId),
  ]);

  const access: readonly string[] = Object.hasOwn(room.usersAccesses, user.email)
    ? room.usersAccesses[user.email]
    : [];
  const canEdit = access.includes("room:write");
  const canView = canEdit || access.includes("room:read");

  if (level === "edit" ? !canEdit : !canView) {
    throw new Error("You do not have access to this document");
  }

  return { user, room };
};
