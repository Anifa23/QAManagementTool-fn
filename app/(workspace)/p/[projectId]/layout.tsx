import { ProjectGate } from "@/components/project/project-gate";

export default async function ProjectLayout(props: LayoutProps<"/p/[projectId]">) {
  const { projectId } = await props.params;
  return <ProjectGate projectId={projectId}>{props.children}</ProjectGate>;
}
