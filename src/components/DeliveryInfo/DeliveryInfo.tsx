import type { RefObject } from "react";
import { useTranslation } from "react-i18next";
import css from "./DeliveryInfo.module.css";

interface DeliveryInfoProps {
  onBackToCatalog: () => void;
  sectionRef?: RefObject<HTMLElement | null>;
}

export default function DeliveryInfo({
  onBackToCatalog,
  sectionRef,
}: DeliveryInfoProps) {
  const { t } = useTranslation();

  const requiredItems = t("deliveryPage.requiredInfo", {
    returnObjects: true,
  });

  return (
    <section
      ref={sectionRef}
      className={css.deliverySection}
      aria-labelledby="delivery-heading"
    >
      <div className={css.deliveryCard}>
        <h2 id="delivery-heading" className={css.title}>
          {t("deliveryPage.title")}
        </h2>

        <p className={css.subtitle}>{t("deliveryPage.subtitle")}</p>
        <p className={css.disclaimer}>{t("deliveryPage.disclaimer")}</p>

        <div className={css.highlightBox}>
          <p className={css.updateNotice}>{t("deliveryPage.updateNotice")}</p>
          <p className={css.polandLocation}>
            {t("deliveryPage.polandLocation")}
          </p>
        </div>

        <p>{t("deliveryPage.assortmentNote")}</p>
        <p>{t("deliveryPage.polandShipping")}</p>
        <p>{t("deliveryPage.ukraineShipping")}</p>
        <p>{t("deliveryPage.novaPoshtaNote")}</p>

        <h3 className={css.sectionHeading}>
          {t("deliveryPage.worldwideTitle")}
        </h3>
        <p>{t("deliveryPage.worldwideShipping")}</p>
        <p>{t("deliveryPage.paymentAndTime")}</p>

        <p className={css.listIntro}>{t("deliveryPage.requiredInfoTitle")}</p>
        <ul className={css.requiredList}>
          {Array.isArray(requiredItems) &&
            requiredItems.map((item, idx) => <li key={idx}>{String(item)}</li>)}
        </ul>

        <p>{t("deliveryPage.trackingNote")}</p>
        <p>{t("deliveryPage.smsNote")}</p>
        <p>{t("deliveryPage.fragileNote")}</p>
        <p>{t("deliveryPage.calculatorNote")}</p>
        <p className={css.payerNote}>{t("deliveryPage.payerNote")}</p>

        <div className={css.actions}>
          <button
            type="button"
            className={css.backBtn}
            onClick={onBackToCatalog}
          >
            ← {t("nav.toHome")}
          </button>
        </div>
      </div>
    </section>
  );
}
