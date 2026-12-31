import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertTriangle, ArrowRight, ChevronDown, Pencil, Trash2 } from "lucide-react";
import { InfoTip } from "@/components/common/InfoTip";
import { InlineConfirm } from "@/components/common/InlineConfirm";
import { cn } from "@/lib/utils";
import { GroupMark } from "@/modules/fanpilot/GroupMark";
import { FIELD, GroupForm, GroupSetting } from "@/modules/fanpilot/GroupSetting";
import { settingText } from "@/modules/fanpilot/profileText";
import { BUTTON, FanTiles, Recognition } from "@/modules/rack/FanControls";
import type { Readings } from "@/modules/rack/partReadings";
import type { FanControlState } from "@/modules/rack/useFanControl";

const PRIMARY = "bg-primary text-primary-foreground hover:bg-primary/90";

function Part({ title, tip, children }: { title: string; tip?: React.ReactNode; children: React.ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="space-y-2">
      <div className="flex items-center gap-1.5">
        <h4 id={id} className="text-sm font-semibold">{title}</h4>
        {tip && <InfoTip name={title}>{tip}</InfoTip>}
      </div>
      {children}
    </section>
  );
}

/**
 * A group of fans, new or being changed: its name, its fans, what they follow. Nothing reaches the
 * server before the button at the bottom. Folded, it is one line that leaves the picture in sight.
 */
