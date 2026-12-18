"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { FormFooter } from "@/components/ui/form-footer";
import { Loaded } from "@/components/ui/loaded";
import { Notice } from "@/components/ui/notice";
import { SelectField } from "@/components/ui/select-field";
import { useFocusFirstError } from "@/hooks/use-focus-first-error";
import { useMe } from "@/hooks/use-me";
import { useTeam } from "@/hooks/use-team";
import { useSaveFeature } from "@/hooks/use-tracking";
import { errorMessage } from "@/lib/api";
import { labelOptions, personOptions } from "@/lib/options";
import { newRequirementSource, toRequirementSourceForms } from "@/lib/requirement-sources";
import { FEATURE_STATUSES, PRIORITIES, featureCode } from "@/lib/tracking";
import { featureSchema, toFeatureBody, type FeatureForm } from "@/lib/tracking-schemas";
import type { Feature, User } from "@/types";
import { RequirementSourcesField } from "./requirement-sources-field";

interface FeatureDialogProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  /** Edit this feature. Left out, the dialog adds one. */
  feature?: Feature;
}

/** Add or edit a feature (FR-FEA-3). */
export function FeatureDialog({ open, onClose, projectId, feature }: FeatureDialogProps) {
  const team = useTeam();
  const me = useMe();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={feature ? `Edit ${featureCode(feature)}` : "New feature"}
    >
      <Loaded queries={[team, me]} loading="Loading the form…">
        {(people, { email }) => (
          <FeatureFields
            projectId={projectId}
            feature={feature}
            team={people}
            myEmail={email}
            onClose={onClose}
          />
        )}
      </Loaded>
    </Dialog>
  );
}

interface FeatureFieldsProps extends Omit<FeatureDialogProps, "open"> {
  team: User[];
  myEmail: string;
}

function FeatureFields({ projectId, feature, team, myEmail, onClose }: FeatureFieldsProps) {
  const form = useRef<HTMLFormElement>(null);
  const save = useSaveFeature(projectId, feature?.id, onClose);
  const { register, handleSubmit, control, formState } = useForm<FeatureForm>({
    resolver: zodResolver(featureSchema),
    shouldFocusError: false,
    defaultValues: {
      title: feature?.title ?? "",
      description: feature?.description ?? "",
      acceptance: feature?.acceptance.join("\n") ?? "",
      status: feature?.status ?? "REQUESTED",
      priority: feature?.priority ?? "MEDIUM",
      requirementSources: feature
        ? toRequirementSourceForms(feature.requirementSources)
        : [newRequirementSource("EMAIL", myEmail)],
      ownerId: feature?.owner?.id ?? "",
      openQuestion: feature?.openQuestion ?? "",
    },
  });
  const { errors, submitCount } = formState;
  useFocusFirstError(form, submitCount);

  return (
    <form
      ref={form}
      onSubmit={handleSubmit((input) => save.mutate(toFeatureBody(input)))}
      noValidate
      className="space-y-4"
    >
      {save.isError && <Notice tone="error">{errorMessage(save.error)}</Notice>}
      <Field label="Feature name" error={errors.title?.message}>
        {(field) => (
          <input {...field} {...register("title")} className="input" autoComplete="off" />
        )}
      </Field>
      <Field label="Description (optional)" error={errors.description?.message}>
        {(field) => <textarea {...field} {...register("description")} className="input" rows={3} />}
      </Field>
      <Controller
        control={control}
        name="requirementSources"
        render={({ field }) => (
          <RequirementSourcesField
            value={field.value}
            onChange={field.onChange}
            myEmail={myEmail}
            errors={errors.requirementSources}
          />
        )}
      />
      <Field
        label="Acceptance criteria (optional)"
        error={errors.acceptance?.message}
        hint="One per line. Write each one so that someone can test it."
      >
        {(field) => <textarea {...field} {...register("acceptance")} className="input" rows={4} />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Status"
          options={labelOptions(FEATURE_STATUSES)}
          {...register("status")}
        />
        <SelectField
          label="Priority"
          options={labelOptions(PRIORITIES)}
          {...register("priority")}
        />
        <SelectField
          label="Owner"
          options={personOptions(team, "Nobody yet", feature?.owner)}
          {...register("ownerId")}
        />
      </div>
      <Field label="Open question for the client (optional)" error={errors.openQuestion?.message}>
        {(field) => (
          <textarea {...field} {...register("openQuestion")} className="input" rows={2} />
        )}
      </Field>
      <FormFooter
        saving={save.isPending}
        submitLabel={feature ? "Save changes" : "Add feature"}
        onCancel={onClose}
      />
    </form>
  );
}
