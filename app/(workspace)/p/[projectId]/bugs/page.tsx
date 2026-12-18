import type { Metadata } from "next";
import { BugList } from "@/components/bug/bug-list";
import { findSection } from "@/lib/constants";

export const metadata: Metadata = { title: findSection("bugs")?.label };

export default async function Page(props: PageProps<"/p/[projectId]/bugs">) {
  const { projectId } = await props.params;
  return <BugList projectId={projectId} />;
}
