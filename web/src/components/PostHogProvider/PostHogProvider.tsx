"use client";

import { useEffect } from "react";
import { initPosthog } from "@/lib/posthog/client";

type Props = {
  locale: string;
  children: React.ReactNode;
};

export function PostHogProvider({ locale, children }: Props) {
  useEffect(() => {
    initPosthog(locale);
  }, [locale]);

  return <>{children}</>;
}
