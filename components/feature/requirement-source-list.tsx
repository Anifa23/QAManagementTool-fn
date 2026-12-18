import { Empty } from "@/components/ui/empty";
import { REQUIREMENT_SOURCES } from "@/lib/requirement-sources";
import type { RequirementSource } from "@/types";

/** Where a feature's requirements are: which email or recording, and links to open. */
export function RequirementSourceList({ sources }: { sources: RequirementSource[] }) {
  if (!sources.length) return <Empty>No place chosen yet. Edit the feature to add one.</Empty>;
  return (
    <ul className="divide-y divide-gra-hair">
      {sources.map(({ kind, subject, reference }, index) => (
        <li key={index} className="space-y-0.5 py-2.5 text-sm first:pt-0 last:pb-0">
          <div className="text-xs font-medium text-gra-ink-2">
            {REQUIREMENT_SOURCES[kind].label}
          </div>
          {subject && <div className="break-words text-gra-ink">{subject}</div>}
          {kind === "EMAIL" ? (
            <div className="break-words text-gra-ink-2">
              {/* Emails saved before subjects were asked for have none. */}
              {subject
                ? `In the mailbox of ${reference}`
                : "No subject yet. Edit the feature to add it."}
            </div>
          ) : (
            reference && (
              // The API only accepts http and https links here.
              <a
                href={reference}
                target="_blank"
                rel="noopener noreferrer"
                className="link break-all"
              >
                {reference}
              </a>
            )
          )}
        </li>
      ))}
    </ul>
  );
}
