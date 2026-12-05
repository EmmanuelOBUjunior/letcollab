"use server";

import type { RoomData } from "@liveblocks/node";
import { nanoid } from "nanoid";
import { requireRoomAccess, requireUser } from "../auth";
import { liveblocks } from "../liveblocks";
import { revalidatePath } from "next/cache";
import { getAccessType, normalizeEmail, parseStringify } from "../utils";

type RoomPage = Awaited<ReturnType<typeof liveblocks.getRooms>>;

export const createDocument = async () => {
  const roomId = nanoid();

  try {
    const { id: userId, email } = await requireUser();

    const metadata = {
      creatorId: userId,
      email,
      title: "Untitled",
    };

    const usersAccesses: RoomAccesses = {
      [email]: ["room:write"],
    };

    const room = await liveblocks.createRoom(roomId, {
      metadata,
      usersAccesses,
      defaultAccesses: [],
    });

    revalidatePath("/");
    return parseStringify(room);
  } catch (error) {
    console.log("Error happened while creating a room: ", error);
  }
};

export const getDocument = async ({ roomId }: { roomId: string }) => {
  try {
    const { room } = await requireRoomAccess(roomId, "view");

    return parseStringify(room);
  } catch (error) {
    console.log("Error happened while getting a room: ", error);
  }
};

export const updateDocument = async (roomId: string, rawTitle: string) => {
  try {
    await requireRoomAccess(roomId, "edit");

    const title = String(rawTitle ?? "").trim();
    if (!title || title.length > 100) return;

    const updatedRoom = await liveblocks.updateRoom(roomId, {
      metadata: {
        title,
      },
    });

    revalidatePath(`/documents/${roomId}`);
    return parseStringify(updatedRoom);
  } catch (error) {
    console.log("Error happened while updating a room: ", error);
  }
};

export const getDocuments = async () => {
  try {
    const { email } = await requireUser();

    // Liveblocks returns documents in batches, so keep going until the last one.
    const rooms: RoomData[] = [];
    let cursor: string | null = null;
    do {
      const page: RoomPage = await liveblocks.getRooms({
        userId: email,
        limit: 100,
        ...(cursor && { startingAfter: cursor }),
      });
      rooms.push(...page.data);
      cursor = page.nextCursor;
    } while (cursor);

    return parseStringify({ data: rooms });
  } catch (error) {
    console.log("Error happened while getting all room: ", error);
  }
};

export const updateDocumentAccess = async ({
  roomId,
  email: rawEmail,
  userType,
}: ShareDocumentParams): Promise<ShareResult> => {
  try {
    const { user: updatedBy, room: currentRoom } = await requireRoomAccess(
      roomId,
      "edit"
    );

    const email = normalizeEmail(rawEmail);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { error: "Enter a valid email address." };
    }
    if (normalizeEmail(String(currentRoom.metadata.email)) === email) {
      return { error: "The owner's access can't be changed." };
    }
    if (normalizeEmail(updatedBy.email) === email) {
      return { error: "You can't change your own access." };
    }

    const usersAccesses: Record<string, AccessType | null> = {
      [email]: getAccessType(userType) as AccessType,
    };
    // Replace entries saved earlier with different capital letters.
    for (const savedEmail of Object.keys(currentRoom.usersAccesses)) {
      if (savedEmail !== email && normalizeEmail(savedEmail) === email) {
        usersAccesses[savedEmail] = null;
      }
    }
    await liveblocks.updateRoom(roomId, { usersAccesses });

    // Access is already saved, so a failed notification is not a failed share.
    try {
      await liveblocks.triggerInboxNotification({
        userId: email,
        kind: "$documentAccess",
        subjectId: nanoid(),
        activityData: {
          userType,
          title: `You have being granted ${userType} access to the document by ${updatedBy.name}`,
          updatedBy: updatedBy.name,
          avatar: updatedBy.avatar,
          email: updatedBy.email,
        },
        roomId,
      });
    } catch (error) {
      console.log("Error happened while sending a share notification", error);
    }

    revalidatePath(`/documents/${roomId}`);
    return {};
  } catch (error) {
    console.log("Error happened while updating a room access", error);
    return { error: "Access couldn't be updated. Please try again." };
  }
};

export const removeCollaborator = async ({
  roomId,
  email,
}: {
  roomId: string;
  email: string;
}): Promise<ShareResult> => {
  try {
    const { room } = await requireRoomAccess(roomId, "edit");
    if (room.metadata.email === email) {
      return { error: "The owner can't be removed." };
    }
    await liveblocks.updateRoom(roomId, {
      usersAccesses: {
        [email]: null,
      },
    });

    revalidatePath(`/documents/${roomId}`);
    return {};
  } catch (error) {
    console.log("Error happened while trying to remove collaborator:", error);
    return { error: "This person couldn't be removed. Please try again." };
  }
};

export const deleteDocument = async (roomId: string) => {
  try {
    await requireRoomAccess(roomId, "edit")
    await liveblocks.deleteRoom(roomId)
    revalidatePath('/')
    return true
  } catch (error) {
      console.log('Error happened while deleting a room: ', error)
      return false
  }
};
