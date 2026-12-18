import type { Metadata } from "next";
import { FeatureBoard } from "@/components/feature/feature-board";
import { findSection } from "@/lib/constants";

export const metadata: Metadata = { title: findSection("features")?.label };

export default async function Page(props: PageProps<"/p/[projectId]/features">) {
  const { projectId } = await props.params;
  return <FeatureBoard projectId={projectId} />;
}
