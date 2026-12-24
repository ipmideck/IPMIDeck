import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ShieldCheck, ShieldOff } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { post } from "@/api/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useSettings } from "./SettingsContext";
import { Field, SectionPanel, FieldGroup, inputClass, primaryBtnClass, secondaryBtnClass } from "./primitives";

interface SecuritySectionProps {
  headingRef: React.Ref<HTMLHeadingElement>;
}

/**
 * Security section — enable/disable local auth (D-08..D-10). Enabling requires
 * fresh creds + confirm (typo lock-out guard). Disabling requires the CURRENT
 * password (destructive 2-step confirm — preserved verbatim).
 */
export function SecuritySection({ headingRef }: SecuritySectionProps) {
  const { t } = useTranslation();
  const { online, offlineTip } = useSettings();
  const authEnabled = useAuthStore((s) => s.authEnabled);
  // SEC-05: the enable-auth branch renders in TWO states — "auth off + account exists"
  // (the F10 window, where the backend now demands the current password) and
  // "auth off + no account" (genuine first run, where it correctly demands nothing).
  // Guarding unconditionally would block the operator on a password that does not exist.
  const hasUser = useAuthStore((s) => s.hasUser);

  const [secUsername, setSecUsername] = useState("");
  const [secPassword, setSecPassword] = useState("");
  const [secPasswordConfirm, setSecPasswordConfirm] = useState("");
  const [secBusy, setSecBusy] = useState(false);
  const [secDisableConfirm, setSecDisableConfirm] = useState(false);
  const [secCurrentPassword, setSecCurrentPassword] = useState("");

  const enableAuth = async () => {
    if (!secUsername.trim() || !secPassword.trim()) {
      toast.error(t("settings.usernamePasswordRequired"));
      return;
    }
    if (secPassword !== secPasswordConfirm) {
      toast.error(t("settings.passwordsDoNotMatch"));
      return;
    }
    if (hasUser && !secCurrentPassword.trim()) {
      toast.error(t("settings.currentPasswordRequired"));
      return;
    }
    setSecBusy(true);
    try {
      const res = await post<{ success: boolean; error?: string }>("/api/auth/configure", {
        username: secUsername,
        password: secPassword,
        ...(hasUser ? { current_password: secCurrentPassword } : {}),
      });
      // The API refuses with HTTP 200 + {success:false} (project convention), so `post`
      // never throws and the catch below cannot see a refusal. Without this check a
      // rejected request still flipped the badge to "enabled" and toasted success while
      // the dashboard stayed open on the LAN. Mirrors disableAuth just below.
      if (!res.success) {
        toast.error(res.error || t("settings.authEnableFailed"));
        return;
      }
      useAuthStore.setState({ authEnabled: true, authenticated: true, hasUser: true, username: secUsername });
      setSecUsername("");
      setSecPassword("");
      setSecPasswordConfirm("");
      setSecCurrentPassword("");
      toast.success(t("settings.authEnabledToast"));
    } catch {
      toast.error(t("settings.authEnableFailed"));
    } finally {
      setSecBusy(false);
    }
  };

  const disableAuth = async () => {
    if (!secCurrentPassword.trim()) {
      toast.error(t("settings.currentPasswordRequired"));
      return;
    }
    setSecBusy(true);
    try {
      const res = await post<{ success: boolean; error?: string }>(
        "/api/auth/toggle",
        { enabled: false, current_password: secCurrentPassword }
      );
      if (!res.success) {
        toast.error(res.error || t("settings.authDisableFailed"));
        return;
      }
      useAuthStore.setState({ authEnabled: false });
      setSecDisableConfirm(false);
      setSecCurrentPassword("");
      toast.success(t("settings.authDisabledToast"));
    } catch {
      toast.error(t("settings.authDisableFailed"));
    } finally {
      setSecBusy(false);
    }
  };

  const mismatch = Boolean(
    secPassword && secPasswordConfirm && secPassword !== secPasswordConfirm,
  );

  const cancelDisable = () => {
    setSecDisableConfirm(false);
    setSecCurrentPassword("");
  };

  return (
    <SectionPanel
      ref={headingRef}
      headingId="settings-panel-heading"
      title={t("settings.security")}
      description={t("settings.sections.securityDescription")}
      action={
          authEnabled
            ? <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success"><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> {t("settings.sections.securityOn")}</span>
            : <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"><ShieldOff className="h-3.5 w-3.5" aria-hidden="true" /> {t("settings.sections.securityOff")}</span>
      }
    >
      <FieldGroup>
        {authEnabled ? (
          <div className="space-y-4">
            <p className="text-sm text-foreground">{t("settings.authEnabledLabel")}</p>
            {!secDisableConfirm ? (
              <button onClick={() => setSecDisableConfirm(true)} disabled={secBusy || !online} title={offlineTip} className={secondaryBtnClass}>
                {t("settings.disableAuth")}
              </button>
            ) : (
              <form
                onSubmit={(e) => { e.preventDefault(); void disableAuth(); }}
                className="max-w-md space-y-3 rounded-md border border-danger/40 bg-danger/5 p-4"
              >
                <p className="text-sm text-foreground">{t("settings.disableConfirmText")}</p>
                <Field label={t("settings.currentPasswordPlaceholder")}>
                  <input
                    type="password"
                    value={secCurrentPassword}
                    onChange={(e) => setSecCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    autoFocus
                    className={inputClass}
                  />
                </Field>
                <div className="flex gap-2">
                  <button type="button" onClick={cancelDisable} disabled={secBusy} className={cn(secondaryBtnClass, "flex-1")}>{t("settings.cancel")}</button>
                  <button
                    type="submit"
                    disabled={secBusy || !online || !secCurrentPassword.trim()}
                    title={offlineTip}
                    className="flex-1 rounded-md bg-danger px-3 py-2 text-sm font-semibold text-danger-foreground hover:bg-danger/90 min-h-(--control-min) md:min-h-9 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {secBusy ? t("settings.disabling") : t("settings.confirmDisable")}
                  </button>
                </div>
              </form>
            )}
            <p className="text-sm text-muted-foreground">{t("settings.reEnableNote")}</p>
          </div>
        ) : (
          <form
            onSubmit={(e) => { e.preventDefault(); void enableAuth(); }}
            className="space-y-4"
          >
            <p className="text-sm text-foreground">{t("settings.authDisabledLabel")}</p>
            {/* Identity first: who you are and, when an account already exists, proof that you
                own it. The current password always comes before the new one. */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label={t("settings.secUsernamePlaceholder")}>
                <input value={secUsername} onChange={(e) => setSecUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} className={inputClass} />
              </Field>
              {hasUser && (
                <Field label={t("settings.currentPasswordPlaceholder")}>
                  <input
                    type="password"
                    value={secCurrentPassword}
                    onChange={(e) => setSecCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    className={inputClass}
                  />
                </Field>
              )}
            </div>
            {/* Then the change itself. Both labels say "new", so neither can be mistaken for the
                current password right above them. */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label={t("settings.secPasswordPlaceholder")}>
                <input type="password" value={secPassword} onChange={(e) => setSecPassword(e.target.value)} autoComplete="new-password" className={inputClass} />
              </Field>
              <Field label={t("settings.secConfirmNewPasswordPlaceholder")}>
                <input
                  type="password"
                  value={secPasswordConfirm}
                  onChange={(e) => setSecPasswordConfirm(e.target.value)}
                  autoComplete="new-password"
                  aria-invalid={mismatch}
                  className={cn(inputClass, mismatch && "border-danger/60")}
                />
              </Field>
            </div>
            {mismatch && (
              <p role="alert" className="text-sm text-danger">{t("settings.passwordsDoNotMatch")}</p>
            )}
            <button type="submit" disabled={secBusy || !online} title={offlineTip} className={primaryBtnClass}>
              {t("settings.enableAuth")}
            </button>
          </form>
        )}
      </FieldGroup>
    </SectionPanel>
  );
}
