import { useEffect, useState, type SyntheticEvent } from "react";
import { useTranslation } from "react-i18next";
import { formatPriceFromUah, loadCachedRates } from "../../utils/currency";
import {
  formatPhoneInput,
  isValidInternationalPhone,
  isValidNameForLang,
} from "../../utils/checkoutValidation";
import css from "./CartDrawer.module.css";

export interface CartProduct {
  id: string;
  key: string;
  sku?: string;
  title: string;
  price: number;
  stock: number;
  image: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  products: CartProduct[];
  cartById: Record<string, number>;
  onIncrease: (product: CartProduct) => void;
  onDecrease: (product: CartProduct) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onOrderSuccess: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  products,
  cartById,
  onIncrease,
  onDecrease,
  onRemoveItem,
  onClearCart,
  onOrderSuccess,
}: CartDrawerProps) {
  const { t, i18n } = useTranslation();
  const activeLang = i18n.resolvedLanguage ?? i18n.language;

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState(false);

  const rates = loadCachedRates();

  const cartItems = products
    .map((product) => ({
      product,
      quantity: cartById[product.id] ?? 0,
    }))
    .filter((item) => item.quantity > 0);

  const totalSumUah = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmitOrder = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValidNameForLang(customerName, activeLang)) {
      setFormError(t("cart.invalidName"));
      return;
    }

    if (!isValidInternationalPhone(customerPhone)) {
      setFormError(t("cart.invalidPhone"));
      return;
    }

    setFormError(null);
    setOrderConfirmed(true);
    setCustomerName("");
    setCustomerPhone("");
    onOrderSuccess();
  };

  const handleOpenFresh = () => {
    setOrderConfirmed(false);
    setFormError(null);
    onClose();
  };

  const PHONE_PLACEHOLDERS = {
    pl: "+48 501 234 567",
    // en: "+1 555 234 5678",
    default: "+380 98 355 74 77",
  } as const;

  const phonePlaceholder = activeLang.startsWith("pl")
    ? PHONE_PLACEHOLDERS.pl
    : PHONE_PLACEHOLDERS.default;

  return (
    <div
      className={css.backdrop}
      onClick={handleOpenFresh}
      role="dialog"
      aria-modal="true"
      aria-label={t("cart.drawerTitle")}
    >
      <aside
        className={css.drawer}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={css.drawerHeader}>
          <h2>{t("cart.drawerTitle")}</h2>
          <button
            type="button"
            className={css.closeBtn}
            onClick={handleOpenFresh}
            aria-label={t("cart.close")}
          >
            ✕
          </button>
        </div>

        <div className={css.drawerBody}>
          {orderConfirmed ? (
            <div className={css.successBox}>
              <h3>{t("cart.orderSuccessTitle")}</h3>
              <p>{t("cart.orderSuccessText")}</p>
              <button
                type="button"
                className={css.primaryBtn}
                onClick={handleOpenFresh}
              >
                {t("cart.backToCatalog")}
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div className={css.emptyState}>
              <p>{t("cartEmpty")}</p>
            </div>
          ) : (
            <>
              <ul className={css.itemList}>
                {cartItems.map(({ product, quantity }) => {
                  const lineTotalUah = product.price * quantity;
                  const reachedMaxStock = quantity >= product.stock;

                  return (
                    <li key={product.id} className={css.itemCard}>
                      <img
                        src={product.image}
                        alt={product.title}
                        className={css.itemImage}
                      />

                      <div className={css.itemInfo}>
                        <div className={css.itemTopRow}>
                          <h3>{product.title}</h3>
                          <button
                            type="button"
                            className={css.removeBtn}
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={t("cart.removeItem")}
                            title={t("cart.removeItem")}
                          >
                            ✕
                          </button>
                        </div>

                        <p className={css.itemUnitPrice}>
                          {formatPriceFromUah(product.price, activeLang, rates)}
                        </p>

                        <div className={css.itemBottomRow}>
                          <div className={css.qtyControls}>
                            <button
                              type="button"
                              className={css.qtyBtn}
                              onClick={() => onDecrease(product)}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className={css.qtyValue}>{quantity}</span>
                            <button
                              type="button"
                              className={css.qtyBtn}
                              onClick={() => onIncrease(product)}
                              disabled={reachedMaxStock}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <strong className={css.lineTotal}>
                            {formatPriceFromUah(
                              lineTotalUah,
                              activeLang,
                              rates,
                            )}
                          </strong>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className={css.summaryRow}>
                <button
                  type="button"
                  className={css.clearBtn}
                  onClick={onClearCart}
                >
                  {t("cart.clearCart")}
                </button>

                <div className={css.totalBlock}>
                  <span>{t("cart.totalLabel")}:</span>
                  <strong>
                    {formatPriceFromUah(totalSumUah, activeLang, rates)}
                  </strong>
                </div>
              </div>

              <form
                className={css.orderForm}
                onSubmit={handleSubmitOrder}
                noValidate
              >
                <h3>{t("cart.checkoutTitle")}</h3>

                <label className={css.field}>
                  <span>{t("cart.nameLabel")}</span>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder={t("cart.namePlaceholder")}
                  />
                </label>

                <label className={css.field}>
                  <span>{t("cart.phoneLabel")}</span>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(formatPhoneInput(e.target.value));
                      if (formError) setFormError(null);
                    }}
                    placeholder={phonePlaceholder}
                  />
                </label>

                {formError && (
                  <p className={css.errorText} role="alert">
                    {formError}
                  </p>
                )}

                <button type="submit" className={css.primaryBtn}>
                  {t("cart.submitOrder")}
                </button>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
