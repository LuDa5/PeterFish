import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import HeaderSayt from "../HeaderSayt/HeaderSayt";
import MainSayt from "../MainSayt/MainSayt";
import FooterSayt from "../FooterSayt/FooterSayt";
import CartDrawer from "../CartDrawer/CartDrawer";
import { CATEGORIES, type CatalogItem } from "../../data/products";
import { ITEM_TRANSLATIONS } from "../../data/itemTranslations";
import { useCart } from "../../hooks/useCart";
import css from "./App.module.css";

const ALL_ITEMS: CatalogItem[] = CATEGORIES.flatMap((cat) => cat.items);

const getItemTitle = (item: CatalogItem, lang: string) => {
  const shortLang = lang.split("-")[0];
  if (shortLang === "ru") return ITEM_TRANSLATIONS[item.id]?.ru ?? item.title;
  if (shortLang === "pl") return ITEM_TRANSLATIONS[item.id]?.pl ?? item.title;
  return item.title;
};

export default function App() {
  const { i18n } = useTranslation();
  const activeLang = i18n.resolvedLanguage ?? i18n.language;

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const cart = useCart();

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

  return (
    <div className={css.page}>
      <HeaderSayt />

      <MainSayt
        cartById={cart.cartById}
        totalCartCount={cart.totalCartCount}
        outOfStockMsgId={cart.outOfStockMsgId}
        isDrawerOpen={isDrawerOpen}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onIncrease={cart.increaseItem}
        onClearOutOfStockMsg={cart.clearOutOfStockMsg}
        onDecrease={cart.decreaseItem}
      />

      <FooterSayt />

      <CartDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        products={drawerProducts}
        cartById={cart.cartById}
        onIncrease={cart.increaseItem}
        onDecrease={cart.decreaseItem}
        onRemoveItem={cart.removeItem}
        onClearCart={cart.clearCart}
        onOrderSuccess={cart.clearCart}
      />
    </div>
  );
}
