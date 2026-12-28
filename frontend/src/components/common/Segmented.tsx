import { useId } from "react";
import { cn } from "@/lib/utils";

interface SegmentedProps<T extends string> {
  options: { value: T; label: string; disabled?: boolean }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** One choice among a few, all in sight. Goes in a fieldset that says what is being chosen. */
export function Segmented<T extends string>({ options, value, onChange, className }: SegmentedProps<T>) {
  const name = useId();
  return (
    <div className={cn("grid auto-cols-fr grid-flow-col gap-0.5 rounded-md border border-input bg-background p-0.5", className)}>
      {options.map((option) => (
        <label
          key={option.value}
          // relative: the hidden radio is absolute, and must not escape the page's scroll area.
          className={cn(
            "relative flex min-h-(--control-min) cursor-pointer items-center justify-center rounded px-2 text-center text-sm text-muted-foreground transition-colors md:min-h-7",
            "has-[:checked]:bg-muted has-[:checked]:font-medium has-[:checked]:text-foreground",
            "has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-ring hover:text-foreground",
            "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50"
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
