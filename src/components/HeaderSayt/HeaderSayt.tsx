import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGS, type SupportedLang } from "../../i18n";
import css from "./HeaderSayt.module.css";

export default function HeaderSayt() {
  const { t, i18n } = useTranslation();

  const activeLang = i18n.resolvedLanguage ?? i18n.language;

  return (
    <header className={css.header}>
      <div className={css.headerTop}>
        <div className={css.langSwitcher} aria-label="Language switcher">
          {SUPPORTED_LANGS.map((lang: SupportedLang) => (
            // <button
            //   key={lang}
            //   type="button"
            //   className={css.langBtn}
            //   onClick={() => i18n.changeLanguage(lang)}
            //   disabled={i18n.resolvedLanguage === lang}
            // >
            //   {lang === "uk" ? "UA" : lang.toUpperCase()}
            // </button>

            <button
              key={lang}
              type="button"
              className={`${css.langBtn} ${activeLang === lang ? css.langBtnActive : ""}`}
              onClick={() => i18n.changeLanguage(lang)}
              disabled={activeLang === lang}
            >
              {lang === "uk" ? "UA" : lang.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className={css.headerCenter}>
        <h1 className={css.brandLogo} aria-label="PeterFish" translate="no">
          <span className={css.brandNavy}>P</span>
          <span className={css.brandBlack}>eter</span>
          <span className={css.brandNavy}>F</span>
          <span className={css.brandBlack}>ish</span>
        </h1>
        <p className={css.headerDescription}>{t("shopDescription")}</p>
      </div>
    </header>
  );
}
