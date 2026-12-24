import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { VENDORS } from "@/lib/vendors";
import type { ModelSpec } from "@/modules/rack/engine/model.js";
import type { ModelPick } from "@/modules/rack/models";

const TOWER = 5;
const HEIGHTS = [1, 2, 3, 4, TOWER];
/** Not the id of a drawing: those have no such character. */
const OTHER = "?";

export const modelName = ({ name, version }: ModelSpec) => [name, version].filter(Boolean).join(", ");

/** The servers that have a drawing. They are heavy, so they come after the rest of the page. */
function useModels(): ModelSpec[] | null {
  const [models, setModels] = useState<ModelSpec[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    import("@/modules/rack/models")
      .then(({ MODELS }) => !cancelled && setModels(MODELS))
      .catch(() => { /* the two other answers still work */ });
    return () => {
      cancelled = true;
    };
  }, []);
  return models;
}

/** Which server it is: one of those drawn in 3D, or the type and name of another. */
export function ModelFields({ pick, onPick, automatic, lateName = false, inputClass, labelClass, children }: {
  /** Null: recognised by its name. */
  pick: ModelPick | null;
  /** The vendor comes along with a server that has a drawing. */
  onPick: (pick: ModelPick | null, vendor?: string) => void;
  /** What "automatic" stands for right now. */
  automatic?: string;
  /** Hands over the name once it is written, not at every letter. */
  lateName?: boolean;
  inputClass: string;
  labelClass: string;
  /** Goes between the model and the details of a server that has no drawing. */
  children?: React.ReactNode;
}) {
  const { t } = useTranslation();
  const models = useModels();
  const own = pick !== null && typeof pick === "object" ? pick : null;
  const drawn = typeof pick === "string" && (!models || models.some((m) => m.id === pick)) ? pick : "";

  const choose = (value: string) => {
    if (value === OTHER) onPick({ name: "", units: 2 });
    else onPick(value || null, models?.find((m) => m.id === value)?.vendor);
  };
  const rename = (name: string) => own && name.trim() !== own.name && onPick({ ...own, name: name.trim() });

  return (
    <>
      <label className="block">
        <span className={labelClass}>{t("rack.drawing")}</span>
        <select value={own ? OTHER : drawn} onChange={(e) => choose(e.target.value)} className={inputClass}>
          <option value="">{automatic ? `${t("rack.drawingAuto")}: ${automatic}` : t("rack.drawingRead")}</option>
          <option value={OTHER}>{t("rack.drawingOther")}</option>
          {!models && drawn && <option value={drawn}>…</option>}
          {VENDORS.map(({ value, labelKey }) => {
            const theirs = models?.filter((m) => m.vendor === value) ?? [];
            return theirs.length > 0 && (
              <optgroup key={value} label={t(labelKey)}>
                {theirs.map((m) => <option key={m.id} value={m.id}>{modelName(m)}</option>)}
              </optgroup>
            );
          })}
        </select>
      </label>
      {children}
      {own && (
        <>
          <label className="block">
            <span className={labelClass}>{t("rack.serverType")}</span>
            <select
              value={own.units}
              onChange={(e) => onPick({ ...own, units: Number(e.target.value) })}
              className={inputClass}
            >
              {HEIGHTS.map((units) => (
                <option key={units} value={units}>{units === TOWER ? t("rack.tower") : `${units}U`}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>{t("rack.modelName")}</span>
            <input
              defaultValue={own.name}
              maxLength={64}
              placeholder="PowerEdge T440"
              onChange={lateName ? undefined : (e) => rename(e.target.value)}
              onBlur={lateName ? (e) => rename(e.target.value) : undefined}
              onKeyDown={lateName ? (e) => e.key === "Enter" && e.currentTarget.blur() : undefined}
              autoComplete="off"
              className={inputClass}
            />
          </label>
        </>
      )}
    </>
  );
}
