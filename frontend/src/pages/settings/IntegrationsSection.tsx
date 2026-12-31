import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { del, get, post, put } from "@/api/client";
import { CommandLine } from "@/components/CommandLine";
import { InlineConfirm } from "@/components/common/InlineConfirm";
import { Segmented } from "@/components/common/Segmented";
import { Switch } from "@/components/common/Switch";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useDateTimeFormat } from "@/stores/display-prefs-store";
import { useServerStore, type Server } from "@/stores/server-store";
import { useSettings } from "./SettingsContext";
import {
  FieldGroup,
  SectionPanel,
  SettingGroup,
  SettingRow,
  dangerOutlineBtnClass,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from "./primitives";

const URL = "/api/integrations";
const PERMISSIONS = ["power_on", "power_off", "fans"] as const;
const YOUR_KEY = "YOUR_KEY";

type Permission = (typeof PERMISSIONS)[number];
/** What a key may do. `servers`: null is every server, those added later included. */
interface KeyChoices {
  name: string;
  allow: Permission[];
  servers: string[] | null;
}
interface ApiKey extends KeyChoices {
  id: string;
  last_used_at: string | null;
}
interface State {
  enabled: boolean;
  keys: ApiKey[];
  log: {
    id: number;
    key_name: string;
    server_name: string;
    /** A power command, or "fans" and the profile that was asked for. */
    action: string;
    outcome: "done" | "denied" | "failed";
    timestamp: string;
  }[];
  /** `lan` and `tailscale` are null when IPMIDeck cannot tell them, as inside a container. */
  addresses: { port: number; https: boolean; lan: string | null; tailscale: string | null };
}

/** Making a key, or changing what one may do. */
function KeyForm({ start, busy, onSave, onCancel }: {
  start: KeyChoices;
  busy: boolean;
  onSave: (key: KeyChoices) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const servers = useServerStore((s) => s.servers);
  const [key, setKey] = useState(start);
  const flip = <T,>(list: T[], one: T) => (list.includes(one) ? list.filter((x) => x !== one) : [...list, one]);

  return (
    <form
      className="max-w-xl"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(key);
      }}
    >
      <label htmlFor="key-name" className="mb-1 block text-sm font-medium text-foreground">
        {t("settings.integrations.name")}
      </label>
      <input
        id="key-name"
        autoFocus
        autoComplete="off"
        maxLength={64}
        placeholder="Home Assistant"
        className={inputClass}
        value={key.name}
        onChange={(e) => setKey({ ...key, name: e.target.value })}
      />

      <SettingGroup title={t("settings.integrations.may")}>
        {PERMISSIONS.map((permission) => (
          <SettingRow key={permission} labelId={`key-${permission}`} label={t(`settings.integrations.allow.${permission}`)}>
            <Switch
              checked={key.allow.includes(permission)}
              aria-labelledby={`key-${permission}`}
              onClick={() => setKey({ ...key, allow: flip(key.allow, permission) })}
            />
          </SettingRow>
        ))}
      </SettingGroup>

      <SettingGroup title={t("settings.telegram.servers")}>
        <SettingRow labelId="key-all-servers" label={t("settings.telegram.allServers")}>
          <Switch
            checked={key.servers === null}
            aria-labelledby="key-all-servers"
            onClick={() => setKey({ ...key, servers: key.servers === null ? servers.map((s) => s.id) : null })}
          />
        </SettingRow>
        {key.servers !== null &&
          servers.map(({ id, name }) => (
            <SettingRow key={id} nested labelId={`key-server-${id}`} label={name}>
              <Switch
                checked={key.servers!.includes(id)}
                aria-labelledby={`key-server-${id}`}
                onClick={() => setKey({ ...key, servers: flip(key.servers!, id) })}
              />
            </SettingRow>
          ))}
      </SettingGroup>

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="submit" className={primaryBtnClass} disabled={busy || !key.name.trim()}>
          {t("common.save")}
        </button>
        <button type="button" className={secondaryBtnClass} onClick={onCancel}>
          {t("common.cancel")}
        </button>
      </div>
    </form>
  );
}

