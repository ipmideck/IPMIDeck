import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { post, get, put } from "@/api/client";
import { useServerStore } from "@/stores/server-store";
import { useAuthStore } from "@/stores/auth-store";
import { LanguageSelect } from "@/components/LanguageSelect";
import { IpmitoolBanner } from "@/components/IpmitoolBanner";
import { accepted, refusalText } from "@/lib/refusal";
import { cn } from "@/lib/utils";
import { VENDORS, TIER_LABEL_KEY } from "@/lib/vendors";
import { ModelFields } from "@/modules/rack/ModelFields";
import type { ModelPick } from "@/modules/rack/models";
import { useRackModelsStore } from "@/stores/rack-models-store";
import {
  ServerCog,
  User,
  Server,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Loader2,
  PlugZap,
  ShieldCheck,
  Globe,
  Lock,
  AlertCircle,
} from "lucide-react";

// Shared field styling: lift inputs onto the card surface, hit --control-min
// (D-05), and let the repo-wide :focus-visible ring land (no focus:outline-none
// override — that suppresses the global ring the rest of the re-skinned app uses).
const fieldClass =
  "w-full rounded-lg border border-border bg-card text-sm text-foreground " +
  "placeholder:text-muted-foreground min-h-[var(--control-min)] transition-colors " +
  "hover:border-muted-foreground/40";

// Step metadata: only stable keys/codes live at module load. The displayed labels
// are resolved via t() INSIDE the component so they re-render on language change.
// Vendor list + tier badges come from the single source of truth (@/lib/vendors).
const STEP_KEYS = ["welcome", "authSetup", "addServer", "done"] as const;

