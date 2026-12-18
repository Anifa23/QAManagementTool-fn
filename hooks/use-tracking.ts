import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BugBody, FeatureBody, FeatureChange, TestCaseBody } from "@/lib/tracking-schemas";
import { bugService } from "@/services/bug-service";
import { featureService } from "@/services/feature-service";
import { testCaseService } from "@/services/test-case-service";
import type { BugAction, RecordedResult, TestResult } from "@/types";

/**
 * Features, test cases and bugs depend on each other, and so do the sidebar
 * badges. So everything about a project is stored under ["projects", id, …],
 * and any change refreshes all of it that is on screen.
 *
 * Colleagues change the same lists, so look again when the tab comes back.
 */
const SHARED = { staleTime: 5_000, refetchOnWindowFocus: true } as const;

export function useFeatures(projectId: string) {
  return useQuery({
    queryKey: ["projects", projectId, "features"],
    queryFn: () => featureService.list(projectId),
    ...SHARED,
  });
}

export function useFeature(projectId: string, id: string) {
  return useQuery({
    queryKey: ["projects", projectId, "features", id],
    queryFn: () => featureService.get(id),
    ...SHARED,
  });
}

export function useTestCases(projectId: string) {
  return useQuery({
    queryKey: ["projects", projectId, "tests"],
    queryFn: () => testCaseService.list(projectId),
    ...SHARED,
  });
}

/** One test in full, for its form. Never kept: a form must not start from old text. */
export function useTestCase(projectId: string, id: string) {
  return useQuery({
    queryKey: ["projects", projectId, "tests", id],
    queryFn: () => testCaseService.get(id),
    gcTime: 0,
  });
}

export function useBugs(projectId: string) {
  return useQuery({
    queryKey: ["projects", projectId, "bugs"],
    queryFn: () => bugService.list(projectId),
    ...SHARED,
  });
}

interface ChangeOptions<Output> {
  /**
   * Called as soon as the change is saved, before the lists refresh. It runs
   * even when the row that made the change has left the list by then.
   */
  onDone?: (output: Output) => void;
  /** The id of an item this deletes, so that it isn't asked for again. */
  deletes?: string;
  /** Changes with the same name run one after the other, in order. */
  inOrder?: string;
}

function useProjectChange<Input, Output>(
  projectId: string,
  change: (input: Input) => Promise<Output>,
  { onDone, deletes, inOrder }: ChangeOptions<Output> = {},
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    scope: inOrder ? { id: inOrder } : undefined,
    onSuccess: (output) => {
      onDone?.(output);
      return queryClient.invalidateQueries({
        queryKey: ["projects", projectId],
        predicate: ({ queryKey }) => !deletes || queryKey[3] !== deletes,
      });
    },
    // A refusal usually means someone else got there first: show what they did.
    onError: () => void queryClient.invalidateQueries({ queryKey: ["projects", projectId] }),
  });
}

/** Creates a feature, or updates the one with `id`. */
export function useSaveFeature(projectId: string, id?: string, onDone?: () => void) {
  return useProjectChange(
    projectId,
    (body: FeatureBody) =>
      id ? featureService.update(id, body) : featureService.create(projectId, body),
    { onDone },
  );
}

export function useMoveFeature(projectId: string, id: string, onDone?: () => void) {
  return useProjectChange(projectId, (body: FeatureChange) => featureService.update(id, body), {
    onDone,
    inOrder: `move-${id}`,
  });
}

export function useDeleteFeature(projectId: string, id: string, onDone?: () => void) {
  return useProjectChange(projectId, () => featureService.remove(id), { onDone, deletes: id });
}

/** Creates a test case, or updates the one with `id`. */
export function useSaveTestCase(projectId: string, id?: string, onDone?: () => void) {
  return useProjectChange(
    projectId,
    (body: TestCaseBody) =>
      id ? testCaseService.update(id, body) : testCaseService.create(projectId, body),
    { onDone },
  );
}

export function useDeleteTestCase(projectId: string, id: string, onDone?: () => void) {
  return useProjectChange(projectId, () => testCaseService.remove(id), { onDone, deletes: id });
}

export function useRecordResult(
  projectId: string,
  id: string,
  onDone?: (recorded: RecordedResult) => void,
) {
  return useProjectChange(projectId, (result: TestResult) => testCaseService.record(id, result), {
    onDone,
  });
}

/** Logs a bug, or updates the one with `id`. */
export function useSaveBug(projectId: string, id?: string, onDone?: () => void) {
  return useProjectChange(
    projectId,
    (body: BugBody) => (id ? bugService.update(id, body) : bugService.create(projectId, body)),
    { onDone },
  );
}

export function useDeleteBug(projectId: string, id: string, onDone?: () => void) {
  return useProjectChange(projectId, () => bugService.remove(id), { onDone, deletes: id });
}

export function useBugStep(projectId: string, id: string, onDone?: () => void) {
  return useProjectChange(projectId, (action: BugAction) => bugService.step(id, action), {
    onDone,
  });
}
