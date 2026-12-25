"use client";

import { defineConfig } from "sanity";
import { structureTool, type StructureResolver } from "sanity/structure";
import { apiVersion, dataset, studioProjectId } from "./src/sanity/env";
import { SINGLETON_TYPES, schemaTypes } from "./src/sanity/schemas";

const singletons = new Set<string>(SINGLETON_TYPES);

const structure: StructureResolver = (S) =>
  S.list()
    .title("Conținut")
    .items([
      S.listItem()
        .title("Date firmă")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
      S.listItem()
        .title("Pagina principală")
        .id("homePage")
        .child(S.document().schemaType("homePage").documentId("homePage")),
      S.divider(),
      S.documentTypeListItem("service").title("Servicii"),
      S.documentTypeListItem("booking").title("Programări"),
    ]);

export default defineConfig({
  name: "default",
  title: "Administrare site",
  basePath: "/studio",
  projectId: studioProjectId,
  dataset,
  apiVersion,
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => !singletons.has(schemaType)),
  },
  document: {
    actions: (actions, context) =>
      singletons.has(context.schemaType)
        ? actions.filter(({ action }) => action !== "duplicate" && action !== "delete" && action !== "unpublish")
        : actions,
  },
  plugins: [structureTool({ structure })],
});
