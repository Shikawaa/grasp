"use client";

import { useActionState, useState } from "react";
import { submitPreferences } from "@/app/actions/profile";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { TapeButton } from "@/components/carnet/tape-button";
import type { Dictionary } from "@/lib/i18n";
import { locales, type Locale } from "@/lib/i18n/config";
import { getDeviceTimezone } from "@/lib/profile/preferences";
import styles from "./profile.module.css";

export function SettingsForm({
  copy, language, timezone, timezones,
}: {
  copy: Dictionary["profile"];
  language: Locale;
  timezone: string;
  timezones: string[];
}) {
  const [selectedLanguage, setLanguage] = useState(language);
  const [selectedTimezone, setTimezone] = useState(timezone);
  const [state, action, pending] = useActionState(submitPreferences, "idle");
  const invalidTimezone = state === "invalidTimezone";
  const error = invalidTimezone ? copy.settings.invalidTimezone
    : state === "invalid" ? copy.error.invalid : state === "unavailable" ? copy.error.save : null;

  return (
    <form action={action} className={styles.settingsForm} noValidate>
      <div>
        <label className={styles.note} htmlFor="settings-language">{copy.settings.language}</label>
        <select className={styles.control} id="settings-language" name="language"
          onChange={(event) => {
            const next = locales.find((value) => value === event.target.value);
            if (next) setLanguage(next);
          }} value={selectedLanguage}>
          {locales.map((value) => <option key={value} value={value}>{copy.onboarding.languages[value]}</option>)}
        </select>
      </div>
      <div>
        <label className={styles.note} htmlFor="settings-timezone">{copy.settings.timezone}</label>
        <input aria-describedby={invalidTimezone ? "timezone-hint settings-error" : "timezone-hint"}
            aria-invalid={invalidTimezone || undefined} autoComplete="off" className={styles.control}
            id="settings-timezone" list="profile-timezones" maxLength={100} name="timezone"
            onChange={(event) => setTimezone(event.target.value)} value={selectedTimezone} />
        <datalist id="profile-timezones">
          {timezones.map((value) => <option key={value} value={value} />)}
        </datalist>
        <p className={styles.meta} id="timezone-hint">{copy.settings.timezoneHint}</p>
        <SecondaryAction onClick={() => setTimezone(getDeviceTimezone())}>{copy.settings.device}</SecondaryAction>
      </div>
      {error && <p className={styles.note} id="settings-error" role="alert">{error}</p>}
      {state === "saved" && <p className={styles.note} role="status">{copy.settings.saved}</p>}
      {state === "unavailable" && !pending ? (
        <SecondaryAction accent="butter" type="submit">{copy.error.retry}</SecondaryAction>
      ) : (
        <TapeButton id="profile-settings:save" loadingLabel={copy.onboarding.saving} state={pending ? "loading" : "rest"} type="submit">
          {copy.settings.save}
        </TapeButton>
      )}
    </form>
  );
}
