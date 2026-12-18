"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { CheckFields } from "@/components/test-case/check-fields";
import { DeleteButton } from "@/components/ui/delete-button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { FormFooter } from "@/components/ui/form-footer";
import { Loaded } from "@/components/ui/loaded";
import { Notice } from "@/components/ui/notice";
import { SelectField } from "@/components/ui/select-field";
import { useProject } from "@/hooks/use-projects";
import { useTeam } from "@/hooks/use-team";
import { useDeleteBug, useFeatures, useSaveBug, useTestCases } from "@/hooks/use-tracking";
import { errorMessage } from "@/lib/api";
import { WORK_TYPES } from "@/lib/constants";
import { itemOptions, labelOptions, personOptions } from "@/lib/options";
import { FOUND_BY, SEVERITIES, bugCode, featureCode, testCode } from "@/lib/tracking";
import { bugSchema, toBugBody, type BugForm } from "@/lib/tracking-schemas";
import type { Bug, BugDraft, Feature, TestCase, User } from "@/types";

interface BugDialogProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  /** Edit this bug. Left out, the dialog logs one. */
  bug?: Bug;
  /** What to fill in when logging one, for example from a failed test (BR-TST-2). */
  draft?: Partial<BugDraft>;
}

/** Log or edit a bug (FR-BUG-3, FR-BUG-5). */
export function BugDialog({ open, onClose, bug, ...rest }: BugDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={bug ? `Edit ${bugCode(bug)}` : "Log a bug"}>
      <BugContent onClose={onClose} bug={bug} {...rest} />
    </Dialog>
  );
}

/** Only on screen while the dialog is open, so the lists load when they're needed. */
function BugContent(props: Omit<BugDialogProps, "open">) {
  const { projectId, bug, onClose } = props;
  const lists = [useTeam(), useFeatures(projectId), useTestCases(projectId)] as const;
  const [team, features, tests] = lists;
  return (
    <Loaded queries={[team, features, tests]} loading="Loading the form…">
      {(people, featureList, testList) => (
        <div className="space-y-5">
          <BugFields {...props} team={people} features={featureList} testCases={testList} />
          {bug && <DeleteBug bug={bug} onDeleted={onClose} />}
        </div>
      )}
    </Loaded>
  );
}

function DeleteBug({ bug, onDeleted }: { bug: Bug; onDeleted: () => void }) {
  const remove = useDeleteBug(bug.projectId, bug.id, onDeleted);
  return (
    <div className="border-t border-gra-hair pt-4">
      <DeleteButton
        label="Delete bug"
        question={`Delete ${bugCode(bug)}? This can't be undone.`}
        onConfirm={() => remove.mutate(undefined)}
        pending={remove.isPending}
        error={remove.error}
      />
    </div>
  );
}

function defaults(bug?: Bug, draft?: Partial<BugDraft>): BugForm {
  return {
    title: bug?.title ?? draft?.title ?? "",
    details: bug?.details ?? draft?.details ?? "",
    featureId: bug?.feature?.id ?? draft?.featureId ?? "",
    severity: bug?.severity ?? draft?.severity ?? "MEDIUM",
    foundBy: bug?.foundBy ?? draft?.foundBy ?? "INTERNAL_REVIEW",
    assigneeId: bug?.assignee?.id ?? "",
    testId: bug?.test?.id ?? draft?.testId ?? "",
    checkFrom: bug?.regressionTest ? "existing" : "new",
    regressionTestId: bug?.regressionTest?.id ?? "",
    newCheck: { title: "", kind: "MANUAL", steps: "", expected: "", code: "" },
    standardLine: "",
  };
}

interface BugFieldsProps extends Omit<BugDialogProps, "open"> {
  team: User[];
  features: Feature[];
  testCases: TestCase[];
}

function BugFields({ projectId, bug, draft, team, features, testCases, onClose }: BugFieldsProps) {
  const { data: project } = useProject(projectId);
  const save = useSaveBug(projectId, bug?.id, onClose);
  const { register, handleSubmit, control, formState } = useForm<BugForm>({
    resolver: zodResolver(bugSchema),
    defaultValues: defaults(bug, draft),
  });
  const { errors } = formState;
  const [foundBy, checkFrom, checkKind] = useWatch({
    control,
    name: ["foundBy", "checkFrom", "newCheck.kind"],
  });

  return (
    <form
      onSubmit={handleSubmit((form) => save.mutate(toBugBody(form)))}
      noValidate
      className="space-y-4"
    >
      {save.isError && <Notice tone="error">{errorMessage(save.error)}</Notice>}
      <Field label="What went wrong" error={errors.title?.message}>
        {(field) => (
          <input {...field} {...register("title")} className="input" autoComplete="off" />
        )}
      </Field>
      <Field label="Details and steps to reproduce (optional)" error={errors.details?.message}>
        {(field) => <textarea {...field} {...register("details")} className="input" rows={5} />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Severity"
          options={labelOptions(SEVERITIES)}
          {...register("severity")}
        />
        <SelectField label="Found by" options={labelOptions(FOUND_BY)} {...register("foundBy")} />
        <SelectField
          label="Feature"
          options={itemOptions(features, featureCode, "No feature")}
          {...register("featureId")}
        />
        <SelectField
          label="Assignee"
          options={personOptions(team, "Nobody yet", bug?.assignee)}
          {...register("assigneeId")}
        />
      </div>
      <SelectField
        label="Linked test case"
        options={itemOptions(testCases, testCode, "No test case")}
        {...register("testId")}
      />

      {foundBy === "CLIENT" && (
        <fieldset className="space-y-4 rounded-xl bg-gra-wash p-3.5">
          <legend className="float-left mb-1 w-full text-sm font-semibold text-gra-deep">
            Every client correction becomes a check
          </legend>
          <p className="clear-left text-sm text-gra-ink-2">
            A client found this, so it needs a test case that catches it next time.
          </p>
          <SelectField
            label="The check"
            options={[
              { value: "new", label: "Add a new test case" },
              { value: "existing", label: "Link a test case we have" },
            ]}
            {...register("checkFrom")}
          />
          {checkFrom === "existing" ? (
            <SelectField
              label="Test case that catches it"
              error={errors.regressionTestId?.message}
              options={itemOptions(testCases, testCode, "Choose a test case")}
              {...register("regressionTestId")}
            />
          ) : (
            <CheckFields
              titleLabel="What to check"
              kind={checkKind}
              register={(name) => register(`newCheck.${name}`)}
              errors={errors.newCheck ?? {}}
            />
          )}
          <Field
            label="Add a line to the standard (optional)"
            error={errors.standardLine?.message}
            hint={`Reviewers will check it on every ${
              project ? WORK_TYPES[project.workType].label.toLowerCase() : "similar"
            } item from now on.`}
          >
            {(field) => (
              <input
                {...field}
                {...register("standardLine")}
                className="input"
                autoComplete="off"
              />
            )}
          </Field>
        </fieldset>
      )}

      <FormFooter
        saving={save.isPending}
        submitLabel={bug ? "Save changes" : "Log bug"}
        onCancel={onClose}
      />
    </form>
  );
}
