"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { Notice } from "@/components/ui/notice";
import { useProject } from "@/hooks/use-projects";
import { errorMessage } from "@/lib/api";

/** Shows a project's pages once it has loaded, or says why it can't. */
export function ProjectGate({ projectId, children }: { projectId: string; children: ReactNode }) {
  const { isPending, isError, error } = useProject(projectId);

  if (isPending) {
    return (
      <Card>
        <Empty>Loading the project…</Empty>
      </Card>
    );
  }
  if (isError) {
    return (
      <Card title="This project didn't open">
        <div className="space-y-3">
          <Notice tone="error">{errorMessage(error)}</Notice>
          <Link href="/" className="btn-secondary">
            See all projects
          </Link>
        </div>
      </Card>
    );
  }
  return children;
}
