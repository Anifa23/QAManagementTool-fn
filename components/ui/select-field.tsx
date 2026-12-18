import type { SelectHTMLAttributes } from "react";
import { Field } from "./field";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  hint?: string;
  error?: string;
  options: { value: string; label: string }[];
  ref?: React.Ref<HTMLSelectElement>;
}

/** A labelled select. Spread `register("name")` from React Hook Form onto it. */
export function SelectField({ label, hint, error, options, ...select }: SelectFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(field) => (
        <select {...field} {...select} className="input">
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
