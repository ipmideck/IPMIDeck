import { useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

/** A window over the page: in the middle of a large screen, the whole of a small one. */
export function Modal({ open, onClose, title, description, footer, className, onOpenAutoFocus, children }: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Stays in sight under what scrolls. */
  footer?: React.ReactNode;
  /** The width from sm up. */
  className?: string;
  onOpenAutoFocus?: (event: Event) => void;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const opener = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content
          onOpenAutoFocus={(e) => {
            opener.current = document.activeElement as HTMLElement | null;
            onOpenAutoFocus?.(e);
          }}
          // Without a trigger of its own, Radix would leave the focus nowhere.
          onCloseAutoFocus={() => opener.current?.focus()}
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed inset-0 z-50 flex flex-col overflow-hidden border border-border bg-popover text-popover-foreground shadow-2xl",
            "sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[88dvh] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl",
            className
          )}
        >
          <header className="flex shrink-0 items-start justify-between gap-4 px-5 pb-3 pt-4">
            <div className="min-w-0">
              <Dialog.Title className="text-lg font-bold leading-tight">{title}</Dialog.Title>
              {description && (
                <Dialog.Description className="mt-1 text-sm text-muted-foreground">{description}</Dialog.Description>
              )}
            </div>
            <Dialog.Close
              aria-label={t("common.close")}
              className="-mr-2 flex min-h-(--control-min) min-w-(--control-min) shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:min-h-9 md:min-w-9"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Dialog.Close>
          </header>
          {children}
          {footer && (
            <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border px-5 py-3">
              {footer}
            </footer>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
