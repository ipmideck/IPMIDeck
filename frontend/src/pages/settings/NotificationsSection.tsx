import { useTranslation } from "react-i18next";
import { CheckCircle2, XCircle, Clock, MinusCircle } from "lucide-react";
import { toast } from "sonner";
import { useAlertingStore } from "@/stores/alerting-store";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/common/Switch";
import { SectionPanel, FieldGroup, SettingRow } from "./primitives";

interface NotificationsSectionProps {
  headingRef: React.Ref<HTMLHeadingElement>;
}

/**
 * Notifications section — browser-notifications opt-in (04-W3-01) + severity
 * filter note. Notification.requestPermission() MUST stay inside the toggle
 * onClick user gesture (medium caveat — store.enable() owns the call; it runs
 * from this click handler, never from an effect).
 *
 * The permission state is triple-encoded (color + icon + text) per the
 * colorblind companion pattern established in 06-02.
 */
export function NotificationsSection({ headingRef }: NotificationsSectionProps) {
  const { t } = useTranslation();
  const notificationsEnabled = useAlertingStore((s) => s.notificationsEnabled);
  const permission = useAlertingStore((s) => s.permission);
  const enableAlerting = useAlertingStore((s) => s.enable);
  const disableAlerting = useAlertingStore((s) => s.disable);

  const permissionMeta = {
    granted: { icon: CheckCircle2, cls: "text-success", text: t("settings.alerting.permissionGranted") },
    denied: { icon: XCircle, cls: "text-danger", text: t("settings.alerting.permissionDenied") },
    default: { icon: Clock, cls: "text-muted-foreground", text: t("settings.alerting.permissionPending") },
    unsupported: { icon: MinusCircle, cls: "text-muted-foreground", text: t("settings.alerting.permissionUnsupported") },
  }[permission];
  const PermIcon = permissionMeta.icon;

  return (
    <SectionPanel
      ref={headingRef}
      headingId="settings-panel-heading"
      title={t("settings.sections.notifications")}
      description={t("settings.sections.notificationsDescription")}
    >
      <FieldGroup>
        <SettingRow
          labelId="alerting-notif-label"
          label={t("settings.alerting.enableNotifications")}
          hint={t("settings.alerting.enableNotificationsHint")}
        >
          {/* requestPermission MUST run inside this click handler (store.enable()). */}
          <Switch
            checked={notificationsEnabled}
            aria-labelledby="alerting-notif-label"
            onClick={async () => {
              if (notificationsEnabled) {
                await disableAlerting();
              } else {
                const perm = await enableAlerting();
                if (perm === "denied") toast.error(t("settings.alerting.permissionDenied"));
                else if (perm === "granted") toast.success(t("settings.alerting.permissionGranted"));
              }
            }}
          />
        </SettingRow>

        <p className={cn("mt-3 flex items-center gap-1.5 text-sm", permissionMeta.cls)}>
          <PermIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          {permissionMeta.text}
        </p>

        <p className="mt-4 max-w-[65ch] text-sm text-muted-foreground">{t("settings.alerting.severityFilter")}</p>
      </FieldGroup>
    </SectionPanel>
  );
}
