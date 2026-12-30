import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CATEGORIES,
  type CatalogItem,
  type ProductCategory,
} from "../../data/products";
import { ITEM_TRANSLATIONS } from "../../data/itemTranslations";
import DeliveryInfo from "../DeliveryInfo/DeliveryInfo";
import ProductDetails from "../ProductDetails/ProductDetails";
import { buildSearchIndex, searchCatalog } from "../../utils/catalogSearch";
import css from "./MainSayt.module.css";
import { getCategoryImage, getItemImage } from "../../data/productImages";

import {
  fetchNbuRates,
  formatPriceFromUah,
  loadCachedRates,
  type ExchangeRates,
} from "../../utils/currency";

interface MainSaytProps {
  cartById: Record<string, number>;
  totalCartCount: number;
  outOfStockMsgId: string | null;
  isDrawerOpen: boolean;
  onOpenDrawer: () => void;
  onIncrease: (productOrId: { id: string }) => void;
  onDecrease: (productOrId: { id: string }) => void;
  onClearOutOfStockMsg: () => void;
}

type ActiveSection = "catalog" | "promotions" | "reviews" | "delivery";

const getItemTitle = (item: CatalogItem, lang: string) => {
  const shortLang = lang.split("-")[0];
  if (shortLang === "ru") return ITEM_TRANSLATIONS[item.id]?.ru ?? item.title;
  if (shortLang === "pl") return ITEM_TRANSLATIONS[item.id]?.pl ?? item.title;
  if (shortLang === "en") return ITEM_TRANSLATIONS[item.id]?.en ?? item.title;
  return item.title;
};

