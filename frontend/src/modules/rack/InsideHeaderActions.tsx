import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { ExternalLink, RectangleHorizontal, RectangleVertical } from "lucide-react";
import { HEADER_ICON_BUTTON } from "@/lib/utils";
import type { InsideView } from "@/modules/rack/insidePlaces";

export const insideAddress = (serverId: string) => `/servers?view=rack&server=${serverId}`;

/** Lays the server down or stands it up, and opens it in the rack, where it turns and its fans can be set. */
export function InsideHeaderActions({ serverId, view, onViewChange }: {
  serverId: string;
  view: InsideView;
  onViewChange?: (view: InsideView) => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lying = view === "horizontal";
  const Turned = lying ? RectangleVertical : RectangleHorizontal;
  const turn = t(lying ? "widget.showVertical" : "widget.showHorizontal");
  return (
    <>
      {onViewChange && (
        <button
          type="button"
          aria-label={turn}
          title={turn}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => onViewChange(lying ? "vertical" : "horizontal")}
          className={HEADER_ICON_BUTTON}
        >
          <Turned className="h-4 w-4" />
        </button>
      )}
      <button
        type="button"
        aria-label={t("widget.openInRack")}
        title={t("widget.openInRack")}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={() => navigate(insideAddress(serverId))}
        className={HEADER_ICON_BUTTON}
      >
        <ExternalLink className="h-4 w-4" />
      </button>
    </>
  );
}

/** The room the picture will take. */
export function InsideLoading() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="aspect-[1.5] h-full max-w-full animate-pulse rounded-md bg-muted motion-reduce:animate-none" aria-hidden="true" />
    </div>
  );
}