export function GroupEditor({ control, readings, online, followable, folded, onFold, footerRef }: {
  control: FanControlState;
  readings: Readings;
  online: boolean;
  /** The picture has a processor whose temperature is known: a click makes the fans follow it. */
  followable: boolean;
  /** Not given where it has its own space. */
  folded?: boolean;
  onFold: (folded: boolean) => void;
  footerRef?: React.Ref<HTMLElement>;
}) {
  const { t } = useTranslation();
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [deleting, setDeleting] = useState(false);
  const { group, together, chosen, unknown, setting, others, status, busy, heat, layout, touched } = control;
  const known = layout !== null && !unknown && !layout.detection.running;
  const coloured = control.color !== undefined && !together;
  const title = together
    ? t("rack.allFans")
    : group
      ? t("rack.editGroup", { name: group.name })
      : t("fanpilot.newGroup");

  // What was clicked to get here may be gone: the keyboard goes on from the title.
  useEffect(() => {
    if (document.activeElement === document.body) heading.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => setDeleting(false), [group?.name]);

  const cancel = (
    <button
      type="button"
      onClick={control.clear}
      className={cn(BUTTON, "shrink-0 text-muted-foreground hover:text-foreground", folded === undefined && "-mr-3")}
    >
      {t("common.cancel")}
    </button>
  );
  if (folded) {
    const fans = chosen.flatMap((c) => c.fans).join(", ");
    return (
      <div className="flex items-center gap-2 py-3 pl-4 pr-3">
        <div className="min-w-0 flex-1 text-sm">
          <h3 className="flex items-center gap-2 font-semibold">
            {coloured && <GroupMark color={control.color} />}
            <span className="truncate">{title}</span>
          </h3>
          <p className="truncate text-muted-foreground">
            {fans || t(heat.length > 0 ? "rack.pickFansFor" : "rack.pickSome", { name: heat.join(", ") })}
          </p>
        </div>
        {cancel}
        <button type="button" onClick={() => onFold(false)} className={cn(BUTTON, PRIMARY, "shrink-0")}>
          {t("common.continue")}
        </button>
      </div>
    );
  }

  const chosenFirst = (
    <p className="text-sm text-muted-foreground">
      {t(heat.length > 0 ? "rack.pickFansFor" : "rack.pickSome", { name: heat.join(", ") })}
    </p>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex shrink-0 items-center gap-2 px-4 pb-2 pt-3">
        <h3 ref={heading} tabIndex={-1} className="min-w-0 flex-1 truncate text-lg font-bold leading-tight">{title}</h3>
        {cancel}
        {folded !== undefined && (
          <button
            type="button"
            onClick={() => onFold(true)}
            aria-label={t("rack.showPicture")}
            title={t("rack.showPicture")}
            className={cn(BUTTON, "-mr-2 shrink-0 border border-border hover:bg-muted")}
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </header>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-5 pt-2">
        {coloured && (
          <div>
            <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{t("fanpilot.groupName")}</label>
            <div className="relative">
              <GroupMark color={control.color} className="absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id={id}
                type="text"
                maxLength={40}
                value={control.name}
                onChange={(e) => control.setName(e.target.value)}
                aria-invalid={control.nameTaken || undefined}
                aria-describedby={control.nameTaken ? `${id}-taken` : undefined}
                className={cn(FIELD, "w-full pl-10 font-medium", control.nameTaken && "border-danger")}
              />
            </div>
            {control.nameTaken && (
              <p id={`${id}-taken`} role="alert" className="mt-1 text-sm text-danger">{t("rack.nameTaken")}</p>
            )}
          </div>
        )}

        {/* Why one click has chosen every fan. */}
        {layout?.supported === false && !control.oneFan && (
          <p className="text-sm text-muted-foreground">{t("rack.oneSpeed")}</p>
        )}
        {control.choices.length > 1 && (
          <Part title={t("widget.titleFans")}>
            {chosen.length === 0 && chosenFirst}
            <FanTiles control={control} readings={readings} />
            {touched && (
              <button
                type="button"
                onClick={() => control.edit(touched, chosen.flatMap((c) => c.fans))}
                className={cn(BUTTON, "-ml-3 text-link hover:underline")}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                {t("rack.editGroup", { name: touched.name })}
              </button>
            )}
            {chosen.length > 0 && control.leaving.length > 0 && (
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <span className="min-w-0 break-words">{control.leaving.join(", ")}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t("rack.otherFans")}
              </p>
            )}
          </Part>
        )}

        {!known &&
          (layout ? (
            <Recognition control={control} online={online} />
          ) : (
            <p role="status" className="text-sm text-muted-foreground">{t("common.loading")}</p>
          ))}
        {known && (chosen.length > 0 || heat.length > 0 || control.separable) && (
          <Part
            title={t("rack.speed")}
            tip={
              <>
                {followable && <p>{t("rack.pickProcessor")}</p>}
                <p>{t(together && "speed" in setting ? "fanpilot.modeManualDesc" : "fanpilot.groupsSafety")}</p>
              </>
            }
          >
            <GroupForm
              key={group?.name}
              group={{ name: control.name, ...setting }}
              live={status?.current_speed_pct ?? undefined}
              usual={control.usual}
              profiles={control.profiles}
              readings={readings}
              online={online}
              onChange={control.setSetting}
            />
          </Part>
        )}
        {known && others && (
          <Part title={t("rack.otherFans")} tip={t("rack.otherFansHint")}>
            <GroupSetting
              group={{ name: t("rack.otherFans"), ...others }}
              live={undefined}
              noAuto
              profiles={control.profiles}
              readings={readings}
              online={online}
              onChange={control.setOthers}
            />
          </Part>
        )}
        {control.removable &&
          (deleting ? (
            <InlineConfirm
              confirmLabel={t(busy ? "fanpilot.applying" : "rack.deleteGroup")}
              onConfirm={() => void control.remove()}
              onCancel={() => setDeleting(false)}
              disabled={!online || busy}
            >
              {t("rack.deleteGroupConfirm", {
                name: group?.name,
                others: `${t("rack.otherFans")} (${settingText(t, control.afterRemoval, control.profiles)})`,
              })}
            </InlineConfirm>
          ) : (
            <button
              type="button"
              onClick={() => setDeleting(true)}
              className={cn(BUTTON, "-ml-3 text-muted-foreground hover:text-danger")}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {t("rack.deleteGroup")}
            </button>
          ))}
      </div>

      {known && (
        <footer ref={footerRef} className="shrink-0 space-y-2 border-t border-border p-4">
          {control.gone.map((name) => (
            <p key={name} className="flex items-start gap-1.5 text-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
              {t("rack.groupGone", { name })}
            </p>
          ))}
          {control.replaced.length > 0 && (
            <p className="text-sm text-muted-foreground">
              {t("rack.replacesSaved", { names: control.replaced.join(", ") })}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setDeleting(false);
              void control.apply();
            }}
            disabled={!online || busy || chosen.length === 0 || control.nameTaken}
            title={!online ? t("header.backendDisconnected") : undefined}
            className={cn(BUTTON, PRIMARY, "w-full font-semibold md:min-h-10")}
          >
            {t(busy && !deleting ? "fanpilot.applying" : together ? "fanpilot.apply" : group ? "rack.saveChanges" : "rack.createGroup")}
          </button>
          {coloured && control.moved && chosen.length > 0 && (
            <button
              type="button"
              onClick={control.split}
              disabled={busy}
              className={cn(BUTTON, "w-full border border-border hover:bg-muted")}
            >
              {t("rack.newInstead")}
            </button>
          )}
        </footer>
      )}
    </div>
  );
}
