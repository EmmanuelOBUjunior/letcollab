import Header from "@/components/Header";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

// Shown the moment a document is clicked, while the server looks it up.
const DocumentLoading = () => (
  <main className="flex w-full flex-col items-center">
    <div className="collaborative-room" aria-busy="true">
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
          <div className="mx-2 h-6 w-40 animate-pulse rounded-md bg-dark-400 sm:w-56" />
        </div>
        <div className="h-9 w-12 animate-pulse rounded-lg bg-dark-400 sm:w-24" />
      </Header>
      <div className="flex w-full flex-1 justify-center px-5 pt-5 xl:pt-10">
        <div className="w-full max-w-[800px] space-y-4 bg-dark-200 p-10">
          <p className="sr-only" role="status">
            Opening document...
          </p>
          <div className="h-4 w-3/4 animate-pulse rounded bg-dark-400" />
          <div className="h-4 w-full animate-pulse rounded bg-dark-400" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-dark-400" />
        </div>
      </div>
    </div>
  </main>
);

export default DocumentLoading;
