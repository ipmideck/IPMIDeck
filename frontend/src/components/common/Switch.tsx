import { cn } from "@/lib/utils";

type SwitchProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "type" | "role"> & {
  checked: boolean;
};

/**
 * On/off switch. The button is the touch target (44px on phones), the track inside it keeps its
 * size, and the off state has its own visible track colour in both themes.
 */
export function Switch({ checked, className, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={cn(
        "inline-flex min-h-(--control-min) min-w-(--control-min) shrink-0 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-50 md:min-h-6",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex h-6 w-11 items-center rounded-full p-0.5 transition-colors",
          checked ? "bg-success" : "bg-muted-foreground/45",
        )}
      >
        <span
          className={cn(
            "h-5 w-5 rounded-full bg-background shadow transition-transform",
            checked && "translate-x-5",
          )}
        />
      </span>
    </button>
  );
}
