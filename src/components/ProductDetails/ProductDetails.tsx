import type { RefObject } from "react";
import { useTranslation } from "react-i18next";
import type { CatalogItem, ProductCategory } from "../../data/products";
import { ITEM_TRANSLATIONS } from "../../data/itemTranslations";
import { formatPriceFromUah, type ExchangeRates } from "../../utils/currency";
import css from "./ProductDetails.module.css";
import { getItemImage } from "../../data/productImages";

interface ProductDetailsProps {
  item: CatalogItem;
  category: ProductCategory;
  quantity: number;
  rates: ExchangeRates;
  outOfStock: boolean;
  sectionRef?: RefObject<HTMLElement | null>;
  onBackToCatalog: () => void;
  onIncrease: () => void;
  onDecrease: () => void;
}

const getLocalizedTitle = (item: CatalogItem, lang: string): string => {
  const shortLang = lang.split("-")[0];
  const tr = ITEM_TRANSLATIONS[item.id];
  if (shortLang === "ru") return tr?.ru ?? item.title;
  if (shortLang === "pl") return tr?.pl ?? item.title;
  if (shortLang === "en") return tr?.en ?? item.title;
  return item.title;
};

export default function ProductDetails({
  item,
  category,
  quantity,
  rates,
  outOfStock,
  sectionRef,
  onBackToCatalog,
  onIncrease,
  onDecrease,
}: ProductDetailsProps) {
  const { t, i18n } = useTranslation();
  const activeLang = i18n.resolvedLanguage ?? i18n.language;

  const title = getLocalizedTitle(item, activeLang);
  const imageSrc = getItemImage(item, category);
  const description =
    item.description ??
    category.description ??
    t(`products.${category.key}.description`, {
      defaultValue: t(`products.${category.key}.title`, {
        defaultValue: category.title,
      }),
    });

  const isTrulyOutOfStock = item.stock <= 0;
  const isMaxInCart = item.stock > 0 && (outOfStock || quantity >= item.stock);

  return (
    <section
      ref={sectionRef}
      className={css.productSection}
      aria-labelledby="product-details-title"
    >
      <div className={css.productCard}>
        <div className={css.mediaBox}>
          <img
            src={imageSrc}
            alt={title}
            className={css.productImage}
            loading="eager"
            decoding="async"
          />
        </div>

        <div className={css.detailsBox}>
          <span className={css.sku}>SKU: {item.sku}</span>
          <h2 id="product-details-title" className={css.title}>
            {title}
          </h2>

          <p className={css.price}>
            {formatPriceFromUah(item.price, activeLang, rates)}
          </p>

          <p className={css.stock}>
            {t("inStockLabel", { count: item.stock })}
          </p>

          <p className={css.description}>{description}</p>

          <div className={css.controlsRow}>
            <div className={css.qtyControls}>
              <button
                type="button"
                className={css.qtyBtn}
                onClick={onDecrease}
                disabled={quantity <= 0}
                aria-label={t("cart.removeItem")}
              >
                −
              </button>

              <span className={css.qtyValue}>{quantity}</span>

              <button
                type="button"
                className={css.qtyBtn}
                onClick={onIncrease}
                disabled={outOfStock || quantity >= item.stock}
                aria-label={t("buy")}
              >
                +
              </button>
            </div>

            {quantity === 0 && (
              <button
                type="button"
                className={css.buyBtn}
                onClick={onIncrease}
                disabled={isTrulyOutOfStock || outOfStock}
              >
                {t("buy")}
              </button>
            )}
          </div>

          {isTrulyOutOfStock ? (
            <p className={css.outOfStockMsg} role="alert">
              {t("outOfStock")}
            </p>
          ) : isMaxInCart ? (
            <p className={css.outOfStockMsg} role="status">
              {t("allInCart", {
                defaultValue: "Wszystkie dostępne sztuki są już w koszyku",
              })}
            </p>
          ) : null}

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
      </div>
    </section>
  );
}
