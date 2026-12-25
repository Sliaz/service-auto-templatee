/**
 * Public Sanity configuration. Safe for client bundles (no secrets here).
 * When `NEXT_PUBLIC_SANITY_PROJECT_ID` is missing, the site renders the bundled
 * demo content and the booking flow uses the in-memory adapter.
 */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-01-01";

export const isSanityConfigured = /^[a-z0-9-]+$/.test(projectId);

/** Placeholder keeps the Studio config valid before a real project is connected. */
export const studioProjectId = isSanityConfigured ? projectId : "not-configured";
