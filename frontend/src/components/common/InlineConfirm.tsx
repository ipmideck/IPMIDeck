import { useTranslation } from "react-i18next";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface InlineConfirmProps {
  /** What is about to happen, in full: this is the last thing read before the click. */
  children: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  disabled?: boolean;
  className?: string;
}

/** Second step of a destructive action, shown in place of the button that opened it. */
export function InlineConfirm({
  children,
  confirmLabel,
  onConfirm,
  onCancel,
  disabled,
  className,
}: InlineConfirmProps) {
  const { t } = useTranslation();
  return (
    <div role="alert" className={cn("rounded-md border border-danger/40 bg-danger/5 p-3", className)}>
      <div className="flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
        <div className="min-w-0 flex-1 text-sm leading-snug">{children}</div>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          autoFocus
          onClick={onCancel}
          className="min-h-(--control-min) rounded-md border border-border px-3 text-sm font-medium hover:bg-muted md:min-h-8"
        >
          {t("common.cancel")}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={disabled}
          className="min-h-(--control-min) rounded-md bg-danger px-3 text-sm font-semibold text-danger-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 md:min-h-8"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}
