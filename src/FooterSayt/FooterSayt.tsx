import { useTranslation } from "react-i18next";
import css from "./FooterSayt.module.css";

const youtubeUrl =
  import.meta.env.VITE_YOUTUBE_URL || "https://www.youtube.com/";
const facebookUrl =
  import.meta.env.VITE_FACEBOOK_URL || "https://www.facebook.com/";
const telegramUrl = import.meta.env.VITE_TELEGRAM_URL || "https://t.me/";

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
            <a href="tel:+380501234567">+48 (787) 369-419</a>
          </li>
        </ul>
      </div>

      <div>
        <h3>{t("socialsTitle")}</h3>
        <div className={css.socialLinks}>
          <a href={youtubeUrl} target="_blank" rel="noopener noreferrer">
            YouTube
          </a>
          <a href={facebookUrl} target="_blank" rel="noopener noreferrer">
            Facebook
          </a>
          <a href={telegramUrl} target="_blank" rel="noopener noreferrer">
            Telegram
          </a>
        </div>
      </div>
    </footer>
  );
}
