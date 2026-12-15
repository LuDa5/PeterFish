import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PRODUCTS, type Product } from "../data/products";
import CartDrawer from "../CartDrawer/CartDrawer";
import css from "./MainSayt.module.css";

const CART_STORAGE_KEY = "peterfish_cart_v1";

function loadInitialCart(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const sanitized: Record<string, number> = {};

    for (const product of PRODUCTS) {
      const val = parsed[product.id];
      if (typeof val === "number" && Number.isFinite(val) && val > 0) {
        sanitized[product.id] = Math.min(Math.floor(val), product.stock);
      }
    }

    return sanitized;
  } catch {
    return {};
  }
}

export default function MainSayt() {
  const { t } = useTranslation();

  const [cartById, setCartById] =
    useState<Record<string, number>>(loadInitialCart);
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

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    const handleMediaChange = () => setIsMobile(mediaQuery.matches);

    handleMediaChange();
    mediaQuery.addEventListener("change", handleMediaChange);
    return () => mediaQuery.removeEventListener("change", handleMediaChange);
  }, []);

  // Індекс картки, після проходження якої показуємо стрілочку:
  // мобільний: 3-тя картка (індекс 2); десктоп: 9-та картка (індекс 8 або остання, якщо < 9)
  const triggerIndex = isMobile
    ? Math.min(2, PRODUCTS.length - 1)
    : Math.min(8, PRODUCTS.length - 1);

  useEffect(() => {
    const target = triggerCardRef.current;
    if (!target || PRODUCTS.length === 0) {
      setShowScrollTop(false);
      return;
    }

    const updateVisibility = () => {
      const rect = target.getBoundingClientRect();
      // Картку пройдено вниз, коли її нижній край піднявся вище нижнього краю екрана
      // або коли ми вже прокрутили далі за неї
      setShowScrollTop(rect.bottom < window.innerHeight * 0.85);
    };

    const observer = new IntersectionObserver(
      () => {
        updateVisibility();
      },
      {
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );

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
      // Ігноруємо помилки квоти або приватного режиму браузера
    }
  }, [cartById]);

  const totalCartCount = Object.values(cartById).reduce(
    (sum, qty) => sum + qty,
    0,
  );

  const handleIncrease = (product: Product) => {
    const currentInCart = cartById[product.id] ?? 0;

    if (currentInCart >= product.stock) {
      setOutOfStockMsgId(product.id);
      return;
    }

    setOutOfStockMsgId(null);
    setCartById((prev) => ({
      ...prev,
      [product.id]: currentInCart + 1,
    }));
  };

  const handleDecrease = (product: Product) => {
    const currentInCart = cartById[product.id] ?? 0;

    if (currentInCart <= 0) {
      return;
    }

    setOutOfStockMsgId(null);
    setCartById((prev) => {
      const nextQty = currentInCart - 1;
      if (nextQty <= 0) {
        const updated = { ...prev };
        delete updated[product.id];
        return updated;
      }
      return {
        ...prev,
        [product.id]: nextQty,
      };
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
    if (firstCardRef.current) {
      firstCardRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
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
        {PRODUCTS.map((product, index) => {
          const inCart = cartById[product.id] ?? 0;
          const remainingStock = product.stock - inCart;
          const isOutOfStock = remainingStock <= 0;

          return (
            <article
              key={product.id}
              ref={(el) => {
                if (index === 0) {
                  firstCardRef.current = el;
                }
                if (index === triggerIndex) {
                  triggerCardRef.current = el;
                }
              }}
              className={css.productCard}
            >
              <img
                src={product.image}
                alt={t(`products.${product.key}.title`)}
                className={css.productImage}
              />

              <div className={css.productBody}>
                <h3>{t(`products.${product.key}.title`)}</h3>
                <p>{t(`products.${product.key}.description`)}</p>
                <p className={css.productPrice}>
                  {t("priceLabel", { price: product.price })}
                </p>
              </div>

              <div className={css.actionRow}>
                <button
                  type="button"
                  className={css.stepBtn}
                  onClick={() => handleDecrease(product)}
                  disabled={inCart === 0}
                  aria-label="Decrease quantity"
                >
                  −
                </button>

                <span className={css.buyDisplay}>
                  {t("buy")}
                  {inCart > 0 ? ` (${inCart})` : ""}
                </span>

                <button
                  type="button"
                  className={css.stepBtn}
                  onClick={() => handleIncrease(product)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              {outOfStockMsgId === product.id && (
                <p className={css.outOfStockMsg} role="alert">
                  {t("outOfStock")}
                </p>
              )}

              <div className={css.cardFooter}>
                <span
                  className={isOutOfStock ? css.stockEmpty : css.stockAvailable}
                >
                  {t("inStockLabel", { count: remainingStock })}
                </span>
              </div>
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
        products={PRODUCTS}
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
