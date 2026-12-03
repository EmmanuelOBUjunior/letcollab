"use server";

import type { RoomData } from "@liveblocks/node";
import { nanoid } from "nanoid";
import { requireRoomAccess, requireUser } from "../auth";
import { liveblocks } from "../liveblocks";
import { revalidatePath } from "next/cache";
import { getAccessType, parseStringify } from "../utils";
import { redirect } from "next/navigation";
import { title } from "process";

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

export const updateDocument = async (roomId: string, title: string) => {
  try {
    await requireRoomAccess(roomId, "edit");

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
  email,
  userType,
}: ShareDocumentParams) => {
  try {
    const { user: updatedBy, room: currentRoom } = await requireRoomAccess(
      roomId,
      "edit"
    );
    if (currentRoom.metadata.email === email) {
      throw new Error("You cannot change the owner's access");
    }

    const usersAccesses: RoomAccesses = {
      [email]: getAccessType(userType) as AccessType,
    };
    const room = await liveblocks.updateRoom(roomId, { usersAccesses });

    if (room) {
      const notificationId = nanoid()
      await liveblocks.triggerInboxNotification({
        userId:email,
        kind: '$documentAccess',
        subjectId: notificationId,
        activityData: {
          userType,
          title: `You have being granted ${userType} access to the document by ${updatedBy.name}`,
          updatedBy: updatedBy.name,
          avatar: updatedBy.avatar,
          email: updatedBy.email,
        },
        roomId
      })
    }

    revalidatePath(`/documents/${roomId}`);
    return parseStringify(room);
  } catch (error) {
    console.log("Error happened while updating a room access", error);
  }
};

export const removeCollaborator = async ({
  roomId,
  email,
}: {
  roomId: string;
  email: string;
}) => {
  try {
    const { room } = await requireRoomAccess(roomId, "edit");
    if (room.metadata.email === email) {
      throw new Error("You cannot remove yourself from the document");
    }
    const updatedRoom = await liveblocks.updateRoom(roomId, {
      usersAccesses: {
        [email]: null,
      },
    });

    revalidatePath(`/documents/${roomId}`);
    return parseStringify(updatedRoom);
  } catch (error) {
    console.log("Error happened while trying to remove collaborator:", error);
  }
};

export const deleteDocument = async (roomId: string) => {
  try {
    await requireRoomAccess(roomId, "edit")
    await liveblocks.deleteRoom(roomId)
    revalidatePath('/')
    redirect('/')
  } catch (error) {
      console.log('Error happened while deleting a room: ', error)
  }
};
