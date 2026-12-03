"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { parseStringify } from "../utils";
import { requireRoomAccess, requireUser } from "../auth";

export const getClerkUsers = async ({ userIds }: { userIds: string[] }) => {
  try {
    await requireUser();

    const { data } = await (await clerkClient()).users.getUserList();

    const users = data.map((user) => ({
      id: user.id,
      name: `${user.firstName} ${user.lastName}`,
      email: user.emailAddresses[0].emailAddress,
      avatar: user.imageUrl,
    }));
    const sortedUsers = userIds.map((email) =>
      users.find((user) => user.email === email)
    );

    return parseStringify(sortedUsers);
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
      const filteredUsers = users.filter((email: string) => {
        email.toLowerCase().includes(lowerCaseText);
      });
      return parseStringify(filteredUsers);
    }
    return parseStringify(users);
  } catch (error) {
    console.log("Error fetching document users: ", error);
  }
};
