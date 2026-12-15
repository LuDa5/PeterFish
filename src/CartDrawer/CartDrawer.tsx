import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import type { Product } from "../data/products";
import css from "./CartDrawer.module.css";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  cartById: Record<string, number>;
  onIncrease: (product: Product) => void;
  onDecrease: (product: Product) => void;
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
  const { t } = useTranslation();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState(false);

  const cartItems = products
    .map((product) => ({
      product,
      quantity: cartById[product.id] ?? 0,
    }))
    .filter((item) => item.quantity > 0);

  const totalSum = cartItems.reduce(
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

  const handleSubmitOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();

    if (!cleanName || cleanPhone.length < 7) {
      setFormError(t("cart.validationError"));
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
                  const lineTotal = product.price * quantity;
                  const reachedMaxStock = quantity >= product.stock;

                  return (
                    <li key={product.id} className={css.itemCard}>
                      <img
                        src={product.image}
                        alt={t(`products.${product.key}.title`)}
                        className={css.itemImage}
                      />

                      <div className={css.itemInfo}>
                        <div className={css.itemTopRow}>
                          <h3>{t(`products.${product.key}.title`)}</h3>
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
                          {t("priceLabel", { price: product.price })}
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
                            {t("priceLabel", { price: lineTotal })}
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
                  <strong>{t("priceLabel", { price: totalSum })}</strong>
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
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t("cart.namePlaceholder")}
                  />
                </label>

                <label className={css.field}>
                  <span>{t("cart.phoneLabel")}</span>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={t("cart.phonePlaceholder")}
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
