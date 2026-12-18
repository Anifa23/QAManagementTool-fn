/**
 * Test Case Service — wraps the API's test case endpoints.
 */

import { api } from "@/lib/api";
import type { TestCaseBody } from "@/lib/tracking-schemas";
import type { RecordedResult, TestCase, TestCaseDetail, TestResult } from "@/types";

const one = (id: string) => `/tests/${encodeURIComponent(id)}`;
const inProject = (projectId: string) => `/projects/${encodeURIComponent(projectId)}/tests`;

export const testCaseService = {
  async list(projectId: string): Promise<TestCase[]> {
    return (await api.get<TestCase[]>(inProject(projectId))).data;
  },
  async get(id: string): Promise<TestCaseDetail> {
    return (await api.get<TestCaseDetail>(one(id))).data;
  },
  async create(projectId: string, body: TestCaseBody): Promise<TestCase> {
    return (await api.post<TestCase>(inProject(projectId), body)).data;
  },
  async update(id: string, body: TestCaseBody): Promise<TestCase> {
    return (await api.patch<TestCase>(one(id), body)).data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(one(id));
  },
  async record(id: string, result: TestResult): Promise<RecordedResult> {
    return (await api.post<RecordedResult>(`${one(id)}/results`, { result })).data;
  },
};
