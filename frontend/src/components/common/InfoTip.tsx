import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Info } from "lucide-react";
import { AnchoredMenu } from "@/components/common/AnchoredMenu";
import { cn } from "@/lib/utils";

interface InfoTipProps {
  /** What it explains, for who cannot see what it is next to. */
  name: string;
  children: React.ReactNode;
  className?: string;
}

/** An explanation kept behind a small "i": it opens on hover, on focus and on a tap. */
export function InfoTip({ name, children, className }: InfoTipProps) {
  const { t } = useTranslation();
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  // Leaving it takes a moment, so the pointer can go over the text.
  const closing = useRef<ReturnType<typeof setTimeout>>();
  const show = () => {
    clearTimeout(closing.current);
    setOpen(true);
  };
  const leave = () => {
    clearTimeout(closing.current);
    closing.current = setTimeout(() => setOpen(false), 150);
  };
  useEffect(() => () => clearTimeout(closing.current), []);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={t("common.about", { name })}
        aria-describedby={open ? id : undefined}
        onClick={show}
        onFocus={show}
        onBlur={leave}
        onMouseEnter={show}
        onMouseLeave={leave}
        className={cn(
          "relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors after:absolute after:-inset-2 hover:text-foreground",
          className
        )}
      >
        <Info className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && (
        <AnchoredMenu
          anchorRef={button}
          onClose={() => setOpen(false)}
          minWidth={264}
          id={id}
          role="tooltip"
          onMouseEnter={show}
          onMouseLeave={leave}
          className="space-y-2 p-3 text-sm leading-snug"
        >
          {children}
        </AnchoredMenu>
      )}
    </>
  );
}
