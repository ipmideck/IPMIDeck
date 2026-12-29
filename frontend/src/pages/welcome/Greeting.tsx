import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { ChevronRight, ServerCog } from "lucide-react";
import { cn } from "@/lib/utils";

export const INERT = { inert: "" } as React.HTMLAttributes<HTMLDivElement>;

const turn = (n: number) => ({ "--turn": n }) as React.CSSProperties;

/** The logo, the title and the button. They come in one after the other once `on`. */
export function Greeting({ start, on, className }: {
  /** Gets the place of the logo, which becomes the picture of the next step. */
  start: (logo: DOMRect) => void;
  on: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const logo = useRef<HTMLDivElement>(null);
  const words = t("setup.welcomeTitle").split(" ");
  return (
    <div data-on={on} {...(on ? {} : INERT)} className={cn("flex flex-col", className)}>
      <div
        ref={logo}
        style={turn(0)}
        className="setup-comes setup-logo mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm"
      >
        <ServerCog className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-tight lg:text-6xl">
        {words.map((word, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span style={turn(i + 1)} className="setup-word inline-block">{word}</span>
          </span>
        ))}
      </h1>
      <div style={turn(words.length + 2)} className="setup-comes mt-7">
        <button
          type="button"
          onClick={() => start(logo.current!.getBoundingClientRect())}
          className="inline-flex min-h-[var(--control-min)] items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {t("setup.getStarted")}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
