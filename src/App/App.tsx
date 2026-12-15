import HeaderSayt from "../HeaderSayt/HeaderSayt";
import MainSayt from "../MainSayt/MainSayt";
import FooterSayt from "../FooterSayt/FooterSayt";
import css from "./App.module.css";

export default function App() {
  return (
    <div className={css.page}>
      <HeaderSayt />
      <MainSayt />
      <FooterSayt />
    </div>
  );
}

// import { useState } from "react";
// import { useTranslation } from "react-i18next";
// import { SUPPORTED_LANGS, type SupportedLang } from "./i18n";
// import "./App.css";

// interface Product {
//   id: string;
//   key: "rod" | "reel" | "spares";
//   price: number;
// }

// const PRODUCTS: Product[] = [
//   { id: "1", key: "rod", price: 1850 },
//   { id: "2", key: "reel", price: 2100 },
//   { id: "3", key: "spares", price: 420 },
// ];

// export default function App() {
//   const { t, i18n } = useTranslation();
//   const [cartCount, setCartCount] = useState(0);

//   const handleAddToCart = () => {
//     setCartCount((prev) => prev + 1);
//   };

//   return (
//     <div className="page">
//       {/* 1. ХЕДЕР з картинкою, перемикачем мов справа вгорі та назвою по центру */}
//       <header className="header">
//         <div className="header-top">
//           <div className="lang-switcher" aria-label="Language switcher">
//             {SUPPORTED_LANGS.map((lang: SupportedLang) => (
//               <button
//                 key={lang}
//                 type="button"
//                 className="lang-btn"
//                 onClick={() => i18n.changeLanguage(lang)}
//                 disabled={i18n.resolvedLanguage === lang}
//               >
//                 {lang === "uk" ? "UA" : lang.toUpperCase()}
//               </button>
//             ))}
//           </div>
//         </div>

//         <div className="header-center">
//           <h1 className="brand-logo" aria-label="PeterFish" translate="no">
//             <span className="brand-navy">P</span>
//             <span className="brand-black">eter</span>
//             <span className="brand-navy">F</span>
//             <span className="brand-black">ish</span>
//           </h1>
//           <p className="header-description">{t("shopDescription")}</p>
//         </div>
//       </header>

//       {/* 2. МЕЙН */}
//       <main className="main">
//         <div className="cart-status">
//           {cartCount === 0
//             ? t("cartEmpty")
//             : t("itemsCount", { count: cartCount })}
//         </div>

//         <h2>{t("catalogTitle")}</h2>

//         <div className="products-grid">
//           {PRODUCTS.map((product) => (
//             <article key={product.id} className="product-card">
//               <h3>{t(`products.${product.key}.title`)}</h3>
//               <p>{t(`products.${product.key}.description`)}</p>
//               <p className="product-price">
//                 {t("priceLabel", { price: product.price })}
//               </p>
//               <button
//                 type="button"
//                 className="buy-btn"
//                 onClick={handleAddToCart}
//               >
//                 {t("buy")}
//               </button>
//             </article>
//           ))}
//         </div>
//       </main>

//       {/* 3. ФУТЕР */}
//       <footer className="footer">
//         <div className="footer-block">
//           <h3>{t("phonesTitle")}</h3>
//           <ul>
//             <li>
//               <a href="tel:+380671234567">+38 (067) 123-45-67</a>
//             </li>
//             <li>
//               <a href="tel:+380501234567">+38 (050) 123-45-67</a>
//             </li>
//           </ul>
//         </div>

//         <div className="footer-block">
//           <h3>{t("socialsTitle")}</h3>
//           <div className="social-links">
//             <a href="https://instagram.com" target="_blank" rel="noreferrer">
//               Instagram
//             </a>
//             <a href="https://facebook.com" target="_blank" rel="noreferrer">
//               Facebook
//             </a>
//             <a href="https://t.me" target="_blank" rel="noreferrer">
//               Telegram
//             </a>
//           </div>
//         </div>
//       </footer>
//     </div>
//   );
// }
