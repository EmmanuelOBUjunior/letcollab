// TEMPORARY: timing notes for the slow document opening. Remove after.
import fs from "fs";
const FILE = "/private/tmp/claude-501/-Volumes-Charis-Dev-letcollab/486f1519-8fa7-483e-958b-7e308a6cf71c/scratchpad/timing.log";
export const note = (label: string) =>
  fs.appendFileSync(FILE, `${new Date().toISOString().slice(11, 23)} ${label}\n`);
export async function timed<T>(label: string, work: () => Promise<T>) {
  const start = performance.now();
  try {
    return await work();
  } finally {
    note(`${label}: ${Math.round(performance.now() - start)} ms`);
  }
}
