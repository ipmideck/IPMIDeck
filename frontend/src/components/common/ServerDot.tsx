import { cn } from "@/lib/utils";

/** Reachability marker: a filled dot when the server answers, a hollow ring when it does not. */
export function ServerDot({ online, className }: { online: boolean | undefined; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "h-2.5 w-2.5 shrink-0 rounded-full",
        online ? "bg-success" : "border-2 border-danger",
        className,
      )}
    />
  );
}
