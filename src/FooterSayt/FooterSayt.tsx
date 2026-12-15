import { useTranslation } from "react-i18next";
import css from "./FooterSayt.module.css";

export default function FooterSayt() {
  const { t } = useTranslation();

  return (
    <footer className={css.footer}>
      <div>
        <h3>{t("phonesTitle")}</h3>
        <ul>
          <li>
            <a href="tel:+380671234567">+38 (067) 123-45-67</a>
          </li>
          <li>
            <a href="tel:+380501234567">+38 (050) 123-45-67</a>
          </li>
        </ul>
      </div>

      <div>
        <h3>{t("socialsTitle")}</h3>
        <div className={css.socialLinks}>
          <a href="https://instagram.com" target="_blank" rel="noreferrer">
            Instagram
          </a>
          <a href="https://facebook.com" target="_blank" rel="noreferrer">
            Facebook
          </a>
          <a href="https://t.me" target="_blank" rel="noreferrer">
            Telegram
          </a>
        </div>
      </div>
    </footer>
  );
}
