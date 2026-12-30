import { useState } from "react";
import css from "./AdjustableWashersCard.module.css";

export default function AdjustableWashersCard({ group, onAddToCart }) {
  const [isOpen, setIsOpen] = useState(false);
  const [lastAddedSku, setLastAddedSku] = useState(null);

  const handleItemClick = (item) => {
    onAddToCart(item);
    setLastAddedSku(item.sku);
    setTimeout(() => {
      setLastAddedSku((current) => (current === item.sku ? null : current));
    }, 900);
  };

  return (
    <section className={css.wrapper}>
      <button
        type="button"
        className={css.card}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <img src={group.image} alt={group.title} className={css.image} />
        <span className={css.title}>{group.title}</span>
      </button>

      {isOpen && (
        <div className={css.panel}>
          <ul className={css.list}>
            {group.items.map((item) => {
              const isAdded = lastAddedSku === item.sku;
              return (
                <li key={item.sku}>
                  <button
                    type="button"
                    className={`${css.row} ${isAdded ? css.added : ""}`}
                    onClick={() => handleItemClick(item)}
                  >
                    <span className={css.sku}>{item.sku}</span>
                    <span className={css.name}>{item.name}</span>
                    <span className={css.price}>
                      {isAdded ? "Додано ✓" : `${item.price} грн`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
