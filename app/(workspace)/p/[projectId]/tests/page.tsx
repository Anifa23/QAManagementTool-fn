import type { Metadata } from "next";
import { TestCaseList } from "@/components/test-case/test-case-list";
import { findSection } from "@/lib/constants";

export const metadata: Metadata = { title: findSection("tests")?.label };

export default async function Page(props: PageProps<"/p/[projectId]/tests">) {
  const { projectId } = await props.params;
  return <TestCaseList projectId={projectId} />;
}
