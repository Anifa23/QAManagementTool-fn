"use client";

import { useRef } from "react";
import { Field } from "@/components/ui/field";
import { SelectField } from "@/components/ui/select-field";
import { labelOptions } from "@/lib/options";
import { REQUIREMENT_SOURCES, type RequirementSourceForm } from "@/lib/requirement-sources";
import type { RequirementSourceKind } from "@/types";

interface RequirementSourcesFieldProps {
  value: RequirementSourceForm[];
  onChange: (value: RequirementSourceForm[]) => void;
  /** The message for each place, in the same order. */
  errors?: (string | undefined)[];
}

/** Choose where a feature's requirements are fetched from: one place or several. */
export function RequirementSourcesField({
  value,
  onChange,
  errors = [],
}: RequirementSourcesFieldProps) {
  const addButton = useRef<HTMLButtonElement>(null);
  const change = (index: number, part: Partial<RequirementSourceForm>) =>
    onChange(value.map((source, i) => (i === index ? { ...source, ...part } : source)));

  return (
    <fieldset className="space-y-3">
      <legend className="label">Where to fetch the requirements</legend>
      {value.map(({ kind, reference }, index) => {
        const text = REQUIREMENT_SOURCES[kind];
        return (
          <div
            key={index}
            role="group"
            aria-label={`Place ${index + 1}`}
            className="space-y-3 rounded-xl border border-gra-hair p-3"
          >
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <SelectField
                  label="Fetch from"
                  options={labelOptions(REQUIREMENT_SOURCES)}
                  value={kind}
                  onChange={(event) =>
                    // An address makes no sense as a link, nor the other way round.
                    change(index, {
                      kind: event.target.value as RequirementSourceKind,
                      reference: "",
                    })
                  }
                />
              </div>
              <button
                type="button"
                className="btn-secondary"
                aria-label={`Remove place ${index + 1}`}
                onClick={() => {
                  onChange(value.filter((_, i) => i !== index));
                  // This button goes away, so move the keyboard focus along.
                  addButton.current?.focus();
                }}
              >
                Remove
              </button>
            </div>
            <Field label={text.field} hint={text.hint} error={errors[index]}>
              {(field) => (
                <input
                  {...field}
                  className="input"
                  autoComplete="off"
                  inputMode={kind === "EMAIL" ? "email" : "url"}
                  value={reference}
                  onChange={(event) => change(index, { reference: event.target.value })}
                />
              )}
            </Field>
          </div>
        );
      })}
      <button
        ref={addButton}
        type="button"
        className="btn-secondary"
        onClick={() => onChange([...value, { kind: "EMAIL", reference: "" }])}
      >
        {value.length ? "Add another place" : "Add a place"}
      </button>
      <p className="text-xs text-gra-ink-2">
        Nothing is fetched automatically yet. For now the team sees these places on the feature.
      </p>
    </fieldset>
  );
}
