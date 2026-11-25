import { z } from "zod";
import { GenerationError } from "@/lib/ai/client";
import { requireUser, UnauthorizedError } from "@/lib/auth/server";
import { makeProposals } from "@/lib/themes/proposals-server";

export const maxDuration = 150;
const bodySchema = z.object({ refreshBatchId: z.uuid().nullable() });

export async function POST(request: Request) {
  try {
    await requireUser();
    if (!request.headers.get("content-type")?.startsWith("application/json")) return new Response(null, { status: 415 });
    const body = bodySchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return Response.json({ state: "stale" }, { status: 400 });
    const result = await makeProposals(body.data.refreshBatchId);
    return Response.json(result);
  } catch (error) {
    if (error instanceof UnauthorizedError) return new Response(null, { status: 401 });
    return Response.json({ state: error instanceof GenerationError ? error.code : "unavailable" }, { status: 503 });
  }
}
