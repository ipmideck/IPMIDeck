import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { del, get, post, put } from "@/api/client";
import { InlineConfirm } from "@/components/common/InlineConfirm";
import { Switch } from "@/components/common/Switch";
import { useServerStore } from "@/stores/server-store";
import { useSettings } from "./SettingsContext";
import {
  FieldGroup,
  SettingRow,
  choiceClass,
  dangerOutlineBtnClass,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from "./primitives";

const URL = "/api/notifications/telegram";
const KINDS = ["temperature", "sensors", "connection", "fans", "events", "power"] as const;

/** What the server knows. The token itself never comes back: `configured` says there is one. */
interface TelegramState {
  configured: boolean;
  enabled: boolean;
  bot: string;
  chat_id: string;
  chat_name: string;
  kinds: Record<(typeof KINDS)[number], boolean>;
  warnings: boolean;
  /** null is every server, those added later included. */
  servers: string[] | null;
  /** Why the last message did not go through, already translated. */
  error: string | null;
}
type Answer<T = object> = T & { success: boolean; error?: string | null };
interface Chat {
  id: string;
  name: string;
  username?: string;
}

/** A link to someone on Telegram. Its text comes from the translation. */
function TelegramLink({ to, children }: { to: string; children?: ReactNode }) {
  return (
    <a href={`https://t.me/${to}`} target="_blank" rel="noreferrer" className="font-medium text-link hover:underline">
      {children}
    </a>
  );
}

/** Telegram notifications: the bot, the chat it writes to, and what is worth a message. */
export function TelegramSettings() {
  const { t } = useTranslation();
  const { online, offlineTip } = useSettings();
  const servers = useServerStore((s) => s.servers);
  const [state, setState] = useState<TelegramState | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [changing, setChanging] = useState<"token" | "chat" | "remove" | null>(null);
  const [token, setToken] = useState("");
  const [chatId, setChatId] = useState("");
  const [chats, setChats] = useState<Chat[]>([]);

  const load = useCallback(async () => {
    setLoadFailed(false);
    try {
      setState(await get<TelegramState>(URL));
    } catch {
      setLoadFailed(true);
    }
  }, []);
  useEffect(() => void load(), [load]);

  /** Runs one request at a time and says why it failed. Returns the answer when it did not. */
  async function ask<T>(request: () => Promise<Answer<T>>): Promise<Answer<T> | null> {
    setBusy(true);
    try {
      const answer = await request();
      if (answer.success) return answer;
      toast.error(answer.error || t("settings.telegram.requestFailed"));
    } catch {
      toast.error(t("settings.telegram.requestFailed"));
    } finally {
      setBusy(false);
    }
    return null;
  }

  async function save(changes: Partial<Omit<TelegramState, "kinds">> & { token?: string; kinds?: object }) {
    const time_zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const answer = await ask(() => put<Answer<TelegramState>>(URL, { ...changes, time_zone }));
    if (answer) setState(answer);
    return answer !== null;
  }

  async function saveToken() {
    if (!(await save({ token }))) return;
    setToken("");
    setChanging(null);
  }

  async function saveChat(chat: Chat) {
    if (!(await save({ chat_id: chat.id, chat_name: chat.name }))) return;
    setChats([]);
    setChatId("");
    setChanging(null);
  }

  async function findChat() {
    const answer = await ask(() => post<Answer<{ chats: Chat[] }>>(`${URL}/chats`));
    // Even one alone is only offered: whoever finds the bot can write to it.
    if (answer) setChats(answer.chats);
  }

  async function test() {
    if (await ask(() => post<Answer>(`${URL}/test`))) toast.success(t("settings.telegram.testSent"));
    void load();
  }

  async function remove() {
    const answer = await ask(() => del<Answer<TelegramState>>(URL));
    if (!answer) return;
    setState(answer);
    setChanging(null);
  }

  const off = busy || !online;
  const cancel = (
    <button type="button" className={secondaryBtnClass} onClick={() => setChanging(null)}>
      {t("common.cancel")}
    </button>
  );

  function body(s: TelegramState) {
    if (!s.configured || changing === "token") {
      return (
        <form
          className="max-w-xl"
          onSubmit={(e) => {
            e.preventDefault();
            void saveToken();
          }}
        >
          <label htmlFor="telegram-token" className="block text-sm font-medium text-foreground">
            {t("settings.telegram.token")}
          </label>
          <p id="telegram-token-hint" className="mt-0.5 text-xs text-muted-foreground">
            <Trans i18nKey="settings.telegram.tokenHint" components={{ a: <TelegramLink to="BotFather" /> }} />
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <input
              id="telegram-token"
              type="password"
              autoComplete="off"
              spellCheck={false}
              aria-describedby="telegram-token-hint"
              className={`${inputClass} min-w-0 flex-1 basis-60`}
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <button type="submit" className={primaryBtnClass} disabled={off || !token.trim()} title={offlineTip}>
              {t("common.save")}
            </button>
            {s.configured && cancel}
          </div>
        </form>
      );
    }

    if (!s.chat_id || changing === "chat") {
      return (
        <div className="max-w-xl">
          <p className="text-sm font-medium text-foreground">{t("settings.telegram.chat")}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            <Trans
              i18nKey="settings.telegram.chatHint"
              values={{ bot: s.bot }}
              components={{ a: <TelegramLink to={s.bot} /> }}
            />
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={primaryBtnClass} disabled={off} title={offlineTip} onClick={findChat}>
              {t("settings.telegram.findChat")}
            </button>
            <button type="button" className={secondaryBtnClass} onClick={() => setChanging("token")}>
              {t("settings.telegram.changeToken")}
            </button>
            {s.chat_id && cancel}
          </div>
          {chats.length > 0 && (
            <div className="mt-4" role="group" aria-labelledby="telegram-which-chat">
              <p id="telegram-which-chat" className="mb-2 text-sm text-foreground">
                {t("settings.telegram.whichChat")}
              </p>
              <div className="flex flex-wrap gap-2">
                {chats.map((chat) => (
                  <button
                    key={chat.id}
                    type="button"
                    className={choiceClass(false)}
                    disabled={off}
                    onClick={() => void saveChat(chat)}
                  >
                    {chat.name}{" "}
                    <span className="font-normal text-muted-foreground">
                      {chat.username ? `@${chat.username}` : chat.id}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <form
            className="mt-4"
            onSubmit={(e) => {
              e.preventDefault();
              void saveChat({ id: chatId, name: "" });
            }}
          >
            <label htmlFor="telegram-chat" className="mb-1 block text-xs font-medium text-muted-foreground">
              {t("settings.telegram.chatNumber")}
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="telegram-chat"
                autoComplete="off"
                spellCheck={false}
                className={`${inputClass} min-w-0 flex-1 basis-40`}
                value={chatId}
                onChange={(e) => setChatId(e.target.value)}
              />
              <button type="submit" className={secondaryBtnClass} disabled={off || !chatId.trim()} title={offlineTip}>
                {t("common.save")}
              </button>
            </div>
          </form>
        </div>
      );
    }

    return (
      <>
        <SettingRow
          labelId="telegram-enabled"
          label={t("settings.telegram.enabled")}
          hint={t("settings.telegram.destination", { bot: s.bot, chat: s.chat_name || s.chat_id })}
        >
          <Switch
            checked={s.enabled}
            aria-labelledby="telegram-enabled"
            disabled={off}
            title={offlineTip}
            onClick={() => void save({ enabled: !s.enabled })}
          />
        </SettingRow>

        {changing === "remove" ? (
          <InlineConfirm
            className="mt-4 max-w-xl"
            confirmLabel={t("settings.telegram.remove")}
            onConfirm={() => void remove()}
            onCancel={() => setChanging(null)}
            disabled={off}
          >
            {t("settings.telegram.removeConfirm")}
          </InlineConfirm>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={secondaryBtnClass} disabled={off} title={offlineTip} onClick={test}>
              {t("settings.telegram.test")}
            </button>
            <button type="button" className={secondaryBtnClass} onClick={() => setChanging("chat")}>
              {t("settings.telegram.changeChat")}
            </button>
            <button type="button" className={secondaryBtnClass} onClick={() => setChanging("token")}>
              {t("settings.telegram.changeToken")}
            </button>
            <button type="button" className={dangerOutlineBtnClass} onClick={() => setChanging("remove")}>
              {t("settings.telegram.remove")}
            </button>
          </div>
        )}

        <h3 className="mb-3 mt-8 text-sm font-semibold text-foreground">{t("settings.telegram.what")}</h3>
        <div className="space-y-4">
          {KINDS.map((kind) => (
            <SettingRow
              key={kind}
              labelId={`telegram-${kind}`}
              label={t(`settings.telegram.kinds.${kind}`)}
            >
              <Switch
                checked={s.kinds[kind]}
                aria-labelledby={`telegram-${kind}`}
                disabled={off}
                title={offlineTip}
                onClick={() => void save({ kinds: { [kind]: !s.kinds[kind] } })}
              />
            </SettingRow>
          ))}
          <SettingRow labelId="telegram-warnings" label={t("settings.telegram.warnings")}>
            <Switch
              checked={s.warnings}
              aria-labelledby="telegram-warnings"
              disabled={off}
              title={offlineTip}
              onClick={() => void save({ warnings: !s.warnings })}
            />
          </SettingRow>
        </div>

        <h3 className="mb-3 mt-8 text-sm font-semibold text-foreground">{t("settings.telegram.servers")}</h3>
        <div className="space-y-4">
          <SettingRow labelId="telegram-all-servers" label={t("settings.telegram.allServers")}>
            <Switch
              checked={s.servers === null}
              aria-labelledby="telegram-all-servers"
              disabled={off}
              title={offlineTip}
              onClick={() => void save({ servers: s.servers === null ? servers.map((x) => x.id) : null })}
            />
          </SettingRow>
          {s.servers !== null &&
            servers.map(({ id, name }) => {
              const chosen = s.servers!.includes(id);
              return (
                <SettingRow key={id} labelId={`telegram-server-${id}`} label={name}>
                  <Switch
                    checked={chosen}
                    aria-labelledby={`telegram-server-${id}`}
                    disabled={off}
                    title={offlineTip}
                    onClick={() =>
                      void save({
                        servers: servers
                          .map((x) => x.id)
                          .filter((x) => (x === id ? !chosen : s.servers!.includes(x))),
                      })
                    }
                  />
                </SettingRow>
              );
            })}
        </div>
      </>
    );
  }

  return (
    <FieldGroup
      title="Telegram"
      description={t("settings.telegram.description")}
    >
      {state?.error && (
        <p role="status" className="mb-5 flex max-w-xl items-start gap-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t("settings.telegram.lastFailed", { reason: state.error })}</span>
        </p>
      )}
      {state && body(state)}
      {loadFailed && !state && (
        <button type="button" className={secondaryBtnClass} onClick={() => void load()}>
          {t("common.retry")}
        </button>
      )}
    </FieldGroup>
  );
}
