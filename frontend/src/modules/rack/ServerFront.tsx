import { cn } from "@/lib/utils";
import { frontPicture } from "@/modules/rack/drawn";

/**
 * The front of a server as it looks in the rack, from one ear to the other. Its name is always
 * written next to it, so the picture itself says nothing to a screen reader.
 */
export function ServerFront({ id, units = 2, className }: {
  /** The drawing it comes from; null for a server nobody has drawn. */
  id: string | null | undefined;
  units?: number;
  className?: string;
}) {
  return (
    <img
      src={frontPicture(id, units)}
      alt=""
      width={1200}
      height={Math.round(units * 109 - 3)}
      draggable={false}
      decoding="async"
      className={cn("block h-auto w-full select-none", className)}
    />
  );
}
