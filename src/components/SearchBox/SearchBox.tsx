import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { CatalogItem, ProductCategory } from "../../data/products";
import { ITEM_TRANSLATIONS } from "../../data/itemTranslations";
import { getItemImage } from "../../data/productImages";
import { buildSearchIndex, searchCatalog } from "../../utils/catalogSearch";
import { formatPriceFromUah, type ExchangeRates } from "../../utils/currency";
import css from "./SearchBox.module.css";

interface SearchBoxProps {
  activeLang: string;
  rates: ExchangeRates;
  isDisabled?: boolean;
  onSelectProduct: (selection: {
    item: CatalogItem;
    category: ProductCategory;
  }) => void;
}

const getItemTitle = (item: CatalogItem, lang: string) => {
  const shortLang = lang.split("-")[0];
  if (shortLang === "ru") return ITEM_TRANSLATIONS[item.id]?.ru ?? item.title;
  if (shortLang === "pl") return ITEM_TRANSLATIONS[item.id]?.pl ?? item.title;
  if (shortLang === "en") return ITEM_TRANSLATIONS[item.id]?.en ?? item.title;
  return item.title;
};

export default function SearchBox({
  activeLang,
  rates,
  isDisabled = false,
  onSelectProduct,
}: SearchBoxProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const searchIndex = useMemo(() => buildSearchIndex(), []);
  const searchResults = useMemo(
    () => searchCatalog(searchQuery, searchIndex, activeLang),
    [searchQuery, searchIndex, activeLang],
  );

  const hasQuery = searchQuery.trim().length > 0;
  const showDropdown = isSearchOpen && hasQuery;

  const clearAndClose = () => {
    setSearchQuery("");
    setIsSearchOpen(false);
  };

  useEffect(() => {
    if ((!isSearchOpen && !searchQuery) || isDisabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        clearAndClose();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        searchBoxRef.current &&
        !searchBoxRef.current.contains(target)
      ) {
        clearAndClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isSearchOpen, searchQuery, isDisabled]);

  return (
    <div ref={searchBoxRef} className={css.searchBox}>
      <div className={css.inputWrap}>
        <svg
          className={css.searchIcon}
          viewBox="0 0 24 24"
          width="17"
          height="17"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>

        <input
          type="search"
          value={searchQuery}
          onFocus={() => setIsSearchOpen(true)}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setIsSearchOpen(true);
          }}
          placeholder={t("searchPlaceholder", {
            defaultValue: "Пошук за назвою або розміром...",
          })}
          className={css.searchInput}
          aria-label={t("searchPlaceholder", {
            defaultValue: "Пошук за назвою або розміром",
          })}
        />

        {searchQuery && (
          <button
            type="button"
            className={css.searchClearBtn}
            onClick={clearAndClose}
            aria-label={t("clearSearch", { defaultValue: "Очистити пошук" })}
          >
            ×
          </button>
        )}
      </div>

      {showDropdown && (
        <>
          <div
            className={css.backdrop}
            onClick={clearAndClose}
            aria-hidden="true"
          />

          <ul className={css.searchResults} role="listbox">
            {searchResults.length === 0 ? (
              <li className={css.searchEmpty}>
                {t("searchEmpty", { defaultValue: "Нічого не знайдено" })}
              </li>
            ) : (
              searchResults.map(({ category, item }) => {
                const itemTitle = getItemTitle(item, activeLang);
                const categoryTitle = t(`products.${category.key}.title`, {
                  defaultValue: category.title,
                });

                return (
                  <li
                    key={`${category.id}-${item.id}`}
                    className={css.searchResultItem}
                    onClick={() => {
                      onSelectProduct({ item, category });
                      clearAndClose();
                    }}
                  >
                    <img
                      src={getItemImage(item, category)}
                      alt={itemTitle}
                      className={css.itemThumb}
                      loading="lazy"
                      decoding="async"
                    />

                    <div className={css.itemInfo}>
                      <span className={css.itemTitle}>{itemTitle}</span>
                      <span className={css.searchCategoryTag}>
                        {categoryTitle}
                      </span>
                    </div>

                    <span className={css.itemPrice}>
                      {formatPriceFromUah(item.price, activeLang, rates)}
                    </span>
                  </li>
                );
              })
            )}
          </ul>
        </>
      )}
    </div>
  );
}
