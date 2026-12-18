import type { UseFormRegisterReturn } from "react-hook-form";
import { Field } from "@/components/ui/field";
import { SelectField } from "@/components/ui/select-field";
import { labelOptions } from "@/lib/options";
import { TEST_KINDS } from "@/lib/tracking";
import type { TestKind } from "@/types";

type FieldName = "title" | "kind" | "steps" | "expected" | "code";

interface CheckFieldsProps {
  titleLabel: string;
  kind: TestKind;
  register: (name: FieldName) => UseFormRegisterReturn;
  errors: Partial<Record<FieldName, { message?: string }>>;
}

/** What a test case is: shared by its own form and the client-bug form (FR-TST-7, FR-BUG-5). */
export function CheckFields({ titleLabel, kind, register, errors }: CheckFieldsProps) {
  return (
    <>
      <Field label={titleLabel} error={errors.title?.message}>
        {(field) => (
          <input {...field} {...register("title")} className="input" autoComplete="off" />
        )}
      </Field>
      <SelectField label="Kind" options={labelOptions(TEST_KINDS)} {...register("kind")} />
      {kind === "AUTOMATED" ? (
        <Field
          label="Test script (optional)"
          error={errors.code?.message}
          hint="Scripts can't run here yet. Leave this empty if the test runs in CI, and record its result by hand."
        >
          {(field) => (
            <textarea
              {...field}
              {...register("code")}
              className="input font-mono"
              rows={8}
              spellCheck={false}
            />
          )}
        </Field>
      ) : (
        <>
          <Field label="Steps (optional)" error={errors.steps?.message}>
            {(field) => <textarea {...field} {...register("steps")} className="input" rows={4} />}
          </Field>
          <Field label="Expected result (optional)" error={errors.expected?.message}>
            {(field) => (
              <textarea {...field} {...register("expected")} className="input" rows={2} />
            )}
          </Field>
        </>
      )}
    </>
  );
}
