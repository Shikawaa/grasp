import "server-only";

import { cache } from "react";
import { UnauthorizedError } from "../auth/server";
import { withUserData } from "../db/server";

export const getRequestProfile = cache(async () => {
  try {
    const profile = await withUserData((queries) => queries.getProfile());
    return { available: true, profile } as const;
  } catch (error) {
    if (error instanceof UnauthorizedError) throw error;
    return { available: false, profile: null } as const;
  }
});
