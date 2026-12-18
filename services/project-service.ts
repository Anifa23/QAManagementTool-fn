/**
 * Project Service — wraps the API's /projects endpoints.
 */

import { api } from "@/lib/api";
import type { ProjectInput } from "@/lib/project-schema";
import type { Project, ProjectDetail } from "@/types";

export const projectService = {
  async list(): Promise<Project[]> {
    const res = await api.get<Project[]>("/projects");
    return res.data;
  },

  async get(id: string): Promise<ProjectDetail> {
    const res = await api.get<ProjectDetail>(`/projects/${encodeURIComponent(id)}`);
    return res.data;
  },

  async create(input: ProjectInput): Promise<Project> {
    const res = await api.post<Project>("/projects", input);
    return res.data;
  },

  /** Features have their own forms once the project exists, so they aren't sent here. */
  async update(id: string, { features: _, ...input }: ProjectInput): Promise<Project> {
    const res = await api.patch<Project>(`/projects/${encodeURIComponent(id)}`, input);
    return res.data;
  },
};
