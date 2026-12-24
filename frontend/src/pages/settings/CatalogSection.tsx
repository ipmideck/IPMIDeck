import { lazy, Suspense, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { SectionPanel } from "./primitives";

const ModelCatalog = lazy(() => import("@/modules/rack/ModelCatalog"));

/** The servers drawn in 3D so far, in a rack of their own. */
export function CatalogSection({ headingRef }: { headingRef: React.Ref<HTMLHeadingElement> }) {
  const { t } = useTranslation();
  // In the address, so that Back closes a model and a link opens one.
  const [params, setParams] = useSearchParams();
  const open = useCallback((model: string | null) => setParams(model ? { model } : {}), [setParams]);
  return (
    <SectionPanel
      headingId="settings-panel-heading"
      ref={headingRef}
      title={t("settings.sections.catalog")}
      description={t("settings.sections.catalogDescription")}
      className="flex min-h-0 flex-1 flex-col"
    >
      <Suspense fallback={<p role="status" className="py-10 text-center text-sm text-muted-foreground">{t("rack.preparing")}</p>}>
        <ModelCatalog openId={params.get("model")} onOpen={open} />
      </Suspense>
    </SectionPanel>
  );
}
