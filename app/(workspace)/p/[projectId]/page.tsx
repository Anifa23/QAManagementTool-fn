import { redirect } from "next/navigation";
import { sectionHref } from "@/lib/constants";

/** A project opens on its overview. */
export default async function ProjectPage(props: PageProps<"/p/[projectId]">) {
  const { projectId } = await props.params;
  redirect(sectionHref(projectId, "overview"));
}
