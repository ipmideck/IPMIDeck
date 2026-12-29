import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, ShieldCheck, ShieldOff } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { post } from "@/api/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { CommandLine } from "@/components/CommandLine";
import { useSettings } from "./SettingsContext";
import {
  Field,
  FieldGroup,
  SectionPanel,
  dangerOutlineBtnClass,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from "./primitives";

interface SecuritySectionProps {
  headingRef: React.Ref<HTMLHeadingElement>;
}

/**
 * Whether the dashboard asks for a login. The state and what it means come first; the fields
 * appear when the operator asks to change it. Turning it on takes the password of the account,
 * or new credentials when there is none yet, typed twice so a typo cannot lock anyone out.
 * Turning it off takes the current password.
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
  const username = useAuthStore((s) => s.username);

  const [secUsername, setSecUsername] = useState("");
  const [secPassword, setSecPassword] = useState("");
  const [secPasswordConfirm, setSecPasswordConfirm] = useState("");
  const [secBusy, setSecBusy] = useState(false);
  /** The form is open: to turn the login on, or to confirm turning it off. */
  const [changing, setChanging] = useState(false);
  /** The account exists and also gets another name or password. */
  const [newLogin, setNewLogin] = useState(false);
  const [secCurrentPassword, setSecCurrentPassword] = useState("");

  /** What is not on screen is never sent. */
  const forgetNewLogin = () => {
    setNewLogin(false);
    setSecUsername("");
    setSecPassword("");
    setSecPasswordConfirm("");
  };

  /** Closes the form and forgets what was typed in it. */
  const close = () => {
    setChanging(false);
    forgetNewLogin();
    setSecCurrentPassword("");
  };

  const enableAuth = async () => {
    if (!hasUser && (!secUsername.trim() || !secPassword.trim())) {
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
      // The API keeps the name or the password that is left out.
      const res = await post<{ success: boolean; error?: string; username?: string }>("/api/auth/configure", {
        ...(secUsername.trim() ? { username: secUsername } : {}),
        ...(secPassword ? { password: secPassword } : {}),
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
      useAuthStore.setState({ authEnabled: true, authenticated: true, hasUser: true, username: res.username ?? username });
      close();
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
      close();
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

  const StateIcon = authEnabled ? ShieldCheck : ShieldOff;
  const stateHint = !authEnabled
    ? t("settings.authDisabledHint")
    : username && t("settings.authEnabledHint", { name: username });

  const currentPassword = (
    <Field label={t("settings.currentPasswordPlaceholder")}>
      <input
        type="password"
        value={secCurrentPassword}
        onChange={(e) => setSecCurrentPassword(e.target.value)}
        placeholder={t("settings.currentPasswordHint")}
        autoComplete="current-password"
        autoFocus
        className={inputClass}
      />
    </Field>
  );

  const newLoginFields = (
    <>
      <Field label={t("settings.secUsernamePlaceholder")}>
        <input
          value={secUsername}
          onChange={(e) => setSecUsername(e.target.value)}
          placeholder={(hasUser && username) || "admin"}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus={!hasUser}
          className={inputClass}
        />
      </Field>
      <Field label={t("settings.secPasswordPlaceholder")}>
        <input
          type="password"
          value={secPassword}
          onChange={(e) => setSecPassword(e.target.value)}
          placeholder={t("settings.newPasswordHint")}
          autoComplete="new-password"
          className={inputClass}
        />
      </Field>
      <Field label={t("settings.secConfirmNewPasswordPlaceholder")}>
        <input
          type="password"
          value={secPasswordConfirm}
          onChange={(e) => setSecPasswordConfirm(e.target.value)}
          placeholder={t("settings.repeatPasswordHint")}
          autoComplete="new-password"
          aria-invalid={mismatch}
          className={cn(inputClass, mismatch && "border-danger/60")}
        />
      </Field>
      {mismatch && (
        <p role="alert" className="text-sm text-danger">{t("settings.passwordsDoNotMatch")}</p>
      )}
    </>
  );

  return (
    <SectionPanel
      ref={headingRef}
      headingId="settings-panel-heading"
      title={t("settings.security")}
      description={t("settings.sections.securityDescription")}
    >
      <FieldGroup>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div className="flex min-w-0 flex-1 basis-64 items-start gap-3">
            <StateIcon
              className={cn("h-5 w-5 shrink-0", authEnabled ? "text-success" : "text-warning")}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">
                {t(authEnabled ? "settings.authEnabledLabel" : "settings.authDisabledLabel")}
              </p>
              {stateHint && <p className="mt-0.5 text-sm text-muted-foreground">{stateHint}</p>}
            </div>
          </div>
          {!changing && (
            <button
              type="button"
              onClick={() => setChanging(true)}
              disabled={!online}
              title={offlineTip}
              className={authEnabled ? dangerOutlineBtnClass : primaryBtnClass}
            >
              {t(authEnabled ? "settings.disableAuth" : "settings.enableAuth")}
            </button>
          )}
        </div>

        {changing && authEnabled && (
          <form
            onSubmit={(e) => { e.preventDefault(); void disableAuth(); }}
            className="mt-6 max-w-md space-y-3 rounded-md border border-danger/40 bg-danger/5 p-4"
          >
            <p className="text-sm text-foreground">{t("settings.disableConfirmText")}</p>
            {currentPassword}
            <div className="flex gap-2">
              <button type="button" onClick={close} disabled={secBusy} className={cn(secondaryBtnClass, "flex-1")}>{t("settings.cancel")}</button>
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

        {changing && !authEnabled && (
          <form
            onSubmit={(e) => { e.preventDefault(); void enableAuth(); }}
            className="mt-6 max-w-sm space-y-4"
          >
            {hasUser ? (
              <>
                {username && (
                  <p className="text-sm text-foreground [overflow-wrap:anywhere]">
                    {t("settings.enableIntro", { name: username })}
                  </p>
                )}
                {currentPassword}
                <button
                  type="button"
                  aria-expanded={newLogin}
                  onClick={() => (newLogin ? forgetNewLogin() : setNewLogin(true))}
                  className="flex min-h-(--control-min) w-full items-center gap-2 text-left text-sm text-muted-foreground transition-colors hover:text-foreground md:min-h-8"
                >
                  <span className="min-w-0 flex-1">{t("settings.changeLogin")}</span>
                  <ChevronDown
                    className={cn("h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none", newLogin && "rotate-180")}
                    aria-hidden="true"
                  />
                </button>
                {newLogin && (
                  <>
                    <p className="text-sm text-muted-foreground">{t("settings.changeLoginHint")}</p>
                    {newLoginFields}
                  </>
                )}
              </>
            ) : (
              newLoginFields
            )}
            <div className="flex flex-wrap gap-2 pt-2">
              <button type="submit" disabled={secBusy || !online} title={offlineTip} className={primaryBtnClass}>
                {t("settings.enableAuth")}
              </button>
              <button type="button" onClick={close} disabled={secBusy} className={secondaryBtnClass}>
                {t("settings.cancel")}
              </button>
            </div>
            {hasUser && (
              <div className="pt-2 text-sm text-muted-foreground">
                <p>{t("settings.forgotPassword")}</p>
                <CommandLine command="ipmideck reset-password" />
              </div>
            )}
          </form>
        )}
      </FieldGroup>
    </SectionPanel>
  );
}
