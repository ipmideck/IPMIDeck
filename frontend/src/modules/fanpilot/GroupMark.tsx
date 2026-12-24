import { cn } from "@/lib/utils";
import { groupColor } from "@/modules/fanpilot/fanGroups";

/** The colour of a fan group and its number. Its name is always written next to it. */
export function GroupMark({ color, className }: { color: number | undefined; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-sm px-0.5 font-sans text-2xs font-bold leading-none text-[#0a0a0b]",
        color === undefined && "border border-dashed border-muted-foreground",
        className
      )}
      style={color === undefined ? undefined : { backgroundColor: groupColor(color) }}
    >
      {color === undefined ? null : color + 1}
    </span>
  );
}
