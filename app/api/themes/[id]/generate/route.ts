import { z } from "zod";
import { requireUser, UnauthorizedError } from "@/lib/auth/server";
import { runGeneration } from "@/lib/themes/journey-server";

export const maxDuration = 220;
const input = z.object({ retry: z.boolean() });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireUser();
    if (!request.headers.get("content-type")?.startsWith("application/json")) return new Response(null, { status: 415 });
    const id = z.uuid().safeParse((await params).id);
    const body = input.safeParse(await request.json().catch(() => null));
    if (!id.success || !body.success) return new Response(null, { status: 400 });
    const state = await runGeneration(id.data, body.data.retry);
    return state ? Response.json(state) : new Response(null, { status: 404 });
  } catch (error) {
    return new Response(null, { status: error instanceof UnauthorizedError ? 401 : 503 });
  }
}
