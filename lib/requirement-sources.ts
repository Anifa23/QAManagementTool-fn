/** Where a feature's requirements are fetched from. The API applies the same rules. */

import { z } from "zod";
import type { RequirementSource, RequirementSourceKind } from "@/types";
import { keysOf } from "./tracking";

interface KindText {
  label: string;
  /** The label and hint of the field beside it. */
  field: string;
  hint?: string;
  /** What to say when the link is missing or wrong. */
  problem?: string;
}

/** In the order they are offered. Email is the usual one. */
export const REQUIREMENT_SOURCES: Record<RequirementSourceKind, KindText> = {
  EMAIL: {
    label: "Email",
    field: "Email address or Gmail label",
    hint: "Leave it empty to use the project inbox.",
  },
  RECORDING: {
    label: "Meeting recording",
    field: "Link to the recording or transcript",
    hint: "From Google Meet, Google Drive or Fathom.",
    problem: "Paste the link to the recording or its transcript.",
  },
  ASANA: {
    label: "Asana",
    field: "Link to the Asana project or task",
    problem: "Paste a link from Asana, starting with https://app.asana.com.",
  },
  OTHER: {
    label: "Another tool",
    field: "Link",
    hint: "For example ClickUp, Jira or Notion.",
    problem: "Paste a link that starts with https://.",
  },
};

function isWebLink(value: string, host?: string): boolean {
  if (!URL.canParse(value)) return false;
  const { protocol, hostname } = new URL(value);
  return (
    (protocol === "https:" || protocol === "http:") &&
    (!host || hostname === host || hostname.endsWith(`.${host}`))
  );
}

export const requirementSourcesSchema = z
  .array(
    z
      .object({
        kind: z.enum(keysOf(REQUIREMENT_SOURCES)),
        reference: z.string().trim().max(2000, "Use 2,000 characters or fewer."),
      })
      .superRefine(({ kind, reference }, context) => {
        const { problem } = REQUIREMENT_SOURCES[kind];
        if (problem && !isWebLink(reference, kind === "ASANA" ? "asana.com" : undefined)) {
          context.addIssue({ code: "custom", path: ["reference"], message: problem });
        }
      }),
  )
  .max(10, "Add up to 10 places.");

export type RequirementSourceForm = z.infer<typeof requirementSourcesSchema>[number];

/** What a new feature starts with: email, from the project inbox. */
export const defaultRequirementSources = (): RequirementSourceForm[] => [
  { kind: "EMAIL", reference: "" },
];

export const toRequirementSourceForms = (sources: RequirementSource[]): RequirementSourceForm[] =>
  sources.map(({ kind, reference }) => ({ kind, reference: reference ?? "" }));
