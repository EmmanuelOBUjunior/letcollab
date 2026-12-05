import AddDocumentBtn from "@/components/AddDocumentBtn";
import DocumentList from "@/components/DocumentList";
import Header from "@/components/Header";
import Notifications from "@/components/Notifications";
import { getDocuments } from "@/lib/actions/room.actions";
import { getClerkUsers } from "@/lib/actions/user.actions";
import { dateConverter, getUserColor } from "@/lib/utils";
import { SignedIn, UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

const PEOPLE_SHOWN = 3;

const lastUsed = ({ lastConnectionAt, createdAt }: DocumentListItem) =>
  new Date(lastConnectionAt ?? createdAt).getTime();

const getDocumentRows = async (
  documents: DocumentListItem[],
  userEmail: string
): Promise<DocumentRow[]> => {
  const withPeople = documents.map((document) => {
    const emails = Object.keys(document.usersAccesses);
    return {
      document,
      emails,
      shown: emails.filter((email) => email !== userEmail).slice(0, PEOPLE_SHOWN),
    };
  });

  const needed = Array.from(
    new Set(
      withPeople.flatMap(({ document, shown }) => [document.metadata.email, ...shown])
    )
  );
  const users = await getClerkUsers({ userIds: needed });
  const people = new Map(
    needed.map((email, index): [string, DocumentPerson] => {
      const user = users?.[index];
      return [
        email,
        {
          email,
          name: user?.name ?? email,
          avatar: user?.avatar ?? "",
          color: user?.color ?? getUserColor(email),
        },
      ];
    })
  );

  return withPeople
    .sort((a, b) => lastUsed(b.document) - lastUsed(a.document))
    .map(({ document, emails, shown }) => {
      const { id, metadata, usersAccesses, createdAt, lastConnectionAt } = document;
      const isOwner = metadata.email === userEmail;
      const canEdit = usersAccesses[userEmail]?.[0] === "room:write";
      const others = emails.filter((email) => email !== userEmail).length;
      const owner = people.get(metadata.email);
      const ownerName = owner?.name ?? metadata.email;

      let sharing = `Shared by ${ownerName}`;
      if (isOwner) {
        sharing =
          others === 0
            ? "Only you"
            : `Shared with ${others} ${others === 1 ? "person" : "people"}`;
      }

      return {
        id,
        title: metadata.title?.trim() || "Untitled",
        isOwner,
        canEdit,
        canDelete: isOwner && canEdit,
        ownerName,
        ownerColor: owner?.color ?? getUserColor(metadata.email),
        sharing,
        activity: lastConnectionAt
          ? `Last opened ${dateConverter(lastConnectionAt)}`
          : `Created ${dateConverter(createdAt)}`,
        people: shown.flatMap((email) => people.get(email) ?? []),
        peopleCount: others,
      };
    });
};

const Home = async () => {
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const email = clerkUser.emailAddresses[0].emailAddress;
  const roomDocuments = await getDocuments();
  const documents = roomDocuments
    ? await getDocumentRows(roomDocuments.data, email)
    : null;

  return (
    <main className="home-container">
      <Header className="sticky left-0 top-0 z-10">
        <div className="flex items-center gap-2 lg:gap-4">
          <Notifications />
          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </Header>

      <div className="mx-auto flex w-full max-w-[920px] flex-col gap-6 px-4 pb-16 pt-6 sm:pt-10">
        {documents === null ? (
          <div role="alert" className="py-16 text-center">
            <p>We couldn&apos;t load your documents.</p>
            <p className="mt-1 text-sm text-blue-100">
              Check your connection, then load the page again.
            </p>
            {/* A full page load, so a failed connection starts fresh. */}
            <form action="/" className="mt-5">
              <button className="h-11 rounded-lg bg-dark-400 px-5 text-sm font-medium hover:bg-dark-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400">
                Try again
              </button>
            </form>
          </div>
        ) : documents.length > 0 ? (
          <>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-28-semibold">Documents</h1>
              <AddDocumentBtn />
            </div>
            <DocumentList documents={documents} />
          </>
        ) : (
          <div className="flex flex-col items-center gap-6 py-16 text-center">
            <div>
              <h1 className="text-28-semibold">Start your first document</h1>
              <p className="mx-auto mt-2 max-w-[44ch] text-blue-100">
                Write in it on your own, or use Share to invite people by email
                and edit together.
              </p>
            </div>
            <AddDocumentBtn />
          </div>
        )}
      </div>
    </main>
  );
};

export default Home;
