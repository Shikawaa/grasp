import { timingSafeEqual } from "node:crypto";
import { getScheduledJobs, withGenerationOwner } from "@/lib/db/server";
import { runGeneration } from "@/lib/themes/journey-server";

export const maxDuration = 300;
export const dynamic = "force-dynamic";
const startBudget = 90_000;

function validSecret(value: string | null) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !value) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const candidate = Buffer.from(value);
  return expected.length === candidate.length && timingSafeEqual(expected, candidate);
}

export async function GET(request: Request) {
  if (!validSecret(request.headers.get("authorization"))) return new Response(null, { status: 401 });
  const deadline = Date.now() + startBudget;
  let processed = 0;
  try {
    while (Date.now() < deadline) {
      const jobs = await getScheduledJobs();
      let advanced = false;
      for (const job of jobs) {
        if (Date.now() >= deadline) break;
        const progress = await runGeneration(job.id, false, (operation) => withGenerationOwner(job.user_id, operation));
        if (progress && progress.cursor !== job.cursor) {
          advanced = true;
          processed++;
        }
      }
      if (!advanced) break;
    }
    return Response.json({ processed });
  } catch {
    return Response.json({ processed }, { status: 503 });
  }
}
