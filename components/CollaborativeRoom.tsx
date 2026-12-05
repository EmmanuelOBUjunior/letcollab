"use client";

import { ClientSideSuspense, RoomProvider } from "@liveblocks/react/suspense";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Loader from "./Loader";
import { Editor } from "@/components/editor/Editor";
import Header from "@/components/Header";
import ActiveCollaborators from "./ActiveCollaborators";
import DocumentMenu from "./DocumentMenu";
import DocumentTitle from "./DocumentTitle";
import SaveStatus from "./SaveStatus";
import ShareModal from "./ShareModal";
import { DevTiming } from "./DevTiming"; // TEMPORARY

const CollaborativeRoom = ({
  roomId,
  roomMetadata,
  users,
  currentUserType,
}: CollaborativeRoomProps) => {
  const canEdit = currentUserType === "editor";

  return (
    <RoomProvider id={roomId}>
      <DevTiming step="1 page arrived, connecting to room" />
      {/* The title bar shows at once; only parts that need the live room wait. */}
      <div className="collaborative-room">
        <Header className="gap-2 px-3 sm:gap-3 sm:px-4" hideLogoOnMobile>
          <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
            <Link
              href="/"
              title="All documents"
              className="flex shrink-0 items-center gap-1 rounded-md p-1.5 text-sm text-blue-100 hover:bg-dark-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <ArrowLeft aria-hidden="true" className="size-5" />
              <span className="sr-only lg:not-sr-only">Documents</span>
            </Link>
            <DocumentTitle
              roomId={roomId}
              title={roomMetadata.title}
              canEdit={canEdit}
            />
            {canEdit ? (
              <ClientSideSuspense fallback={null}>
                <SaveStatus />
              </ClientSideSuspense>
            ) : (
              <p className="view-only-tag shrink-0">View only</p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <ClientSideSuspense fallback={null}>
              <ActiveCollaborators />
            </ClientSideSuspense>
            <ShareModal
              roomId={roomId}
              collaborators={users}
              creatorId={roomMetadata.creatorId}
              currentUserType={currentUserType}
            />
            {canEdit && (
              <DocumentMenu roomId={roomId} title={roomMetadata.title} />
            )}
            <SignedOut>
              <SignInButton />
            </SignedOut>
            <SignedIn>
              <div className="hidden sm:block">
                <UserButton />
              </div>
            </SignedIn>
          </div>
        </Header>
        <ClientSideSuspense fallback={<Loader className="h-auto flex-1" />}>
          <DevTiming step="2 room connected" />
          <Editor roomId={roomId} currentUserType={currentUserType} />
        </ClientSideSuspense>
      </div>
    </RoomProvider>
  );
};

export default CollaborativeRoom;
