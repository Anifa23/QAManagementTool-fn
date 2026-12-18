import { cn } from "@/lib/utils";

interface FilterPillsProps<Value extends string> {
  label: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}

/** Segmented filter: a navy pill for the one in use (brand guide §8). */
export function FilterPills<Value extends string>({
  label,
  options,
  value,
  onChange,
}: FilterPillsProps<Value>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1">
      <span aria-hidden="true" className="mr-1 text-xs font-medium text-gra-ink-2">
        {label}
      </span>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-h-10 rounded-full px-3.5 py-1.5 text-sm md:min-h-0",
            option.value === value
              ? "bg-gra-deep text-white"
              : "bg-white text-gra-ink-2 hover:text-gra-deep",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
