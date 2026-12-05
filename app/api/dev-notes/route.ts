// TEMPORARY: receives timing notes from the browser. Remove after.
import { note } from "@/lib/devTiming";
export async function POST(req: Request) {
  note("browser " + (await req.text()).slice(0, 300));
  return new Response(null, { status: 204 });
}
