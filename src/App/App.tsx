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
