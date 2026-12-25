export type CurrencyCode = "UAH" | "USD" | "PLN";

export interface ExchangeRates {
  /** Скільки UAH за 1 USD */
  USD: number;
  /** Скільки UAH за 1 PLN */
  PLN: number;
  updatedAt?: string;
}

// Запасні курси (заміни на актуальні або оновлюй через НБУ)
export const FALLBACK_RATES: ExchangeRates = {
  USD: 41.5,
  PLN: 10.3,
};

const RATES_STORAGE_KEY = "peterfish_rates_v1";
const RATES_TTL_MS = 1000 * 60 * 60 * 6; // 6 годин

export function getCurrencyByLang(lang: string): CurrencyCode {
  const shortLang = lang.split("-")[0];
  if (shortLang === "en") return "USD";
  if (shortLang === "pl") return "PLN";
  return "UAH";
}

export function convertFromUah(
  amountUah: number,
  currency: CurrencyCode,
  rates: ExchangeRates = FALLBACK_RATES,
): number {
  if (currency === "UAH") return amountUah;
  const rate = rates[currency];
  if (!rate || rate <= 0) return amountUah;
  return amountUah / rate;
}

export function formatPriceFromUah(
  amountUah: number,
  lang: string,
  rates: ExchangeRates = FALLBACK_RATES,
): string {
  const currency = getCurrencyByLang(lang);
  const converted = convertFromUah(amountUah, currency, rates);

  if (currency === "UAH") {
    return `${Math.round(converted)} грн`;
  }
  if (currency === "USD") {
    return `$${converted.toFixed(2)}`;
  }
  return `${converted.toFixed(2)} zł`;
}

export function loadCachedRates(): ExchangeRates {
  try {
    const raw = localStorage.getItem(RATES_STORAGE_KEY);
    if (!raw) return FALLBACK_RATES;
    const parsed = JSON.parse(raw) as {
      rates?: ExchangeRates;
      savedAt?: number;
    };
    if (
      parsed.rates &&
      typeof parsed.savedAt === "number" &&
      Date.now() - parsed.savedAt < RATES_TTL_MS
    ) {
      return parsed.rates;
    }
  } catch {
    // Ігноруємо помилки localStorage
  }
  return FALLBACK_RATES;
}

/** Опціонально: підтягує офіційні курси НБУ (UAH за 1 USD та 1 PLN) */
export async function fetchNbuRates(): Promise<ExchangeRates> {
  const res = await fetch(
    "https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json",
  );
  if (!res.ok) throw new Error("NBU rates request failed");

  const data = (await res.json()) as Array<{
    cc: string;
    rate: number;
    exchangedate: string;
  }>;

  const usd = data.find((item) => item.cc === "USD")?.rate;
  const pln = data.find((item) => item.cc === "PLN")?.rate;

  const rates: ExchangeRates = {
    USD: usd && usd > 0 ? usd : FALLBACK_RATES.USD,
    PLN: pln && pln > 0 ? pln : FALLBACK_RATES.PLN,
    updatedAt: data[0]?.exchangedate,
  };

  try {
    localStorage.setItem(
      RATES_STORAGE_KEY,
      JSON.stringify({ rates, savedAt: Date.now() }),
    );
  } catch {
    // Ігноруємо помилки квоти
  }

  return rates;
}
