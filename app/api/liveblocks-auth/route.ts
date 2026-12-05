import { liveblocks } from "@/lib/liveblocks";
import { getDisplayName, getUserColor } from "@/lib/utils";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { timed } from "@/lib/devTiming"; // TEMPORARY



export async function POST() {
  // Get the current user from your database
  const clerkUser = await timed("liveblocks-auth: currentUser", () => currentUser())
  if(!clerkUser) redirect('/sign-in')

    const {id, firstName, lastName, emailAddresses, imageUrl} = clerkUser
    
    const user= {
        id,
        info:{
            id,
            name: getDisplayName(firstName, lastName, emailAddresses[0].emailAddress),
            email: emailAddresses[0].emailAddress,
            avatar: imageUrl,
            color: getUserColor(id)
        }
    }

  // Identify the user and return the result
  const { status, body } = await timed("liveblocks-auth: identifyUser", () => liveblocks.identifyUser(
    {
      userId: user.info.email,
      groupIds:[], // Optional
    },
    { userInfo: user.info },
  ));

  return new Response(body, { status });
}