export default function MainSayt({
  cartById,
  totalCartCount,
  outOfStockMsgId,
  isDrawerOpen,
  onOpenDrawer,
  onIncrease,
  onDecrease,
  onClearOutOfStockMsg,
}: MainSaytProps) {
  const { t, i18n } = useTranslation();

  const [rates, setRates] = useState<ExchangeRates>(loadCachedRates);

  useEffect(() => {
    let cancelled = false;
    fetchNbuRates()
      .then((fresh) => {
        if (!cancelled) setRates(fresh);
      })
      .catch(() => {
        // Залишаємо кеш або запасний курс
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeLang = i18n.resolvedLanguage ?? i18n.language;

  const [selectedProduct, setSelectedProduct] = useState<{
    item: CatalogItem;
    category: ProductCategory;
  } | null>(null);

  const [activeView, setActiveView] = useState<ActiveSection>("catalog");
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const [isPastTrigger, setIsPastTrigger] = useState(false);
  const showScrollTop =
    activeView === "catalog" && !selectedProduct && isPastTrigger;

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 768px)").matches
      : false,
  );

  const firstCardRef = useRef<HTMLElement | null>(null);
  const triggerCardRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const sectionRef = useRef<HTMLElement | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const searchIndex = useMemo(() => buildSearchIndex(), []);
  const searchResults = useMemo(
    () => searchCatalog(searchQuery, searchIndex, activeLang),
    [searchQuery, searchIndex, activeLang],
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    const handleMediaChange = () => setIsMobile(mediaQuery.matches);

    handleMediaChange();
    mediaQuery.addEventListener("change", handleMediaChange);
    return () => mediaQuery.removeEventListener("change", handleMediaChange);
  }, []);

  const triggerIndex = isMobile
    ? Math.min(2, CATEGORIES.length - 1)
    : Math.min(8, CATEGORIES.length - 1);

  useEffect(() => {
    if (activeView !== "catalog" || selectedProduct) return;

    const target = triggerCardRef.current;
    if (!target || CATEGORIES.length === 0) return;

    const updateVisibility = () => {
      const rect = target.getBoundingClientRect();
      setIsPastTrigger(rect.bottom < window.innerHeight * 0.85);
    };

    const observer = new IntersectionObserver(() => updateVisibility(), {
      threshold: [0, 0.25, 0.5, 0.75, 1],
    });

    observer.observe(target);
    window.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateVisibility);
    };
  }, [activeView, selectedProduct, isMobile, triggerIndex]);

  useEffect(() => {
    const isOverlayOpen =
      activeView !== "catalog" ||
      selectedProduct !== null ||
      openCategoryId !== null ||
      isSearchOpen;

    if (!isOverlayOpen || isDrawerOpen) return;

    const closeTopOverlay = () => {
      onClearOutOfStockMsg();
      if (isSearchOpen) {
        setIsSearchOpen(false);
      } else if (selectedProduct) {
        setSelectedProduct(null);
      } else if (activeView !== "catalog") {
        setActiveView("catalog");
      } else if (openCategoryId) {
        setOpenCategoryId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeTopOverlay();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      // Клік всередині пошукового блоку не закриває дропдаун
      if (searchBoxRef.current?.contains(target)) {
        return;
      }

      if (isSearchOpen) {
        setIsSearchOpen(false);
      }

      // Не закриваємо розділи/картки при кліку на навігацію, кошик або кнопки
      if (
        target.closest("nav") ||
        target.closest("header") ||
        target.closest("button")
      ) {
        return;
      }

      if (selectedProduct) {
        if (sectionRef.current && !sectionRef.current.contains(target)) {
          onClearOutOfStockMsg();
          setSelectedProduct(null);
        }
        return;
      }

      if (activeView !== "catalog") {
        if (sectionRef.current && !sectionRef.current.contains(target)) {
          onClearOutOfStockMsg();
          setActiveView("catalog");
        }
        return;
      }

      if (openCategoryId) {
        const openCardEl = cardRefs.current[openCategoryId];
        if (openCardEl && !openCardEl.contains(target)) {
          onClearOutOfStockMsg();
          setOpenCategoryId(null);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [
    activeView,
    selectedProduct,
    openCategoryId,
    isSearchOpen,
    isDrawerOpen,
    onClearOutOfStockMsg,
  ]);

  const handleScrollToFirstCard = () => {
    firstCardRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleSelectSection = (section: Exclude<ActiveSection, "catalog">) => {
    onClearOutOfStockMsg();
    setOpenCategoryId(null);
    setSelectedProduct(null);
    setIsSearchOpen(false);
    setActiveView(section);
  };

  const handleGoHome = () => {
    onClearOutOfStockMsg();
    setSelectedProduct(null);
    setIsSearchOpen(false);
    setActiveView("catalog");
  };

  const toggleCategory = (categoryId: string) => {
    onClearOutOfStockMsg();
    setOpenCategoryId((prev) => (prev === categoryId ? null : categoryId));
  };

  const cartText =
    totalCartCount === 0
      ? t("cartEmpty")
      : t("itemsCount", { count: totalCartCount });

  return (
    <main className={css.main}>
      <div className={css.stickyCartBar}>
        <button
          type="button"
          className={css.cartBadge}
          onClick={onOpenDrawer}
          aria-label={cartText}
          title={cartText}
        >
          <svg
            className={css.cartIcon}
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>

          <span className={css.cartCount}>{totalCartCount}</span>
          <span className={css.cartLabel}>{cartText}</span>
        </button>

        <div ref={searchBoxRef} className={css.searchBox}>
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
              onClick={() => {
                setSearchQuery("");
                setIsSearchOpen(false);
              }}
              aria-label={t("clearSearch", { defaultValue: "Очистити пошук" })}
            >
              ×
            </button>
          )}

          {isSearchOpen && searchQuery.trim().length > 0 && (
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
                        setActiveView("catalog");
                        setOpenCategoryId(category.id);
                        setSelectedProduct({ item, category });
                        setIsSearchOpen(false);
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
          )}
        </div>

        <nav className={css.topNav} aria-label="Site navigation">
          <button
            type="button"
            className={`${css.navBtn} ${
              activeView === "promotions" ? css.navBtnActive : ""
            }`}
            onClick={() => handleSelectSection("promotions")}
          >
            {t("nav.promotions")}
          </button>

          <button
            type="button"
            className={`${css.navBtn} ${
              activeView === "reviews" ? css.navBtnActive : ""
            }`}
            onClick={() => handleSelectSection("reviews")}
          >
            {t("nav.reviews")}
          </button>

          <button
            type="button"
            className={`${css.navBtn} ${
              activeView === "delivery" ? css.navBtnActive : ""
            }`}
            onClick={() => handleSelectSection("delivery")}
          >
            {t("nav.delivery")}
          </button>
        </nav>
      </div>

      {activeView === "delivery" && (
        <DeliveryInfo sectionRef={sectionRef} onBackToCatalog={handleGoHome} />
      )}

      {activeView === "promotions" && (
        <section ref={sectionRef} className={css.infoPlaceholder}>
          <h2>{t("nav.promotions")}</h2>
          <button type="button" className={css.backBtn} onClick={handleGoHome}>
            ← {t("nav.toHome")}
          </button>
        </section>
      )}

      {activeView === "reviews" && (
        <section ref={sectionRef} className={css.infoPlaceholder}>
          <h2>{t("nav.reviews")}</h2>
          <button type="button" className={css.backBtn} onClick={handleGoHome}>
            ← {t("nav.toHome")}
          </button>
        </section>
      )}

      {activeView === "catalog" && selectedProduct && (
        <ProductDetails
          item={selectedProduct.item}
          category={selectedProduct.category}
          quantity={cartById[selectedProduct.item.id] ?? 0}
          rates={rates}
          outOfStock={
            (cartById[selectedProduct.item.id] ?? 0) >=
            selectedProduct.item.stock
          }
          sectionRef={sectionRef}
          onBackToCatalog={() => setSelectedProduct(null)}
          onIncrease={() => onIncrease(selectedProduct.item)}
          onDecrease={() => onDecrease({ id: selectedProduct.item.id })}
        />
      )}

      {activeView === "catalog" && !selectedProduct && (
        <>
          <h2>{t("catalogTitle")}</h2>

          <div className={css.productsGrid}>
            {CATEGORIES.map((category, index) => {
              const isOpen = openCategoryId === category.id;
              const cardTitle = t(`products.${category.key}.title`, {
                defaultValue: category.title,
              });

              return (
                <article
                  key={category.id}
                  ref={(el) => {
                    cardRefs.current[category.id] = el;
                    if (index === 0) firstCardRef.current = el;
                    if (index === triggerIndex) triggerCardRef.current = el;
                  }}
                  className={`${css.productCard} ${isOpen ? css.productCardOpen : ""}`}
                >
                  <button
                    type="button"
                    className={css.cardTrigger}
                    onClick={() => toggleCategory(category.id)}
                    aria-expanded={isOpen}
                  >
                    <img
                      src={getCategoryImage(category)}
                      alt={cardTitle}
                      loading={index < 2 ? "eager" : "lazy"}
                      decoding="async"
                      className={css.productImage}
                    />

                    <div className={css.cardTitleRow}>
                      <h3>{cardTitle}</h3>
                      <span className={css.chevron} aria-hidden="true">
                        {isOpen ? "▲" : "▼"}
                      </span>
                    </div>
                  </button>

                  {isOpen && (
                    <ul className={css.itemsList}>
                      {category.items.map((item) => {
                        const inCart = cartById[item.id] ?? 0;
                        const isOutOfStock = inCart >= item.stock;
                        const itemTitle = getItemTitle(item, activeLang);

                        return (
                          <li
                            key={item.id}
                            className={`${css.itemRow} ${
                              isOutOfStock ? css.itemRowDisabled : ""
                            }`}
                            onClick={() =>
                              setSelectedProduct({ item, category })
                            }
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedProduct({ item, category });
                              }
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
                            </div>

                            <div className={css.itemRight}>
                              <span className={css.itemPrice}>
                                {formatPriceFromUah(
                                  item.price,
                                  activeLang,
                                  rates,
                                )}
                              </span>
                              {inCart > 0 && (
                                <span className={css.itemInCartBadge}>
                                  +{inCart}
                                </span>
                              )}
                            </div>

                            {outOfStockMsgId === item.id && (
                              <span className={css.itemOutOfStock} role="alert">
                                {t("outOfStock")}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}

      {showScrollTop && (
        <button
          type="button"
          className={css.scrollTopBtn}
          onClick={handleScrollToFirstCard}
          aria-label={t("scrollToTop")}
          title={t("scrollToTop")}
        >
          <span className={css.scrollTopArrow} aria-hidden="true">
            ↑
          </span>
        </button>
      )}
    </main>
  );
}
