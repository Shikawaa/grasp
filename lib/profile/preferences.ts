import { z } from "zod";
import { locales } from "../i18n/config";

export const defaultTimezone = "Europe/Paris";

export const timezoneSchema = z.string().trim().max(100).refine((value) => {
  // A named zone follows daylight saving changes. A numeric offset does not.
  if (!/^[A-Za-z]/.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
});

export const preferencesSchema = z.strictObject({
  language: z.enum(locales),
  timezone: timezoneSchema,
});

export function getDeviceTimezone(): string {
  const timezone = timezoneSchema.safeParse(Intl.DateTimeFormat().resolvedOptions().timeZone);
  return timezone.success ? timezone.data : defaultTimezone;
}
