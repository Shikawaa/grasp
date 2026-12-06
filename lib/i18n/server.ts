import "server-only";

import { cookies, headers } from "next/headers";
import { hasAuthEnv } from "@/lib/env";
import { UnauthorizedError } from "@/lib/auth/server";
import { getRequestProfile } from "@/lib/profile/server";
import { getDictionary } from "@/lib/i18n";
import {
  languageCookieName,
  publicLocaleHeader,
  resolveLocale,
  type Locale,
} from "@/lib/i18n/config";

export async function getLocale(): Promise<Locale> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);

  let profileLanguage: Locale | undefined;
  // The cookie is only a hint to avoid a session lookup on anonymous pages.
  if (
    headerStore.get(publicLocaleHeader) !== "1"
    && hasAuthEnv()
    && cookieStore.has("__Secure-neon-auth.session_token")
  ) {
    try {
      const { profile } = await getRequestProfile();
      profileLanguage = profile?.language;
    } catch (error) {
      if (!(error instanceof UnauthorizedError)) throw error;
    }
  }

  return resolveLocale({
    profileLanguage,
    cookieLanguage: cookieStore.get(languageCookieName)?.value,
    acceptLanguage: headerStore.get("accept-language"),
  });
}

export async function getServerDictionary() {
  const locale = await getLocale();
  return { dictionary: getDictionary(locale), locale };
}
