"use client";

import { Search, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import DeleteModal from "./DeleteModal";

const filters = [
  { id: "all", label: "All", matches: () => true },
  { id: "yours", label: "Yours", matches: (doc: DocumentRow) => doc.isOwner },
  {
    id: "shared",
    label: "Shared with you",
    matches: (doc: DocumentRow) => !doc.isOwner,
  },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400";

// The page takes its owner's color, the same one their cursor has in the editor.
const PageIcon = ({ color }: { color: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 32 40"
    className="h-10 w-8 shrink-0"
    style={{ color }}
  >
    <path
      d="M4 0h18l10 10v26a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z"
      fill="currentColor"
      fillOpacity="0.22"
    />
    <path d="M22 0l10 10h-8a2 2 0 0 1-2-2V0Z" fill="currentColor" />
    <path
      d="M7 19h18M7 25h18M7 31h11"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const People = ({ people, total }: { people: DocumentPerson[]; total: number }) => (
  <ul
    aria-label={`People: ${people.map(({ name }) => name).join(", ")}${
      total > people.length ? ` and ${total - people.length} more` : ""
    }`}
    className="hidden w-[104px] shrink-0 justify-end -space-x-2 sm:flex"
  >
    {people.map(({ email, name, avatar, color }) => (
      <li
        key={email}
        title={name}
        className="flex size-8 items-center justify-center overflow-hidden rounded-full border-2 bg-dark-400 text-xs font-medium uppercase text-white"
        style={{ borderColor: color }}
      >
        {avatar ? (
          <Image src={avatar} alt="" width={32} height={32} className="size-full object-cover" />
        ) : (
          name.charAt(0)
        )}
      </li>
    ))}
    {total > people.length && (
      <li className="flex size-8 items-center justify-center rounded-full bg-dark-500 text-xs font-medium text-white">
        +{total - people.length}
      </li>
    )}
  </ul>
);

const DocumentList = ({ documents }: { documents: DocumentRow[] }) => {
  const [search, setSearch] = useState("");
  const [filterId, setFilterId] = useState("all");

  const filter = filters.find(({ id }) => id === filterId) ?? filters[0];
  const query = search.trim().toLowerCase();
  const visible = documents.filter(
    (doc) =>
      filter.matches(doc) &&
      (doc.title.toLowerCase().includes(query) ||
        doc.ownerName.toLowerCase().includes(query))
  );

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative flex-1 sm:max-w-xs">
          <span className="sr-only">Search documents</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-blue-100"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or owner"
            className={cn(
              "h-11 w-full rounded-lg bg-dark-350 pl-10 pr-3 text-base text-white placeholder:text-blue-100/70 sm:text-sm",
              focusRing
            )}
          />
        </label>

        <div role="group" aria-label="Show documents" className="flex gap-1">
          {filters.map(({ id, label, matches }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === filter.id}
              onClick={() => setFilterId(id)}
              className={cn(
                "h-11 rounded-lg px-3 text-sm text-blue-100 transition-colors hover:bg-dark-350",
                id === filter.id && "bg-dark-400 text-white hover:bg-dark-400",
                focusRing
              )}
            >
              {label}{" "}
              <span className="tabular-nums text-blue-100">
                {documents.filter(matches).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="sr-only">
        {visible.length} {visible.length === 1 ? "document" : "documents"} shown
      </p>

      {visible.length > 0 ? (
        <ul className="divide-y divide-dark-400/60 border-y border-dark-400/60">
          {visible.map((doc) => (
            <li
              key={doc.id}
              className="relative flex items-center gap-4 px-2 py-4 transition-colors focus-within:bg-dark-300 hover:bg-dark-300 sm:px-3"
            >
              <PageIcon color={doc.ownerColor} />

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/documents/${doc.id}`}
                    onClick={() => { try { sessionStorage.setItem("docClick", String(Date.now())); } catch {} }} // TEMPORARY
                    className="truncate rounded-sm text-base font-medium after:absolute after:inset-0 after:rounded-sm focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-blue-400"
                  >
                    {doc.title}
                  </Link>
                  {!doc.canEdit && (
                    <span className="shrink-0 rounded-md bg-dark-400 px-2 py-0.5 text-xs text-blue-100">
                      View only
                    </span>
                  )}
                </div>
                <p className="truncate text-sm text-blue-100">{doc.sharing}</p>
                <p className="text-sm text-blue-100/80 md:hidden">{doc.activity}</p>
              </div>

              <p className="hidden w-44 shrink-0 text-sm text-blue-100/80 md:block">
                {doc.activity}
              </p>
              {doc.people.length > 0 ? (
                <People people={doc.people} total={doc.peopleCount} />
              ) : (
                <div className="hidden w-[104px] shrink-0 sm:block" />
              )}

              <div className="relative z-[1] flex w-9 shrink-0 justify-center">
                {doc.canDelete && <DeleteModal roomId={doc.id} title={doc.title} />}
              </div>
            </li>
          ))}
        </ul>
      ) : query ? (
        <div className="py-12 text-center">
          <p className="break-words text-white">
            No documents match &ldquo;{search.trim()}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setFilterId("all");
            }}
            className={cn(
              "mt-3 h-11 rounded-lg px-4 text-sm text-blue-100 underline underline-offset-4 hover:text-white",
              focusRing
            )}
          >
            Show all documents
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-12 text-center text-blue-100">
          <Users aria-hidden="true" className="size-8" />
          <p>
            {filter.id === "yours"
              ? "You haven't created a document yet."
              : "Documents that other people share with you will appear here."}
          </p>
        </div>
      )}
    </>
  );
};

export default DocumentList;
