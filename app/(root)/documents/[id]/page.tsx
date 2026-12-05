import CollaborativeRoom from "@/components/CollaborativeRoom";
import { getDocument } from "@/lib/actions/room.actions";
import { getClerkUsers } from "@/lib/actions/user.actions";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { note, timed } from "@/lib/devTiming"; // TEMPORARY

const Document = async ({ params }: SearchParamProps) => {
  const { id } = await params;
  note("---- document page request");
  const pageStart = performance.now(); // TEMPORARY
  // Both start at once; the document lookup checks access itself.
  const [clerkUser, room] = await Promise.all([
    timed("page: currentUser", () => currentUser()),
    timed("page: getDocument", () => getDocument({ roomId: id })),
  ]);
  if (!clerkUser) redirect("/sign-in");
  if(!room) redirect('/')

  const userIds = Object.keys(room.usersAccesses);
  const users = await timed("page: getClerkUsers", () => getClerkUsers({ userIds }));
  note(`page: server total ${Math.round(performance.now() - pageStart)} ms`); // TEMPORARY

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

  const currentUserType = room.usersAccesses[
    clerkUser.emailAddresses[0].emailAddress
  ]?.includes("room:write")
    ? "editor"
    : "viewer";

  return (
    <main className="flex w-full flex-col items-center">
      <CollaborativeRoom
        roomId={id}
        roomMetadata={room.metadata}
        users={userData}
        currentUserType={currentUserType}
      />
    </main>
  );
};

export default Document;
