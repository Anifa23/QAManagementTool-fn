import { useId, type ReactNode } from "react";

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  /** Spread the given props onto the input, so its label, hint and error are announced. */
  children: (props: {
    id: string;
    "aria-describedby": string | undefined;
    "aria-invalid": boolean;
  }) => ReactNode;
}

export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : null;
  const errorId = error ? `${id}-error` : null;
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children({
        id,
        "aria-describedby": [errorId, hintId].filter(Boolean).join(" ") || undefined,
        "aria-invalid": Boolean(error),
      })}
      {errorId && (
        <p id={errorId} className="mt-1 text-xs text-gra-red">
          {error}
        </p>
      )}
      {hintId && (
        <p id={hintId} className="mt-1 text-xs text-gra-ink-2">
          {hint}
        </p>
      )}
    </div>
  );
}
