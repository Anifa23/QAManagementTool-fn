"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRef } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { RequirementSourcesField } from "@/components/feature/requirement-sources-field";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { FormFooter } from "@/components/ui/form-footer";
import { Notice } from "@/components/ui/notice";
import { useFocusFirstError } from "@/hooks/use-focus-first-error";
import { useMe } from "@/hooks/use-me";
import { useSaveProject } from "@/hooks/use-projects";
import { errorMessage } from "@/lib/api";
import { DEPARTMENTS, PROJECT_DEPARTMENTS, WORK_TYPES } from "@/lib/constants";
import { newRequirementSource } from "@/lib/requirement-sources";
import { projectSchema, type ProjectInput } from "@/lib/project-schema";
import type { Department, Project } from "@/types";

interface ProjectDialogProps {
  open: boolean;
  onClose: () => void;
  onSaved?: (project: Project) => void;
  /** Edit this project. Left out, the dialog creates one. */
  project?: Project;
  /** The department to start on when creating. */
  department?: Department | null;
}

/** Create or edit a project (FR-PRJ-1). */
export function ProjectDialog({ project, ...props }: ProjectDialogProps) {
  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      title={project ? "Edit project" : "New project"}
    >
      <ProjectForm project={project} {...props} />
    </Dialog>
  );
}

function defaults(project: Project | undefined, department: Department): ProjectInput {
  if (project) {
    const { name, client, workType, inbox } = project;
    return {
      name,
      client,
      department: project.department,
      workType,
      inbox: inbox ?? "",
      features: [],
    };
  }
  const workType = DEPARTMENTS[department].defaultWorkType ?? "CODE";
  return { name: "", client: "", department, workType, inbox: "", features: [] };
}

function ProjectForm({ project, department, onClose, onSaved }: ProjectDialogProps) {
  const form = useRef<HTMLFormElement>(null);
  const save = useSaveProject(project?.id);
  // The API fills in the person's own address if it isn't known here yet.
  const myEmail = useMe().data?.email ?? "";
  const { register, handleSubmit, setValue, control, formState } = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema),
    shouldFocusError: false,
    defaultValues: defaults(project, department ?? PROJECT_DEPARTMENTS[0]),
  });
  const { errors, submitCount } = formState;
  useFocusFirstError(form, submitCount);
  const features = useFieldArray({ control, name: "features" });

  const onSubmit = handleSubmit((input) =>
    save.mutate(input, {
      onSuccess: (saved) => {
        onClose();
        onSaved?.(saved);
      },
    }),
  );

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="space-y-4">
      {save.isError && <Notice tone="error">{errorMessage(save.error)}</Notice>}

      <Field label="Project name" error={errors.name?.message}>
        {(field) => <input {...field} {...register("name")} className="input" autoComplete="off" />}
      </Field>

      <Field
        label="Client"
        error={errors.client?.message}
        hint="Use an anonymized name, such as Client A, unless you're in an approved company account."
      >
        {(field) => (
          <input {...field} {...register("client")} className="input" autoComplete="off" />
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Department" error={errors.department?.message}>
          {(field) => (
            <select
              {...field}
              {...register("department", {
                // FR-PRJ-2: the department suggests the work type.
                onChange: (event) => {
                  const next = DEPARTMENTS[event.target.value as Department].defaultWorkType;
                  if (next) setValue("workType", next);
                },
              })}
              className="input"
            >
              {PROJECT_DEPARTMENTS.map((key) => (
                <option key={key} value={key}>
                  {DEPARTMENTS[key].label}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field label="Main work type" error={errors.workType?.message}>
          {(field) => (
            <select {...field} {...register("workType")} className="input">
              {Object.entries(WORK_TYPES).map(([key, { label }]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <Field
        label="Project inbox (optional)"
        error={errors.inbox?.message}
        hint="The client's email address or a Gmail label. Your own address isn't needed here."
      >
        {(field) => (
          <input {...field} {...register("inbox")} className="input" autoComplete="off" />
        )}
      </Field>

      {!project && (
        <section
          aria-labelledby="first-features"
          className="space-y-3 border-t border-gra-hair pt-4"
        >
          <h3 id="first-features" className="text-sm text-gra-deep">
            Features (optional)
          </h3>
          {features.fields.length === 0 && (
            <p className="text-sm text-gra-ink-2">
              Add what the client asked for now, or later inside the project.
            </p>
          )}
          {features.fields.map(({ id }, index) => (
            <fieldset key={id} className="space-y-3 rounded-xl bg-gra-wash p-3.5">
              <legend className="sr-only">Feature {index + 1}</legend>
              <Field
                label={`Feature ${index + 1}`}
                error={errors.features?.[index]?.title?.message}
              >
                {(field) => (
                  <input
                    {...field}
                    {...register(`features.${index}.title`)}
                    className="input"
                    autoComplete="off"
                  />
                )}
              </Field>
              <Controller
                control={control}
                name={`features.${index}.requirementSources`}
                render={({ field }) => (
                  <RequirementSourcesField
                    value={field.value}
                    onChange={field.onChange}
                    myEmail={myEmail}
                    errors={errors.features?.[index]?.requirementSources}
                  />
                )}
              />
              <button
                type="button"
                className="btn-secondary"
                onClick={() => features.remove(index)}
              >
                Remove feature {index + 1}
              </button>
            </fieldset>
          ))}
          <button
            type="button"
            className="btn-secondary"
            onClick={() =>
              // Focus goes to the new feature's title.
              features.append({
                title: "",
                requirementSources: [newRequirementSource("EMAIL", myEmail)],
              })
            }
          >
            {features.fields.length ? "Add another feature" : "Add a feature"}
          </button>
        </section>
      )}

      <FormFooter
        saving={save.isPending}
        submitLabel={project ? "Save changes" : "Create project"}
        onCancel={onClose}
      />
    </form>
  );
}
