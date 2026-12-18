import type { Metadata } from "next";
import { LatestFeatures } from "@/components/feature/latest-features";
import { ProjectDetails } from "@/components/project/project-details";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { PageTitle } from "@/components/ui/page-title";
import { findSection } from "@/lib/constants";

const section = findSection("overview")!;

export const metadata: Metadata = { title: section.label };

export default async function OverviewPage(props: PageProps<"/p/[projectId]/overview">) {
  const { projectId } = await props.params;
  return (
    <>
      <PageTitle title={section.label} subtitle={section.summary} />
      <div className="space-y-6">
        <LatestFeatures projectId={projectId} />
        <Card title="Ready to ship?">
          <Empty>
            The verdict needs features, tests and bugs to judge. It is built in phase{" "}
            {section.phase} of the delivery plan.
          </Empty>
        </Card>
        <ProjectDetails projectId={projectId} />
      </div>
    </>
  );
}
