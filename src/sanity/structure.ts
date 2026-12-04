import type { StructureResolver } from "sanity/structure";
import { UserIcon } from "@sanity/icons";
import { APPLICATION_STATUS_OPTIONS } from "./schemaTypes/constants";

// Puts applicants first, with one list per status, so the team can work the
// pipeline from Studio. Every other document type keeps the default list.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Applicants")
        .icon(UserIcon)
        .child(
          S.list()
            .title("Applicants")
            .items([
              S.listItem()
                .title("All applicants")
                .child(
                  S.documentTypeList("jobApplication")
                    .title("All applicants")
                    .defaultOrdering([{ field: "submittedAt", direction: "desc" }])
                ),
              S.divider(),
              ...APPLICATION_STATUS_OPTIONS.map(({ title, value }) =>
                S.listItem()
                  .id(`applicants-${value}`)
                  .title(title)
                  .child(
                    S.documentTypeList("jobApplication")
                      .title(title)
                      .filter('_type == "jobApplication" && status == $status')
                      .params({ status: value })
                      .defaultOrdering([
                        { field: "submittedAt", direction: "desc" },
                      ])
                  )
              ),
            ])
        ),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) => listItem.getId() !== "jobApplication"
      ),
    ]);
