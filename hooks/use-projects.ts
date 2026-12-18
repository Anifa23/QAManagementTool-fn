import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ProjectInput } from "@/lib/project-schema";
import { projectService } from "@/services/project-service";

/** Every project. Filter by department on the client: the sidebar needs all the counts. */
export function useProjects() {
  return useQuery({ queryKey: ["projects"], queryFn: projectService.list });
}

/** One project with its badge counts. Idle until there is an id. */
export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: ["projects", id],
    queryFn: () => projectService.get(id!),
    enabled: Boolean(id),
  });
}

/** Creates a project, or updates the one with `id`. */
export function useSaveProject(id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProjectInput) =>
      id ? projectService.update(id, input) : projectService.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
  });
}
