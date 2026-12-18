import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { PageTitle } from "@/components/ui/page-title";
import { findSection } from "@/lib/constants";

type Props = PageProps<"/p/[projectId]/[section]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { section } = await props.params;
  return { title: findSection(section)?.label };
}

/**
 * Placeholder for every project section, so the shell, the URLs and the
 * navigation can be checked before the sections are built. Replace it one
 * section at a time with a folder of its own, for example
 * `p/[projectId]/bugs/page.tsx`.
 */
export default async function SectionPage(props: Props) {
  const { section: slug } = await props.params;
  const section = findSection(slug);
  if (!section) notFound();

  return (
    <>
      <PageTitle title={section.label} subtitle={section.summary} />
      <Card>
        <Empty>
          Nothing here yet. This section is built in phase {section.phase} of the delivery plan.
        </Empty>
      </Card>
    </>
  );
}
