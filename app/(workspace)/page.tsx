import type { Metadata } from "next";
import { ProjectList } from "@/components/project/project-list";

export const metadata: Metadata = { title: "Projects" };

export default function HomePage() {
  return <ProjectList />;
}
