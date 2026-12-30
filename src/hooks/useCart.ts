import { useEffect, useState } from "react";
import { CATEGORIES, type CatalogItem } from "../data/products";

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

export function useCart() {
  const [cartById, setCartById] =
    useState<Record<string, number>>(loadInitialCart);
  const [outOfStockMsgId, setOutOfStockMsgId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartById));
    } catch {
      // Ігноруємо помилки квоти або приватного режиму
    }
  }, [cartById]);

  const totalCartCount = Object.values(cartById).reduce(
    (sum, qty) => sum + qty,
    0,
  );

  const increaseItem = (productOrId: { id: string }) => {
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

  const decreaseItem = (productOrId: { id: string }) => {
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

  const removeItem = (productId: string) => {
    setOutOfStockMsgId(null);
    setCartById((prev) => {
      const updated = { ...prev };
      delete updated[productId];
      return updated;
    });
  };

  const clearCart = () => {
    setOutOfStockMsgId(null);
    setCartById({});
  };

  return {
    cartById,
    totalCartCount,
    outOfStockMsgId,
    clearOutOfStockMsg: () => setOutOfStockMsgId(null),
    increaseItem,
    decreaseItem,
    removeItem,
    clearCart,
  };
}
