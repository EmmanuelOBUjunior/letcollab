import { useOthers } from "@liveblocks/react/suspense";
import Image from "next/image";

const MAX_SHOWN = 3;

const ActiveCollaborators = () => {
  const others = useOthers();

  // The same person can have the page open in two tabs.
  const people = Array.from(
    new Map(others.map(({ info }) => [info.id, info])).values()
  );
  if (people.length === 0) return null;

  const shown = people.slice(0, MAX_SHOWN);
  const hidden = people.slice(MAX_SHOWN);
  const names = people.map(({ name }) => name).join(", ");

  return (
    <ul
      aria-label={`Also here now: ${names}`}
      title={`Also here now: ${names}`}
      className="flex items-center -space-x-2"
    >
      {shown.map(({ id, avatar, name, color }, index) => (
        <li
          key={id}
          title={`${name} is here`}
          className={`flex size-8 items-center justify-center overflow-hidden rounded-full border-2 bg-dark-400 text-xs font-medium uppercase text-white ${
            index > 0 ? "hidden sm:flex" : ""
          }`}
          style={{ borderColor: color }}
        >
          {avatar ? (
            <Image
              src={avatar}
              width={32}
              height={32}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            name.charAt(0)
          )}
        </li>
      ))}
      {people.length > 1 && (
        <li
          title={hidden.map(({ name }) => name).join(", ") || undefined}
          className="flex size-8 items-center justify-center rounded-full bg-dark-500 text-xs font-medium text-white sm:hidden"
        >
          +{people.length - 1}
        </li>
      )}
      {hidden.length > 0 && (
        <li
          title={hidden.map(({ name }) => name).join(", ")}
          className="hidden size-8 items-center justify-center rounded-full bg-dark-500 text-xs font-medium text-white sm:flex"
        >
          +{hidden.length}
        </li>
      )}
    </ul>
  );
};

export default ActiveCollaborators;
