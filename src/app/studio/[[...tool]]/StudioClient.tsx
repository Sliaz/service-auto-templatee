"use client";

import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";
import { isSanityConfigured } from "@/sanity/env";

export function StudioClient() {
  if (!isSanityConfigured) {
    return (
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-6 py-12 font-sans text-neutral-900">
        <h1 className="text-2xl font-bold">Sanity Studio nu este conectat încă</h1>
        <p className="text-sm leading-relaxed text-neutral-600">
          Setează variabilele{" "}
          <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs">
            NEXT_PUBLIC_SANITY_PROJECT_ID
          </code>{" "}
          și{" "}
          <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs">
            NEXT_PUBLIC_SANITY_DATASET
          </code>{" "}
          în <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs">.env.local</code>,
          apoi repornește serverul.
        </p>
      </main>
    );
  }

  return <NextStudio config={config} />;
}