export default function SetupPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  // STEPS resolved in render so step labels update on language change.
  const STEPS = STEP_KEYS.map((k) => t(`setup.steps.${k}`));
  const setServers = useServerStore((s) => s.setServers);
  const setContextServer = useServerStore((s) => s.setContextServer);
  const [step, setStep] = useState(0);
  // Once the account exists (created here, or before a page reload) the wizard skips its step:
  // the server would refuse a second one, and credentials typed there would not be the real ones.
  const hasUser = useAuthStore((s) => s.hasUser);

  // Auth state
  const [requireLogin, setRequireLogin] = useState(true); // default "Yes" (require login) — secure-by-default per REVIEWS LOW; operator may switch to "No" (open access)
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  // Confirm-password protects against typos — without it the operator could lock
  // themselves out of a fresh install with a misspelled password they don't know.
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  // Pre-ticked: most operators want to know when a fix ships, and the choice is presented rather
  // than assumed. Unticking it means the app never contacts anything on its own.
  const [allowUpdateChecks, setAllowUpdateChecks] = useState(true);

  // Server state
  const [serverName, setServerName] = useState("");
  const [serverHost, setServerHost] = useState("");
  const [serverPort, setServerPort] = useState("623");
  const [serverUser, setServerUser] = useState("ADMIN");
  const [serverPass, setServerPass] = useState("");
  const [serverVendor, setServerVendor] = useState("dell");
  const [serverModel, setServerModel] = useState<ModelPick | null>(null);
  const [serverError, setServerError] = useState("");
  const [serverLoading, setServerLoading] = useState(false);
  const [testResult, setTestResult] = useState<"success" | "fail" | null>(null);
  // The server's localized reason, kept only when it names something the operator can fix on
  // this machine; every other failure keeps the generic message.
  const [testFailReason, setTestFailReason] = useState<string | null>(null);
  const [testLoading, setTestLoading] = useState(false);

  // SAFETY-CRITICAL: the "No" branch MUST call POST /api/auth/toggle {enabled:false},
  // otherwise the app locks out — auth_enabled defaults to "true", so a frontend-only
  // skip would leave auth on with no user = permanent lockout. Do NOT reintroduce a
  // frontend-only skip. The radio defaults to "Yes" for secure-by-default (REVIEWS LOW).
  async function handleAuthStep() {
    setAuthLoading(true);
    setAuthError("");
    try {
      if (requireLogin) {
        // D-03: create user (issues a session cookie) -> continue authenticated.
        if (!username.trim() || !password.trim()) {
          setAuthError(t("setup.auth.credentialsRequired"));
          setAuthLoading(false);
          return;
        }
        if (password !== passwordConfirm) {
          setAuthError(t("setup.auth.passwordsDoNotMatch"));
          setAuthLoading(false);
          return;
        }
        // Going on after a refusal would claim a login that was never created.
        await accepted(post("/api/auth/setup", { username, password }));
        useAuthStore.setState({
          authEnabled: true,
          authenticated: true,
          hasUser: true,
          username,
        });
      } else {
        // D-02: actually DISABLE auth on the backend (default is "true" -> skipping
        // without this = permanent lockout). At first-run this no-session toggle-OFF
        // succeeds ONLY because Plan 02.1-01 patched the backend /toggle handler to use
        // the shared _require_session_if_active helper (no session required when no user
        // exists / auth off).
        await accepted(post("/api/auth/toggle", { enabled: false }));
        useAuthStore.setState({
          authEnabled: false,
          authenticated: true, // open access: treat as authenticated for routing
          hasUser: false,
          username: null,
        });
      }
      // The operator's answer to the update question, recorded once the account decision has
      // gone through. Deliberately not allowed to block the wizard: a preference write that
      // fails must not trap someone on this step. Nothing is stored in that case, which means no
      // unattended check runs whatever the box showed, so the operator is told where to set it.
      // A 405 or a 404 is not a failure: the configuration has switched update checks off
      // entirely and the route does not exist, so there is nothing to record. The server answers
      // 405 in that case, because the page fallback still matches the path for GET only; 404 is
      // accepted too so the outcome does not hinge on how the fallback is mounted.
      try {
        await put("/api/updates/consent", { enabled: allowUpdateChecks });
      } catch (e: any) {
        const message = String(e?.message ?? "");
        if (!message.includes(" 404 ") && !message.includes(" 405 ")) {
          toast.warning(
            t("setup.auth.updateChecksSaveFailed", {
              where: `${t("nav.settings")} → ${t("settings.sections.about")}`,
            }),
          );
        }
      }
      setStep(2);
    } catch (e) {
      setAuthError(refusalText(e, t("setup.auth.applyFailed")));
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleAddServer() {
    if (!serverName.trim() || !serverHost.trim()) {
      setServerError(t("setup.server.nameHostRequired"));
      return;
    }
    setServerLoading(true);
    setServerError("");
    try {
      const { server_id } = await accepted(
        post<{ success: boolean; server_id: string }>("/api/servers", {
          name: serverName,
          host: serverHost,
          port: parseInt(serverPort, 10),
          username: serverUser,
          password: serverPass,
          vendor: serverVendor,
        }),
      );
      if (serverModel) {
        await useRackModelsStore.getState().choose(server_id, serverModel)
          .catch(() => toast.error(t("rack.drawingNotSaved")));
      }
      setStep(3);
    } catch (e) {
      setServerError(refusalText(e, t("setup.server.addFailed")));
    } finally {
      setServerLoading(false);
    }
  }

  // The new server enters the app's list only here: the route guard sends /setup to the
  // dashboard as soon as a server is known, which would skip the last step.
  async function openDashboard() {
    try {
      const data = await get<{ servers: any[] }>("/api/servers");
      setServers(data.servers);
      if (data.servers[0]?.id) {
        setContextServer(data.servers[0].id);
      }
      navigate("/");
    } catch {
      window.location.assign("/");
    }
  }

  async function handleTestConnection() {
    if (!serverHost.trim()) {
      setServerError(t("setup.server.hostFirst"));
      return;
    }
    setTestLoading(true);
    setTestResult(null);
    setTestFailReason(null);
    setServerError("");
    try {
      // Create a temporary test by posting to test endpoint
      const result = await post<{ success: boolean; error?: string; error_code?: string }>(
        "/api/servers/test",
        {
          host: serverHost,
          port: parseInt(serverPort, 10),
          username: serverUser,
          password: serverPass,
        },
      );
      setTestResult(result.success ? "success" : "fail");
      if (!result.success && result.error_code === "ipmitool_missing") {
        setTestFailReason(result.error ?? null);
      }
    } catch {
      setTestResult("fail");
    } finally {
      setTestLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Mounted only on the server step: by then the account decision is made, so the config
       * read it relies on is allowed, and this is where a missing ipmitool first matters. */}
      {step === 2 && <IpmitoolBanner />}
      {/* Stepper — relative wrapper so the language box can sit top-right on every step (D-09/D-10) */}
      <div className="relative">
        {/* Onboarding language box: detected default (i18next), correctable, switches the wizard immediately (D-09/D-10/D-12) */}
        <div className="flex justify-end px-6 pt-4 lg:absolute lg:right-6 lg:top-10 lg:z-10 lg:p-0">
          <LanguageSelect className="rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground" />
        </div>
        <div className="mx-auto flex w-full max-w-3xl items-center justify-center gap-2 px-6 pt-6 pb-6 lg:pt-10">
          {STEPS.map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                // Completed steps use the blueprint success token (not raw emerald)
                // and carry a check GLYPH as the non-color companion (D-04): a
                // colorblind operator reads "done" from the \u2713, not the fill alone.
                // R-3: the glyph is dark INK on the light-mint success fill \u2014 white on
                // success is only 1.77:1 in the default dark theme (#3ddc97). text-background
                // is near-black on dark-theme mint (AA+) and off-white on light-theme deep
                // green (#0a6e44, AA+), so the \u2713 stays legible in BOTH themes.
                i < step && "bg-success text-background",
                i === step && "bg-primary text-primary-foreground",
                i > step && "bg-muted text-muted-foreground"
              )}
              aria-current={i === step ? "step" : undefined}
            >
              {i < step ? "\u2713" : i + 1}
            </div>
            <span
              className={cn(
                "hidden whitespace-nowrap text-xs font-medium md:inline",
                i === step ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <div className="mx-1 h-px w-8 bg-border" />
            )}
          </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-6 pb-20">
        {/* Step 0: Welcome */}
        {step === 0 && (
          <div className="flex flex-col items-center text-center">
            {/* Brand presence (D-06): the same navy mark + IPMIDeck wordmark the
             * Login screen uses, so the first-run wizard reads as the same product
             * (and the marketing site) on sight. No new color — navy --primary. */}
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <ServerCog className="h-8 w-8" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{t("setup.welcomeTitle")}</h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t("setup.welcomeBody")}
            </p>
            <button
              onClick={() => setStep(hasUser ? 2 : 1)}
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground min-h-[var(--control-min)] hover:bg-primary/90 transition-colors"
            >
              {t("setup.getStarted")}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Step 1: Auth Setup */}
        {step === 1 && (
          <div className="flex w-full flex-col items-center text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 ring-1 ring-primary/20">
              <ShieldCheck className="h-8 w-8 text-link" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{t("setup.auth.title")}</h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t("setup.auth.subtitle")}
            </p>

            <div className="mt-7 w-full max-w-md space-y-3 text-left">
              {/* Option: require login */}
              <button
                type="button"
                onClick={() => setRequireLogin(true)}
                aria-pressed={requireLogin}
                className={cn(
                  "group flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-all duration-150",
                  requireLogin
                    ? "border-primary bg-primary/5 shadow-sm ring-2 ring-primary/35"
                    : "border-border hover:border-primary/40 hover:bg-muted/40"
                )}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
                    requireLogin
                      ? "bg-primary/15 text-link"
                      : "bg-muted text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground">
                    {t("setup.auth.yesTitle")}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                    {t("setup.auth.yesDescription")}
                  </span>
                </span>
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                    requireLogin ? "border-primary" : "border-muted-foreground/40"
                  )}
                >
                  {requireLogin && (
                    <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  )}
                </span>
              </button>

              {/* Option: open access */}
              <button
                type="button"
                onClick={() => setRequireLogin(false)}
                aria-pressed={!requireLogin}
                className={cn(
                  "group flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-all duration-150",
                  !requireLogin
                    ? "border-primary bg-primary/5 shadow-sm ring-2 ring-primary/35"
                    : "border-border hover:border-primary/40 hover:bg-muted/40"
                )}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
                    !requireLogin
                      ? "bg-primary/15 text-link"
                      : "bg-muted text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  <Globe className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground">
                    {t("setup.auth.noTitle")}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                    {t("setup.auth.noDescription")}
                  </span>
                </span>
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                    !requireLogin ? "border-primary" : "border-muted-foreground/40"
                  )}
                >
                  {!requireLogin && (
                    <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  )}
                </span>
              </button>

              {/* Credentials — revealed only when "Yes" is selected */}
              {requireLogin && (
                <div className="space-y-3 rounded-xl border border-border/60 bg-muted/30 p-4">
                  <p className="text-sm font-semibold">
                    {t("setup.auth.yourCredentials")}
                  </p>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder={t("setup.auth.usernamePlaceholder")}
                      aria-label={t("setup.auth.usernamePlaceholder")}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoComplete="username"
                      className={cn(fieldClass, "py-2 pl-9 pr-3")}
                    />
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="password"
                      placeholder={t("setup.auth.passwordPlaceholder")}
                      aria-label={t("setup.auth.passwordPlaceholder")}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      className={cn(fieldClass, "py-2 pl-9 pr-3")}
                    />
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="password"
                      placeholder={t("setup.auth.confirmPasswordPlaceholder")}
                      aria-label={t("setup.auth.confirmPasswordPlaceholder")}
                      value={passwordConfirm}
                      onChange={(e) => setPasswordConfirm(e.target.value)}
                      autoComplete="new-password"
                      aria-invalid={
                        !!(password && passwordConfirm && password !== passwordConfirm)
                      }
                      className={cn(
                        fieldClass,
                        "py-2 pl-9 pr-3",
                        // Mismatch uses the blueprint danger token (not raw red).
                        password && passwordConfirm && password !== passwordConfirm &&
                          "border-danger/60"
                      )}
                    />
                  </div>
                  {/* Inline mismatch hint — triple-encoded (D-04): danger token +
                   * AlertCircle companion + text, announced via role="alert". */}
                  {password && passwordConfirm && password !== passwordConfirm && (
                    <p role="alert" className="flex items-center gap-1.5 text-xs text-danger">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {t("setup.auth.passwordsDoNotMatch")}
                    </p>
                  )}
                </div>
              )}

              {/* The one question about the network, asked once, answered by default. It sits
                  here rather than on a step of its own: this step is already about how the
                  instance is exposed, and an extra screen for a single checkbox is a worse
                  trade than one more line on a screen the operator is already reading. */}
              <label
                htmlFor="setup-update-checks"
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-border/60 bg-muted/20 p-4"
              >
                  <input
                    id="setup-update-checks"
                    type="checkbox"
                    checked={allowUpdateChecks}
                    onChange={(e) => setAllowUpdateChecks(e.target.checked)}
                    aria-labelledby="setup-update-checks-label"
                    aria-describedby="setup-update-checks-hint"
                    className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[var(--color-primary)]"
                  />
                  <span className="min-w-0">
                    <span
                      id="setup-update-checks-label"
                      className="block text-sm font-medium text-foreground"
                    >
                      {t("setup.auth.updateChecksLabel")}
                    </span>
                    <span
                      id="setup-update-checks-hint"
                      className="mt-1 block text-xs leading-relaxed text-muted-foreground"
                    >
                      {t("setup.auth.updateChecksHint")}
                    </span>
                  </span>
              </label>

              {/* Error: triple-encoded (D-04) — danger token + AlertCircle companion
               * + text, on a tinted callout, announced via role="alert". */}
              {authError && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
                >
                  <AlertCircle className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{authError}</span>
                </p>
              )}
            </div>

            <div className="mt-7 flex w-full max-w-md items-center gap-3">
              <button
                onClick={() => setStep(0)}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground min-h-[var(--control-min)] transition-colors hover:bg-muted/50 hover:text-foreground"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                {t("common.back")}
              </button>
              <button
                onClick={handleAuthStep}
                disabled={authLoading}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground min-h-[var(--control-min)] shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {t("common.continue")}
                {authLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Add Server */}
        {step === 2 && (
          <div className="flex w-full flex-col items-center text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <Server className="h-8 w-8 text-link" />
            </div>
            <h1 className="text-xl font-bold">{t("setup.server.title")}</h1>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              {t("setup.server.subtitle")}
            </p>

            <div className="mt-6 w-full max-w-md space-y-3 text-left">
              <div>
                <label htmlFor="setup-server-name" className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t("setup.server.name")}
                </label>
                <input
                  id="setup-server-name"
                  type="text"
                  placeholder={t("setup.server.namePlaceholder")}
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className={cn(fieldClass, "px-3 py-2")}
                />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label htmlFor="setup-server-host" className="mb-1 block text-xs font-medium text-muted-foreground">
                    {t("setup.server.host")}
                  </label>
                  <input
                    id="setup-server-host"
                    type="text"
                    placeholder={t("setup.server.hostPlaceholder")}
                    value={serverHost}
                    onChange={(e) => setServerHost(e.target.value)}
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    className={cn(fieldClass, "px-3 py-2")}
                  />
                </div>
                <div className="w-20">
                  <label htmlFor="setup-server-port" className="mb-1 block text-xs font-medium text-muted-foreground">
                    {t("setup.server.port")}
                  </label>
                  <input
                    id="setup-server-port"
                    type="number"
                    value={serverPort}
                    onChange={(e) => setServerPort(e.target.value)}
                    className={cn(fieldClass, "px-3 py-2")}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="setup-server-username" className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t("setup.server.username")}
                </label>
                <input
                  id="setup-server-username"
                  type="text"
                  value={serverUser}
                  onChange={(e) => setServerUser(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className={cn(fieldClass, "px-3 py-2")}
                />
              </div>
              <div>
                <label htmlFor="setup-server-password" className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t("setup.server.password")}
                </label>
                <input
                  id="setup-server-password"
                  type="password"
                  value={serverPass}
                  onChange={(e) => setServerPass(e.target.value)}
                  autoComplete="new-password"
                  className={cn(fieldClass, "px-3 py-2")}
                />
              </div>
              <ModelFields
                pick={serverModel}
                onPick={(pick, vendor = serverVendor) => {
                  setServerModel(pick);
                  setServerVendor(vendor);
                }}
                inputClass={cn(fieldClass, "px-3 py-2")}
                labelClass="mb-1 block text-xs font-medium text-muted-foreground"
              >
              <div>
                <label htmlFor="setup-server-vendor" className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t("setup.server.vendor")}
                </label>
                <select
                  id="setup-server-vendor"
                  value={serverVendor}
                  onChange={(e) => {
                    setServerVendor(e.target.value);
                    // A server that has a drawing is of its own maker.
                    if (typeof serverModel === "string") setServerModel(null);
                  }}
                  className={cn(fieldClass, "px-3 py-2")}
                >
                  {VENDORS.map((v) => (
                    <option key={v.value} value={v.value}>
                      {`${t(v.labelKey)} — ${t(TIER_LABEL_KEY[v.tier])}`}
                    </option>
                  ))}
                </select>
              </div>
              </ModelFields>

              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testLoading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium min-h-[var(--control-min)] hover:bg-muted transition-colors disabled:opacity-50"
              >
                {testLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <PlugZap className="h-4 w-4" aria-hidden="true" />
                )}
                {t("common.testConnection")}
              </button>

              {/* All three states triple-encoded (D-04): semantic token + lucide
               * icon companion + text, announced via role="alert"/"status". */}
              {serverError && (
                <p role="alert" className="flex items-start gap-2 text-xs text-danger">
                  <AlertCircle className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{serverError}</span>
                </p>
              )}

              {testResult === "success" && (
                <p role="status" className="flex items-start gap-2 text-xs text-success">
                  <CheckCircle2 className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t("setup.server.testSuccess")}</span>
                </p>
              )}
              {testResult === "fail" && (
                <p role="alert" className="flex items-start gap-2 text-xs text-danger">
                  <AlertCircle className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{testFailReason ?? t("setup.server.testFail")}</span>
                </p>
              )}
            </div>

            {/* Each spinner takes the place of an icon of the same size, so a button never
                grows while it waits and the row never re-wraps under the pointer. */}
            <div className="mt-6 flex w-full max-w-md items-center gap-3">
              <button
                onClick={() => setStep(hasUser ? 0 : 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground min-h-[var(--control-min)] hover:text-foreground transition-colors"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                {t("common.back")}
              </button>
              <button
                onClick={handleAddServer}
                disabled={serverLoading}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground min-h-[var(--control-min)] hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {t("setup.server.addServer")}
                {serverLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Done */}
        {step === 3 && (
          <div className="flex flex-col items-center text-center">
            {/* Success uses the blueprint success token; the CheckCircle2 glyph is
             * the non-color companion (D-04) so "complete" reads without color. */}
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-success/10">
              <CheckCircle2 className="h-10 w-10 text-success" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold">{t("setup.done.title")}</h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t("setup.done.body")}
            </p>
            <button
              onClick={() => void openDashboard()}
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground min-h-[var(--control-min)] hover:bg-primary/90 transition-colors"
            >
              {t("setup.done.goToDashboard")}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
