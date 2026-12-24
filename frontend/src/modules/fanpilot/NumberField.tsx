import { useId, useState } from "react";

interface NumberFieldProps {
  label: React.ReactNode;
  hint: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}

/**
 * Number from 0 to `max`. The text being typed is kept apart from the value, so the field can be
 * emptied while typing; leaving it puts the last valid value back, within range.
 */
export function NumberField({ label, hint, value, max, onChange }: NumberFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div>
      <label htmlFor={id} className="mb-1 flex items-center gap-1.5 text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        aria-describedby={`${id}-hint`}
        value={draft ?? String(value)}
        onChange={(e) => {
          const text = e.target.value.replace(/[^\d.]/g, "");
          setDraft(text);
          const n = parseFloat(text);
          if (n >= 0 && n <= max) onChange(n);
        }}
        onBlur={() => {
          const n = parseFloat(draft ?? "");
          if (n > max) onChange(max);
          setDraft(null);
        }}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
      />
      <p id={`${id}-hint`} className="mt-1 text-xs text-muted-foreground">
        {hint}
      </p>
    </div>
  );
}
