import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";

import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schema } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";

export default defineConfig({
  basePath: "/studio",
  projectId,
  dataset,
  schema,
  plugins: [
    structureTool({ structure }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
  document: {
    // Applications must only come from the website form: a Studio-created or
    // duplicated copy would get a public document ID (see jobApplication.ts).
    newDocumentOptions: (templates) =>
      templates.filter((template) => template.templateId !== "jobApplication"),
    actions: (actions, { schemaType }) =>
      schemaType === "jobApplication"
        ? actions.filter((action) => action.action !== "duplicate")
        : actions,
  },
});
