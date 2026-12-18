import { z } from "zod";
import { PROJECT_DEPARTMENTS, WORK_TYPES } from "./constants";
import { requirementSourcesSchema } from "./requirement-sources";
import type { Department, WorkType } from "@/types";

/** The project form (FR-PRJ-1). The API applies the same limits. */
export const projectSchema = z.object({
  name: z.string().trim().min(1, "Enter a project name.").max(120, "Use 120 characters or fewer."),
  client: z.string().trim().min(1, "Enter a client.").max(120, "Use 120 characters or fewer."),
  department: z.enum(PROJECT_DEPARTMENTS as [Department, ...Department[]]),
  workType: z.enum(Object.keys(WORK_TYPES) as [WorkType, ...WorkType[]]),
  inbox: z.string().trim().max(254, "Use 254 characters or fewer."),
  /** The first features. Only asked for when creating a project. */
  features: z
    .array(
      z.object({
        title: z
          .string()
          .trim()
          .min(1, "Enter a title for the feature, or remove it.")
          .max(200, "Use 200 characters or fewer."),
        requirementSources: requirementSourcesSchema,
      }),
    )
    .max(20, "Add up to 20 features here. You can add more afterwards."),
});

export type ProjectInput = z.infer<typeof projectSchema>;
