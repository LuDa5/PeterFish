export function isValidNameForLang(name: string, lang: string): boolean {
  const trimmed = name.trim();
  if (trimmed.length < 2) return false;

  const shortLang = lang.split("-")[0];
  if (shortLang === "uk") {
    return /^[А-Яа-яІіЇїЄєҐґ'’\- ]{2,}$/u.test(trimmed);
  }
  if (shortLang === "pl") {
    return /^[A-Za-zĄąĆćĘęŁłŃńÓóŚśŹźŻż'\- ]{2,}$/u.test(trimmed);
  }
  return /^[A-Za-z'\- ]{2,}$/u.test(trimmed);
}

/** Залишає '+' на початку (якщо є) та цифри, не блокуючи стирання і різні коди країн */
export function formatPhoneInput(rawValue: string): string {
  const trimmed = rawValue.trimStart();
  if (!trimmed) return "";

  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "").slice(0, 15);
  if (!digits) return hasPlus ? "+" : "";

  // Легке групування для UA (+380 XX XXX XX XX) і PL (+48 XXX XXX XXX)
  if (hasPlus && digits.startsWith("380")) {
    const cc = digits.slice(0, 3);
    const rest = digits.slice(3);
    const parts = [
      rest.slice(0, 2),
      rest.slice(2, 5),
      rest.slice(5, 7),
      rest.slice(7, 9),
    ].filter(Boolean);
    return `+${cc}${parts.length ? " " + parts.join(" ") : ""}`;
  }

  if (hasPlus && digits.startsWith("48")) {
    const cc = digits.slice(0, 2);
    const rest = digits.slice(2);
    const parts = [rest.slice(0, 3), rest.slice(3, 6), rest.slice(6, 9)].filter(
      Boolean,
    );
    return `+${cc}${parts.length ? " " + parts.join(" ") : ""}`;
  }

  // Загальний міжнародний формат: +CC ... або просто цифри
  const groups: string[] = [];
  for (let i = 0; i < digits.length; i += 3) {
    groups.push(digits.slice(i, i + 3));
  }
  return `${hasPlus ? "+" : ""}${groups.join(" ")}`;
}

export function isValidInternationalPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  // Міжнародний стандарт: 8–15 цифр (напр. PL 48 + 9 = 11, UA 380 + 9 = 12)
  return /^[1-9]\d{7,14}$/.test(digits);
}
