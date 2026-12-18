/**
 * Bug Service — wraps the API's bug endpoints.
 */

import { api } from "@/lib/api";
import type { BugBody } from "@/lib/tracking-schemas";
import type { Bug, BugAction } from "@/types";

const one = (id: string) => `/bugs/${encodeURIComponent(id)}`;
const inProject = (projectId: string) => `/projects/${encodeURIComponent(projectId)}/bugs`;

export const bugService = {
  /** Every bug. The page filters them, so switching filter is instant. */
  async list(projectId: string): Promise<Bug[]> {
    return (await api.get<Bug[]>(inProject(projectId), { params: { filter: "all" } })).data;
  },
  async create(projectId: string, body: BugBody): Promise<Bug> {
    return (await api.post<Bug>(inProject(projectId), body)).data;
  },
  async update(id: string, body: BugBody): Promise<Bug> {
    return (await api.patch<Bug>(one(id), body)).data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(one(id));
  },
  /** Moves the bug one step along (FR-BUG-4). */
  async step(id: string, action: BugAction): Promise<Bug> {
    return (await api.post<Bug>(`${one(id)}/${action}`)).data;
  },
};
