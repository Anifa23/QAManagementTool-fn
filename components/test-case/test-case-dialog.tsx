"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { DeleteButton } from "@/components/ui/delete-button";
import { Dialog } from "@/components/ui/dialog";
import { FormFooter } from "@/components/ui/form-footer";
import { Loaded } from "@/components/ui/loaded";
import { Notice } from "@/components/ui/notice";
import { SelectField } from "@/components/ui/select-field";
import { useDeleteTestCase, useFeatures, useSaveTestCase, useTestCase } from "@/hooks/use-tracking";
import { errorMessage } from "@/lib/api";
import { itemOptions } from "@/lib/options";
import { featureCode, testCode } from "@/lib/tracking";
import { testCaseSchema, toTestCaseBody, type TestCaseForm } from "@/lib/tracking-schemas";
import type { TestCase, TestCaseDetail } from "@/types";
import { CheckFields } from "./check-fields";
import { RunHistory } from "./run-history";

interface TestCaseDialogProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  /** Open this test case. Left out, the dialog adds one. */
  testCase?: TestCase;
  /** The feature to start on when adding. */
  featureId?: string;
}

/** Add a test case, or edit one and see its history (FR-TST-7, FR-TST-8). */
export function TestCaseDialog({ open, onClose, testCase, ...rest }: TestCaseDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={testCase ? testCode(testCase) : "New test case"}>
      {testCase ? (
        <ExistingTestCase id={testCase.id} onClose={onClose} {...rest} />
      ) : (
        <TestCaseFields onClose={onClose} {...rest} />
      )}
    </Dialog>
  );
}

function ExistingTestCase({
  id,
  projectId,
  onClose,
}: {
  id: string;
  projectId: string;
  onClose: () => void;
}) {
  const query = useTestCase(projectId, id);
  const remove = useDeleteTestCase(projectId, id, onClose);
  return (
    <Loaded queries={[query]} loading="Loading the test case…">
      {(testCase) => (
        <div className="space-y-5">
          <TestCaseFields projectId={projectId} testCase={testCase} onClose={onClose} />
          <RunHistory runs={testCase.runs} />
          <DeleteButton
            label="Delete test case"
            question={`Delete ${testCode(testCase)}? Its run history goes with it. This can't be undone.`}
            onConfirm={() => remove.mutate(undefined)}
            pending={remove.isPending}
            error={remove.error}
          />
        </div>
      )}
    </Loaded>
  );
}

interface TestCaseFieldsProps {
  projectId: string;
  testCase?: TestCaseDetail;
  featureId?: string;
  onClose: () => void;
}

function TestCaseFields({ projectId, testCase, featureId, onClose }: TestCaseFieldsProps) {
  const features = useFeatures(projectId);
  const save = useSaveTestCase(projectId, testCase?.id, onClose);
  const { register, handleSubmit, control, formState } = useForm<TestCaseForm>({
    resolver: zodResolver(testCaseSchema),
    defaultValues: {
      title: testCase?.title ?? "",
      featureId: testCase?.feature?.id ?? featureId ?? "",
      kind: testCase?.kind ?? "MANUAL",
      steps: testCase?.steps ?? "",
      expected: testCase?.expected ?? "",
      code: testCase?.code ?? "",
    },
  });
  const kind = useWatch({ control, name: "kind" });

  return (
    <Loaded queries={[features]} loading="Loading the form…">
      {(list) => (
        <form
          onSubmit={handleSubmit((form) => save.mutate(toTestCaseBody(form)))}
          noValidate
          className="space-y-4"
        >
          {save.isError && <Notice tone="error">{errorMessage(save.error)}</Notice>}
          <CheckFields
            titleLabel="Title"
            kind={kind}
            register={register}
            errors={formState.errors}
          />
          <SelectField
            label="Feature"
            options={itemOptions(list, featureCode, "No feature")}
            {...register("featureId")}
          />
          <FormFooter
            saving={save.isPending}
            submitLabel={testCase ? "Save changes" : "Add test case"}
            onCancel={onClose}
          />
        </form>
      )}
    </Loaded>
  );
}
