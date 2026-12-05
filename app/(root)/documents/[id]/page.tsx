import CollaborativeRoom from "@/components/CollaborativeRoom";
import { getDocument } from "@/lib/actions/room.actions";
import { getClerkUsers } from "@/lib/actions/user.actions";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

const Document = async ({ params }: SearchParamProps) => {
  const { id } = await params;
  // Both start at once; the document lookup checks access itself.
  const [clerkUser, room] = await Promise.all([
    getCurrentUser(),
    getDocument({ roomId: id }),
  ]);
  if (!clerkUser) redirect("/sign-in");
  if(!room) redirect('/')

  const userIds = Object.keys(room.usersAccesses);
  const users = await getClerkUsers({ userIds });

  // Invited people may not have an account yet, and the lookup can fail.
  // Show their email instead so the document still opens.
  const userData = userIds.map((email, index): User => ({
    ...(users?.[index] ?? {
      id: email === room.metadata.email ? room.metadata.creatorId : email,
      name: email,
      avatar: "",
      color: "",
    }),
    email,
    userType: room.usersAccesses[email]?.includes("room:write")
      ? "editor"
      : "viewer",
  }));

  const currentUserEmail = clerkUser.emailAddresses[0].emailAddress;
  const currentUserType = room.usersAccesses[currentUserEmail]?.includes(
    "room:write"
  )
    ? "editor"
    : "viewer";

  return (
    <main className="flex w-full flex-col items-center">
      <CollaborativeRoom
        roomId={id}
        roomMetadata={room.metadata}
        users={userData}
        currentUserType={currentUserType}
        currentUserEmail={currentUserEmail}
      />
    </main>
  );
};

export default Document;
