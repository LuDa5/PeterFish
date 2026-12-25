import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CATEGORIES, type CatalogItem } from "../data/products";
import { ITEM_TRANSLATIONS } from "../data/itemTranslations";
import CartDrawer from "../CartDrawer/CartDrawer";
import css from "./MainSayt.module.css";

import {
  fetchNbuRates,
  formatPriceFromUah,
  loadCachedRates,
  type ExchangeRates,
} from "../utils/currency";

const getItemTitle = (item: CatalogItem, lang: string) => {
  const shortLang = lang.split("-")[0];
  if (shortLang === "en") return ITEM_TRANSLATIONS[item.id]?.en ?? item.title;
  if (shortLang === "pl") return ITEM_TRANSLATIONS[item.id]?.pl ?? item.title;
  return item.title;
};

const CART_STORAGE_KEY = "peterfish_cart_v1";

const ALL_ITEMS: CatalogItem[] = CATEGORIES.flatMap((cat) => cat.items);
const ITEMS_BY_ID = new Map(ALL_ITEMS.map((item) => [item.id, item]));

function loadInitialCart(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const sanitized: Record<string, number> = {};

    for (const item of ALL_ITEMS) {
      const val = parsed[item.id];
      if (typeof val === "number" && Number.isFinite(val) && val > 0) {
        sanitized[item.id] = Math.min(Math.floor(val), item.stock);
      }
    }

    return sanitized;
  } catch {
    return {};
  }
}

export default function MainSayt() {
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

  const [cartById, setCartById] =
    useState<Record<string, number>>(loadInitialCart);
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const [outOfStockMsgId, setOutOfStockMsgId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 768px)").matches
      : false,
  );

  const firstCardRef = useRef<HTMLElement | null>(null);
  const triggerCardRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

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
    const target = triggerCardRef.current;
    if (!target || CATEGORIES.length === 0) {
      setShowScrollTop(false);
      return;
    }

    const updateVisibility = () => {
      const rect = target.getBoundingClientRect();
      setShowScrollTop(rect.bottom < window.innerHeight * 0.85);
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
  }, [isMobile, triggerIndex]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartById));
    } catch {
      // Ігноруємо помилки квоти або приватного режиму
    }
  }, [cartById]);

  // Закриття відкритої картки категорії по Escape та кліку поза нею
  useEffect(() => {
    if (!openCategoryId || isDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenCategoryId(null);
        setOutOfStockMsgId(null);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const activeCard = cardRefs.current[openCategoryId];
      const target = event.target as Node | null;
      if (activeCard && target && !activeCard.contains(target)) {
        setOpenCategoryId(null);
        setOutOfStockMsgId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [openCategoryId, isDrawerOpen]);

  const totalCartCount = Object.values(cartById).reduce(
    (sum, qty) => sum + qty,
    0,
  );

  const drawerProducts = useMemo(
    () =>
      ALL_ITEMS.map((item) => ({
        id: item.id,
        key: item.id,
        sku: item.sku,
        title: `${item.sku} — ${getItemTitle(item, activeLang)}`,
        price: item.price,
        stock: item.stock,
        image:
          CATEGORIES.find((c) => c.items.some((i) => i.id === item.id))
            ?.image ?? "",
      })),
    [activeLang],
  );

  const handleIncrease = (productOrId: { id: string }) => {
    const item = ITEMS_BY_ID.get(productOrId.id);
    if (!item) return;

    const currentInCart = cartById[item.id] ?? 0;
    if (currentInCart >= item.stock) {
      setOutOfStockMsgId(item.id);
      return;
    }

    setOutOfStockMsgId(null);
    setCartById((prev) => ({
      ...prev,
      [item.id]: currentInCart + 1,
    }));
  };

  const handleDecrease = (productOrId: { id: string }) => {
    const currentInCart = cartById[productOrId.id] ?? 0;
    if (currentInCart <= 0) return;

    setOutOfStockMsgId(null);
    setCartById((prev) => {
      const nextQty = currentInCart - 1;
      if (nextQty <= 0) {
        const updated = { ...prev };
        delete updated[productOrId.id];
        return updated;
      }
      return { ...prev, [productOrId.id]: nextQty };
    });
  };

  const handleRemoveItem = (productId: string) => {
    setOutOfStockMsgId(null);
    setCartById((prev) => {
      const updated = { ...prev };
      delete updated[productId];
      return updated;
    });
  };

  const handleClearCart = () => {
    setOutOfStockMsgId(null);
    setCartById({});
  };

  const handleOrderSuccess = () => {
    setOutOfStockMsgId(null);
    setCartById({});
  };

  const handleScrollToFirstCard = () => {
    firstCardRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const toggleCategory = (categoryId: string) => {
    setOutOfStockMsgId(null);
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
          onClick={() => setIsDrawerOpen(true)}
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
      </div>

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
                  src={category.image}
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

                    return (
                      <li
                        key={item.id}
                        className={`${css.itemRow} ${
                          isOutOfStock ? css.itemRowDisabled : ""
                        }`}
                        onClick={() => handleIncrease(item)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleIncrease(item);
                          }
                        }}
                      >
                        <div className={css.itemInfo}>
                          <span className={css.itemSku}>{item.sku}</span>
                          <span className={css.itemTitle}>
                            {getItemTitle(item, activeLang)}
                          </span>
                        </div>

                        <div className={css.itemRight}>
                          <span className={css.itemPrice}>
                            {formatPriceFromUah(item.price, activeLang, rates)}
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

      <CartDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        products={drawerProducts}
        cartById={cartById}
        onIncrease={handleIncrease}
        onDecrease={handleDecrease}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onOrderSuccess={handleOrderSuccess}
      />
    </main>
  );
}
