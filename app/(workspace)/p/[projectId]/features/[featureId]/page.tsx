import type { Metadata } from "next";
import { FeaturePage } from "@/components/feature/feature-page";

export const metadata: Metadata = { title: "Feature" };

export default async function Page(props: PageProps<"/p/[projectId]/features/[featureId]">) {
  const { projectId, featureId } = await props.params;
  return <FeaturePage projectId={projectId} featureId={featureId} />;
}