/** Home Assistant's configuration for one server: its sensors and, if the key allows it, a switch. */
function homeAssistant(address: string, secret: string, server: Server | undefined, power: boolean): string {
  const at = `${address}/api/v1/servers/${server?.id ?? "SERVER"}`;
  const name = server?.name ?? "Server";
  const ssl = address.startsWith("https") ? "\n    verify_ssl: false" : "";
  const sensor = (what: string, value: string, kind: string, unit: string) => `
      - name: ${JSON.stringify(`${name} ${what}`)}
        value_template: "{{ ${value} }}"
        availability: "{{ value_json.reachable }}"
        device_class: ${kind}
        unit_of_measurement: "${unit}"`;
  const sensors = `rest:
  - resource: ${at}
    headers:
      Authorization: Bearer ${secret}${ssl}
    sensor:${sensor("temperature", "value_json.hottest.celsius", "temperature", "°C")}${sensor("power", "value_json.watts", "power", "W")}`;
  if (!power) return sensors;
  return `${sensors}
switch:
  - platform: rest
    name: ${JSON.stringify(name)}
    resource: ${at}/power
    state_resource: ${at}
    headers:
      Authorization: Bearer ${secret}
      Content-Type: application/json${ssl}
    body_on: '{"action": "on"}'
    body_off: '{"action": "shutdown"}'
    is_on_template: "{{ value_json.power == 'on' }}"`;
}

type Target = "claude" | "mcp" | "home" | "script";

/** The lines to paste in the other system, with the new key in them while it can still be read. */
function Connect({ state, made }: { state: State; made: (KeyChoices & { secret: string }) | null }) {
  const { t } = useTranslation();
  const servers = useServerStore((s) => s.servers);
  const [target, setTarget] = useState<Target>("claude");
  const [chosen, setChosen] = useState("");

  const { port, https, lan, tailscale } = state.addresses;
  const { hostname, origin } = window.location;
  const at = (host: string) => `${https ? "https" : "http"}://${host}:${port}`;
  const places = [
    ...(lan ? [{ value: at(lan), label: t("settings.integrations.lan") }] : []),
    ...(tailscale ? [{ value: at(tailscale), label: "Tailscale" }] : []),
  ];
  // The address this page was opened at works too, unless it only means "this computer".
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(hostname);
  if (places.length === 0 || (!local && hostname !== lan && hostname !== tailscale)) {
    places.unshift({ value: origin, label: hostname });
  }
  const address = places.find((p) => p.value === chosen)?.value ?? places[0].value;

  const secret = made?.secret ?? YOUR_KEY;
  const reached = servers.find((s) => !made?.servers || made.servers.includes(s.id));
  const power = (made ? [made] : state.keys).some((k) => k.allow.some((p) => p !== "fans"));
  const bearer = `Authorization: Bearer ${secret}`;
  const lines: Record<Target, string> = {
    claude: `claude mcp add --transport http ipmideck ${address}/mcp --header "${bearer}"`,
    mcp: JSON.stringify(
      { mcpServers: { ipmideck: { type: "http", url: `${address}/mcp`, headers: { Authorization: `Bearer ${secret}` } } } },
      null,
      2,
    ),
    home: homeAssistant(address, secret, reached, power),
    script: `curl -H "${bearer}" ${address}/api/v1/servers`,
  };

  return (
    <div className="max-w-2xl space-y-4">
      {places.length > 1 && (
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-foreground">{t("settings.integrations.address")}</legend>
          <Segmented options={places} value={address} onChange={setChosen} />
        </fieldset>
      )}
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-foreground">{t("settings.integrations.system")}</legend>
        <Segmented<Target>
          options={[
            { value: "claude", label: "Claude Code" },
            { value: "mcp", label: t("settings.integrations.otherMcp") },
            { value: "home", label: "Home Assistant" },
            { value: "script", label: t("settings.integrations.script") },
          ]}
          value={target}
          onChange={setTarget}
        />
      </fieldset>
      <div>
        <CommandLine command={lines[target]} />
        {!made && (
          <p className="mt-2 text-xs text-muted-foreground">
            {t("settings.integrations.putYourKey", { word: YOUR_KEY })}
          </p>
        )}
      </div>
    </div>
  );
}

