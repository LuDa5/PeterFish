import {
  CATEGORIES,
  type CatalogItem,
  type ProductCategory,
} from "../data/products";
import { ITEM_TRANSLATIONS } from "../data/itemTranslations";

export interface SearchEntry {
  category: ProductCategory;
  item: CatalogItem;
  titles: {
    uk: string;
    ru: string;
    pl: string;
    en: string;
    base: string;
  };
}

const normalizeSearchText = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[×х*]/g, "x")
    .replace(/,/g, ".")
    .replace(/\s+/g, " ")
    .trim();

export function buildSearchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];

  for (const category of CATEGORIES) {
    for (const item of category.items) {
      const tr = ITEM_TRANSLATIONS[item.id];
      entries.push({
        category,
        item,
        titles: {
          uk: item.title,
          ru: tr?.ru ?? item.title,
          pl: tr?.pl ?? item.title,
          en: tr?.en ?? item.title,
          base: item.title,
        },
      });
    }
  }

  return entries;
}

export function searchCatalog(
  query: string,
  entries: SearchEntry[],
  activeLang: string,
): SearchEntry[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return [];

  const tokens = normalizedQuery.split(" ").filter(Boolean);
  const shortLang = activeLang.split("-")[0];

  return entries
    .filter(({ category, item, titles }) => {
      const primaryTitle =
        shortLang === "ru"
          ? titles.ru
          : shortLang === "pl"
            ? titles.pl
            : titles.uk;

      const haystack = normalizeSearchText(
        [
          primaryTitle,
          titles.uk,
          titles.ru,
          titles.pl,
          titles.base,
          category.title,
          category.key,
          item.description ?? "",
          category.description ?? "",
        ].join(" "),
      );

      // Усі токени (слова й розміри) мають бути присутні в рядку
      return tokens.every((token) => haystack.includes(token));
    })
    .slice(0, 30);
}
