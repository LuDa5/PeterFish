import type { CatalogItem, ProductCategory } from "./products";

// Фото категорій (картки у сітці каталогу)
export const CATEGORY_IMAGES: Record<string, string> = {
  "adjustable-washers": "/categories/bolt.jpg",
  bearings: "/categories/istock.jpg",
  "friction-washers": "/categories/cocoparis.jpg",
};

// Окремі фото позицій за id або sku (якщо потрібні різні фото в переліках)
export const ITEM_IMAGES_BY_ID: Record<string, string> = {
  "rw-2": "/items/neil-smith.jpg",
};

export const ITEM_IMAGES_BY_SKU: Record<string, string> = {
  "1111003501": "/categories/bolt.jpg",
};

export const FALLBACK_IMAGE = "/neil-smith.jpg";

export function getCategoryImage(category: ProductCategory): string {
  return (
    CATEGORY_IMAGES[category.id] ??
    CATEGORY_IMAGES[category.key] ??
    category.image ??
    FALLBACK_IMAGE
  );
}

export function getItemImage(
  item: CatalogItem,
  category: ProductCategory,
): string {
  return (
    item.image ??
    ITEM_IMAGES_BY_ID[item.id] ??
    ITEM_IMAGES_BY_SKU[item.sku] ??
    getCategoryImage(category)
  );
}
