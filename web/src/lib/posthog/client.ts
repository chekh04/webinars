import posthog from "posthog-js";
import { POSTHOG_BLOCKED_USER_AGENTS } from "./blocked-user-agents";
import { getPersonProperties, type GlobyUser } from "./person-properties";

let initialized = false;
let identified = false;

export function initPosthog(locale?: string): void {
  if (initialized || typeof window === "undefined") {
    return;
  }

  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const apiHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  if (!key || !apiHost) {
    return;
  }

  initialized = true;

  posthog.init(key, {
    api_host: apiHost,
    custom_blocked_useragents: POSTHOG_BLOCKED_USER_AGENTS,
    defaults: "2026-01-30",
    persistence: "localStorage+cookie",
    cross_subdomain_cookie: true,
    advanced_disable_feature_flags: true,
    autocapture: false,
    capture_pageview: "history_change",
    capture_pageleave: false,
    rageclick: false,
    capture_heatmaps: true,
    capture_dead_clicks: false,
    disable_session_recording: true,
  });

  if (locale) {
    posthog.register({ locale });
  }
}

export function identifyUser(user: GlobyUser): void {
  if (!initialized || !user._id) {
    return;
  }

  const properties = getPersonProperties(user);

  if (posthog.get_distinct_id() !== user._id) {
    posthog.identify(user._id, properties);
  } else if (Object.keys(properties).length) {
    posthog.capture("$set", { $set: properties });
  }

  identified = true;
}

export function resetPosthog(): void {
  if (!initialized || !identified) {
    return;
  }
  posthog.reset(true);
  identified = false;
}
