/** Where a feature's requirements are fetched from. The API applies the same rules. */

import { z } from "zod";
import type { RequirementSource, RequirementSourceKind } from "@/types";
import { keysOf } from "./tracking";

interface FieldText {
  label: string;
  hint?: string;
}

interface KindText {
  label: string;
  /** Says which one is meant. Other tools have a link that does. */
  subject?: FieldText;
  /** Says where it is. */
  reference: FieldText;
}

/** In the order they are offered. Email is the usual one. */
export const REQUIREMENT_SOURCES: Record<RequirementSourceKind, KindText> = {
  EMAIL: {
    label: "Email",
    subject: {
      label: "Subject of the email",
      hint: "Copy it from the email, so everyone knows which one it is.",
    },
    reference: {
      label: "Mailbox",
      hint: "The address that received the email. Yours by default.",
    },
  },
  RECORDING: {
    label: "Meeting recording",
    subject: { label: "Name of the meeting", hint: "As it is in the calendar." },
    reference: {
      label: "Link to the recording or transcript (optional)",
      hint: "From Google Meet, Google Drive or Fathom.",
    },
  },
  ASANA: { label: "Asana", reference: { label: "Link to the Asana project or task" } },
  OTHER: {
    label: "Another tool",
    reference: { label: "Link", hint: "For example ClickUp, Jira or Notion." },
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

const requirementSourceSchema = z
  .object({
    kind: z.enum(keysOf(REQUIREMENT_SOURCES)),
    subject: z.string().trim().max(500, "Use 500 characters or fewer."),
    reference: z.string().trim().max(2000, "Use 2,000 characters or fewer."),
  })
  .superRefine(({ kind, subject, reference }, context) => {
    const refuse = (field: "subject" | "reference", message: string) =>
      context.addIssue({ code: "custom", path: [field], message });
    switch (kind) {
      case "EMAIL":
        if (!subject) refuse("subject", "Enter the subject of the email, or remove this place.");
        // Left empty, the API fills in the person's own address.
        if (reference && !z.email().safeParse(reference).success) {
          refuse("reference", "Enter the full email address of the mailbox.");
        }
        break;
      case "RECORDING":
        if (!subject) refuse("subject", "Enter the name of the meeting, or remove this place.");
        if (reference && !isWebLink(reference)) {
          refuse("reference", "Paste the link to the recording or its transcript.");
        }
        break;
      case "ASANA":
        if (!isWebLink(reference, "asana.com")) {
          refuse("reference", "Paste a link from Asana, starting with https://app.asana.com.");
        }
        break;
      case "OTHER":
        if (!isWebLink(reference)) refuse("reference", "Paste a link that starts with https://.");
    }
  });
export type RequirementSourceForm = z.infer<typeof requirementSourceSchema>;

export const requirementSourcesSchema = z
  .array(requirementSourceSchema)
  .max(10, "Add up to 10 places.");

/** A place to fill in. An email is looked for in the person's own mailbox unless they change it. */
export const newRequirementSource = (
  kind: RequirementSourceKind,
  myEmail: string,
): RequirementSourceForm => ({ kind, subject: "", reference: kind === "EMAIL" ? myEmail : "" });

export const toRequirementSourceForms = (sources: RequirementSource[]): RequirementSourceForm[] =>
  sources.map(({ kind, subject, reference }) => ({
    kind,
    subject: subject ?? "",
    reference: reference ?? "",
  }));