/** The keys other systems use to read the servers and, when allowed, to command them. */
export function IntegrationsSection({ headingRef }: { headingRef: React.Ref<HTMLHeadingElement> }) {
  const { t } = useTranslation();
  const { online, offlineTip } = useSettings();
  const { formatDateTime } = useDateTimeFormat();
  const servers = useServerStore((s) => s.servers);
  // Without the login anybody who opens this page could leave with a key: none is made.
  const loginOn = useAuthStore((s) => s.authEnabled);
  const [state, setState] = useState<State | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  /** The key in the form, by id. "" is a new one. */
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [made, setMade] = useState<(KeyChoices & { secret: string }) | null>(null);
  const madeRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setLoadFailed(false);
    try {
      setState(await get<State>(URL));
    } catch {
      setLoadFailed(true);
    }
  }, []);
  useEffect(() => void load(), [load]);
  useEffect(() => {
    if (made) madeRef.current?.focus();
  }, [made]);

  /** Every answer holds the new state. Null when there was none. */
  async function ask<T extends State>(request: () => Promise<T>): Promise<T | null> {
    setBusy(true);
    try {
      const answer = await request();
      setState(answer);
      return answer;
    } catch (e) {
      const needsLogin = !loginOn && String(e).includes(" 409");
      toast.error(t(needsLogin ? "settings.integrations.needsLogin" : "settings.telegram.requestFailed"));
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function save(key: KeyChoices) {
    const choices = { name: key.name, allow: key.allow, servers: key.servers };
    if (editing) {
      if (!(await ask(() => put<State>(`${URL}/keys/${editing}`, choices)))) return;
    } else {
      const answer = await ask(() => post<State & { secret: string }>(`${URL}/keys`, choices));
      if (!answer) return;
      setMade({ ...choices, secret: answer.secret });
    }
    setEditing(null);
  }

  async function remove(id: string) {
    if (!(await ask(() => del<State>(`${URL}/keys/${id}`)))) return;
    setDeleting(null);
    setMade(null);
  }

  const off = busy || !online;
  const nameOf = (id: string) => servers.find((s) => s.id === id)?.name;

  function row(key: ApiKey) {
    const can = ["read", ...PERMISSIONS.filter((p) => key.allow.includes(p))];
    const where = key.servers === null
      ? t("settings.telegram.allServers")
      : key.servers.map(nameOf).filter(Boolean).join(", ") || t("settings.integrations.noServer");
    if (deleting === key.id) {
      return (
        <InlineConfirm
          confirmLabel={t("common.delete")}
          onConfirm={() => void remove(key.id)}
          onCancel={() => setDeleting(null)}
          disabled={off}
        >
          {t("settings.integrations.deleteConfirm", { name: key.name })}
        </InlineConfirm>
      );
    }
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-60">
          <p className="truncate text-sm font-medium text-foreground">{key.name}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {can.map((p) => t(`settings.integrations.can.${p}`)).join(", ")} · {where}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {key.last_used_at
              ? t("settings.integrations.lastUsed", { when: formatDateTime(key.last_used_at, { seconds: false }) })
              : t("settings.integrations.neverUsed")}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className={secondaryBtnClass} disabled={off} title={offlineTip} onClick={() => setEditing(key.id)}>
            {t("common.edit")}
          </button>
          <button type="button" className={dangerOutlineBtnClass} disabled={off} title={offlineTip} onClick={() => setDeleting(key.id)}>
            {t("common.delete")}
          </button>
        </div>
      </div>
    );
  }

  function body(s: State) {
    const form = (start: KeyChoices) => (
      <KeyForm start={start} busy={off} onSave={(key) => void save(key)} onCancel={() => setEditing(null)} />
    );
    // Seen from the browser: a container may be published on another port than its own.
    const port = window.location.port || s.addresses.port;
    return (
      <>
        <FieldGroup
          title={t("settings.integrations.keys")}
          action={editing === null && loginOn && (
            <button type="button" className={primaryBtnClass} disabled={off} title={offlineTip} onClick={() => setEditing("")}>
              {t("settings.integrations.newKey")}
            </button>
          )}
        >
          {made && (
            <div
              ref={madeRef}
              tabIndex={-1}
              role="status"
              className="mb-5 max-w-2xl rounded-md border border-success/40 bg-success/5 p-3 outline-none"
            >
              <p className="text-sm text-foreground">{t("settings.integrations.secret", { name: made.name })}</p>
              <CommandLine command={made.secret} />
            </div>
          )}
          {!loginOn && (
            <p className={cn("max-w-[60ch] text-sm text-foreground", s.keys.length > 0 && "mb-4")}>
              {t("settings.integrations.needsLogin")}{" "}
              <Link to="/settings/security" className="font-medium underline underline-offset-2 hover:no-underline">
                {t("settings.sections.security")}
              </Link>
            </p>
          )}
          {editing === "" && form({ name: "", allow: [], servers: null })}
          {s.keys.length > 0 ? (
            <ul className={cn("divide-y divide-border/60", editing === "" && "mt-6 border-t border-border/60")}>
              {s.keys.map((key) => (
                <li key={key.id} className="py-4 first:pt-0 last:pb-0">
                  {editing === key.id ? form(key) : row(key)}
                </li>
              ))}
            </ul>
          ) : (
            editing === null && loginOn && (
              <p className="max-w-[60ch] text-sm text-muted-foreground">{t("settings.integrations.noKeys")}</p>
            )
          )}
        </FieldGroup>

        {s.keys.length > 0 && (
          <FieldGroup title={t("settings.integrations.connect")}>
            <Connect state={s} made={made} />
          </FieldGroup>
        )}

        <FieldGroup title={t("settings.integrations.outside")} description={t("settings.integrations.outsideHint")}>
          <div className="max-w-2xl text-sm text-foreground">
            {s.addresses.tailscale && (
              <p className="mb-3">{t("settings.integrations.tailscaleOn", { address: s.addresses.tailscale })}</p>
            )}
            <p>{t("settings.integrations.tailscaleServe")}</p>
            <CommandLine command={`tailscale serve --bg ${s.addresses.https ? "https+insecure" : "http"}://127.0.0.1:${port}`} />
          </div>
        </FieldGroup>

        {s.log.length > 0 && (
          <FieldGroup title={t("settings.integrations.log")}>
            <ul className="divide-y divide-border/60">
              {s.log.map((line) => {
                const [what, ...words] = line.action.split(" ");
                const profile = words.join(" ");
                const did = profile.toLowerCase() === "automatic" ? "auto" : what;
                return (
                  <li key={line.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5 text-sm first:pt-0 last:pb-0">
                    <span className="min-w-0 text-foreground">
                      <span className="font-medium">{line.server_name}</span>{" "}
                      {t(`settings.integrations.did.${did}`, { profile })}
                      {line.outcome !== "done" && (
                        <span className="text-danger"> · {t(`settings.integrations.outcome.${line.outcome}`)}</span>
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {line.key_name} · {formatDateTime(line.timestamp, { seconds: false })}
                    </span>
                  </li>
                );
              })}
            </ul>
          </FieldGroup>
        )}
      </>
    );
  }

  return (
    <SectionPanel
      ref={headingRef}
      headingId="settings-panel-heading"
      title={t("settings.sections.integrations")}
      description={t("settings.sections.integrationsDescription")}
    >
      <FieldGroup>
        {loadFailed && !state ? (
          <button type="button" className={secondaryBtnClass} onClick={() => void load()}>
            {t("common.retry")}
          </button>
        ) : (
          <SettingRow
            labelId="integrations-enabled"
            label={t("settings.integrations.enabled")}
            hint={t("settings.integrations.enabledHint")}
          >
            <Switch
              checked={!!state?.enabled}
              aria-labelledby="integrations-enabled"
              disabled={off || !state}
              title={offlineTip}
              onClick={() => void ask(() => put<State>(URL, { enabled: !state?.enabled }))}
            />
          </SettingRow>
        )}
      </FieldGroup>
      {state?.enabled && body(state)}
    </SectionPanel>
  );
}
