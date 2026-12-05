"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { getDisplayName, getUserColor, parseStringify } from "../utils";
import { requireRoomAccess, requireUser } from "../auth";
import { timed } from "../devTiming"; // TEMPORARY

// Clerk accepts at most 100 email addresses per lookup.
const CLERK_BATCH_SIZE = 100;

// Returns one entry per email, in order. Emails without an account are undefined.
export const getClerkUsers = async ({ userIds }: { userIds: string[] }) => {
  try {
    await requireUser();

    // An empty filter would make Clerk return unrelated users.
    const emails = Array.from(new Set(userIds)).filter(Boolean);
    const client = await clerkClient();

    const batches = [];
    for (let i = 0; i < emails.length; i += CLERK_BATCH_SIZE) {
      batches.push(
        client.users.getUserList({
          emailAddress: emails.slice(i, i + CLERK_BATCH_SIZE),
          limit: CLERK_BATCH_SIZE,
        })
      );
    }
    const done = Promise.all(batches); // TEMPORARY
    const data = (await timed("server: Clerk getUserList (" + emails.length + " emails)", () => done)) // TEMPORARY
     .flatMap((batch) => batch.data);

    const users = data.map((user) => ({
      id: user.id,
      name: getDisplayName(
        user.firstName,
        user.lastName,
        user.emailAddresses[0].emailAddress
      ),
      email: user.emailAddresses[0].emailAddress,
      avatar: user.imageUrl,
      color: getUserColor(user.id),
    }));
    const usersByEmail = new Map(users.map((user) => [user.email, user]));

    return userIds.map((email) => usersByEmail.get(email));
  } catch (error) {
    console.log("Could not get users", error);
  }
};

export const getDocumentUsers = async ({
  roomId,
  text,
}: {
  roomId: string;
  text: string;
}) => {
  try {
    const { user, room } = await requireRoomAccess(roomId, "view");

    const users = Object.keys(room.usersAccesses).filter(
      (email) => email !== user.email
    );
    if (text.length) {
      const lowerCaseText = text.toLowerCase();
      const filteredUsers = users.filter((email: string) =>
        email.toLowerCase().includes(lowerCaseText)
      );
      return parseStringify(filteredUsers);
    }
    return parseStringify(users);
  } catch (error) {
    console.log("Error fetching document users: ", error);
  }
};
