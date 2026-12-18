/**
 * Feature Service — wraps the API's feature endpoints.
 */

import { api } from "@/lib/api";
import type { FeatureBody, FeatureChange } from "@/lib/tracking-schemas";
import type { Feature, FeatureDetail } from "@/types";

const one = (id: string) => `/features/${encodeURIComponent(id)}`;
const inProject = (projectId: string) => `/projects/${encodeURIComponent(projectId)}/features`;

export const featureService = {
  async list(projectId: string): Promise<Feature[]> {
    return (await api.get<Feature[]>(inProject(projectId))).data;
  },
  async get(id: string): Promise<FeatureDetail> {
    return (await api.get<FeatureDetail>(one(id))).data;
  },
  async create(projectId: string, body: FeatureBody): Promise<Feature> {
    return (await api.post<Feature>(inProject(projectId), body)).data;
  },
  async update(id: string, body: FeatureChange): Promise<Feature> {
    return (await api.patch<Feature>(one(id), body)).data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(one(id));
  },
};
