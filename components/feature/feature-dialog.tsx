"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { FormFooter } from "@/components/ui/form-footer";
import { Loaded } from "@/components/ui/loaded";
import { Notice } from "@/components/ui/notice";
import { SelectField } from "@/components/ui/select-field";
import { useTeam } from "@/hooks/use-team";
import { useSaveFeature } from "@/hooks/use-tracking";
import { errorMessage } from "@/lib/api";
import { labelOptions, personOptions } from "@/lib/options";
import { defaultRequirementSources, toRequirementSourceForms } from "@/lib/requirement-sources";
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
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={feature ? `Edit ${featureCode(feature)}` : "New feature"}
    >
      <Loaded queries={[team]} loading="Loading the form…">
        {(people) => (
          <FeatureFields projectId={projectId} feature={feature} team={people} onClose={onClose} />
        )}
      </Loaded>
    </Dialog>
  );
}

interface FeatureFieldsProps extends Omit<FeatureDialogProps, "open"> {
  team: User[];
}

function FeatureFields({ projectId, feature, team, onClose }: FeatureFieldsProps) {
  const save = useSaveFeature(projectId, feature?.id, onClose);
  const { register, handleSubmit, control, formState } = useForm<FeatureForm>({
    resolver: zodResolver(featureSchema),
    defaultValues: {
      title: feature?.title ?? "",
      description: feature?.description ?? "",
      acceptance: feature?.acceptance.join("\n") ?? "",
      status: feature?.status ?? "REQUESTED",
      priority: feature?.priority ?? "MEDIUM",
      requirementSources: feature
        ? toRequirementSourceForms(feature.requirementSources)
        : defaultRequirementSources(),
      ownerId: feature?.owner?.id ?? "",
      openQuestion: feature?.openQuestion ?? "",
    },
  });
  const { errors } = formState;

  return (
    <form
      onSubmit={handleSubmit((form) => save.mutate(toFeatureBody(form)))}
      noValidate
      className="space-y-4"
    >
      {save.isError && <Notice tone="error">{errorMessage(save.error)}</Notice>}
      <Field label="Title" error={errors.title?.message}>
        {(field) => (
          <input {...field} {...register("title")} className="input" autoComplete="off" />
        )}
      </Field>
      <Field label="Description (optional)" error={errors.description?.message}>
        {(field) => <textarea {...field} {...register("description")} className="input" rows={3} />}
      </Field>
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
      <Controller
        control={control}
        name="requirementSources"
        render={({ field }) => (
          <RequirementSourcesField
            value={field.value}
            onChange={field.onChange}
            errors={field.value.map(
              (_, index) => errors.requirementSources?.[index]?.reference?.message,
            )}
          />
        )}
      />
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
