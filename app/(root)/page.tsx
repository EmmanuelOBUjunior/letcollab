import AddDocumentBtn from "@/components/AddDocumentBtn";
import DeleteModal from "@/components/DeleteModal";
import Header from "@/components/Header";
import Notifications from "@/components/Notifications";
import { getDocuments } from "@/lib/actions/room.actions";
import { dateConverter } from "@/lib/utils";
import { SignedIn, UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

const Home = async () => {
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const email = clerkUser.emailAddresses[0].emailAddress;
  const roomDocuments  = await getDocuments()

  return (
    <main className="home-container">
      <Header className="sticky left-0 top-0">
        <div className="flex items-center gap-2 lg:gap-4">
          <Notifications/>
          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </Header>
      <div>
        {!roomDocuments ? (
          <p role="alert" className="py-10 text-center text-blue-100">
            We couldn&apos;t load your documents. Please refresh the page to try again.
          </p>
        ) : roomDocuments.data.length > 0 ? (
          <div className="document-list-container">
             <div className="max-w-[730px] flex w-full justify-between">
              <h3 className="text-28-semibold">All Documents</h3>
              <AddDocumentBtn />
              </div> 
              <ul className="document-ul">
                {roomDocuments.data.map(({id, metadata, usersAccesses, createdAt}: DocumentListItem)=>(
                  <li key={id} className="document-list-item">
                    <Link href={`/documents/${id}`} className="flex flex-1 items-center gap-4">
                      <div className="hidden rounded-md bg-dark-500 p-2 sm:block">
                        <Image src='/assets/icons/doc.svg' width={40} height={40} alt="file"/>
                      </div>
                      <div className="space-y-1">
                        <p className="line-clamp-1 text-lg">{metadata.title}</p>
                        <p className="text-sm font-light text-blue-100">Created about {dateConverter(createdAt)}</p>
                      </div> 
                    </Link>
                    {usersAccesses[email]?.[0] === "room:write" && <DeleteModal roomId = {id}/>}
                  </li>
                ))}
              </ul>
          </div>
        ) : (
          <div>
            <Image
              src="/assets/icons/doc.svg"
              width={40}
              height={40}
              alt="Document"
              className="mx-auto"
            />
            <AddDocumentBtn />
          </div>
        )}
      </div>
    </main>
  );
};

export default Home;
