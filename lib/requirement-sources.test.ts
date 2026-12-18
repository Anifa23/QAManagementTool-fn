import { describe, expect, it } from "vitest";
import {
  newRequirementSource,
  requirementSourcesSchema,
  toRequirementSourceForms,
  type RequirementSourceForm,
} from "./requirement-sources";

const ME = "habib@growrwanda.com";
/** The fields that are wrong in a place that has just been added, and then changed. */
const problems = (kind: RequirementSourceForm["kind"], change: Partial<RequirementSourceForm>) =>
  requirementSourcesSchema
    .safeParse([{ ...newRequirementSource(kind, ME), ...change }])
    .error?.issues.map(({ path }) => path[1]) ?? [];

describe("where requirements are fetched from", () => {
  it("an email is looked for in the person's own mailbox, so only its subject is asked for", () => {
    expect(newRequirementSource("EMAIL", ME)).toEqual({
      kind: "EMAIL",
      subject: "",
      reference: ME,
    });
    expect(problems("EMAIL", {})).toEqual(["subject"]);
    expect(problems("EMAIL", { subject: "  " })).toEqual(["subject"]);
    expect(problems("EMAIL", { subject: "Opening hours" })).toEqual([]);
  });

  it("another mailbox must be a full address; left empty, it is the person's own", () => {
    const subject = "Opening hours";
    expect(problems("EMAIL", { subject, reference: "info@growrwanda.com" })).toEqual([]);
    expect(problems("EMAIL", { subject, reference: "" })).toEqual([]);
    expect(problems("EMAIL", { subject, reference: "info.growrwanda.com" })).toEqual(["reference"]);
  });

  it("a recording needs the name of the meeting, and a link only if there is one", () => {
    expect(problems("RECORDING", {})).toEqual(["subject"]);
    const subject = "Kick-off with Client A";
    expect(problems("RECORDING", { subject })).toEqual([]);
    expect(problems("RECORDING", { subject, reference: "https://meet.google.com/1" })).toEqual([]);
    expect(problems("RECORDING", { subject, reference: "in my drive" })).toEqual(["reference"]);
    expect(problems("RECORDING", { subject, reference: "javascript:alert(1)" })).toEqual([
      "reference",
    ]);
  });

  it("Asana and other tools need a link", () => {
    expect(problems("ASANA", {})).toEqual(["reference"]);
    expect(problems("ASANA", { reference: "https://example.com" })).toEqual(["reference"]);
    expect(problems("ASANA", { reference: "https://app.asana.com/0/1/2" })).toEqual([]);
    expect(problems("OTHER", {})).toEqual(["reference"]);
    expect(problems("OTHER", { reference: "https://app.clickup.com/t/1" })).toEqual([]);
  });

  it("an email saved before subjects were asked for opens in the form, and asks for one", () => {
    const [old] = toRequirementSourceForms([{ kind: "EMAIL", subject: null, reference: null }]);
    expect(old).toEqual({ kind: "EMAIL", subject: "", reference: "" });
    expect(problems("EMAIL", old)).toEqual(["subject"]);
  });
});
