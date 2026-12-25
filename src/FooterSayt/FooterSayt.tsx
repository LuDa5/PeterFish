import { useTranslation } from "react-i18next";
import css from "./FooterSayt.module.css";

const facebookUrl =
  import.meta.env.VITE_FACEBOOK_URL || "https://www.facebook.com/";

export default function FooterSayt() {
  const { t } = useTranslation();

  return (
    <footer className={css.footer}>
      <div>
        <h3>{t("phonesTitle")}</h3>
        <ul>
          <li>
            <a href="tel:+380671234567">+38 (050) 109-21-59</a>
          </li>
          <li>
            <a href="tel:+380501234567">+38 (050) 109-21-59</a>
          </li>
        </ul>
      </div>

      <div>
        <h3>{t("socialsTitle")}</h3>
        <div className={css.socialLinks}>
          <a href="https://instagram.com" target="_blank" rel="noreferrer">
            Instagram
          </a>
          <a href={facebookUrl} target="_blank" rel="noopener noreferrer">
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
