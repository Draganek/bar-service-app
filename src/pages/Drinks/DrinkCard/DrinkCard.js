import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { getDrinkImageUrl } from "../../../helpers/cloudinary";
import axios from "../../../axios";
import { objectToArrayWithId } from "../../../helpers/objects";
import useAuth from "../../../hooks/useAuth";
import ModalNotificationButton from "../../../components/ModalNotificationButton/ModalNotificationButton";
import ModalNotification from "../../../components/ModalNotification/ModalNotification";
import TokenNotification from "../../../components/TokenNotification/TokenNotification";
import styles from "./DrinkCard.module.css";
import OptionsContext from "../../../context/optionsContext";
import HiddenPriceIcon from "../../../components/HiddenPriceIcon/HiddenPriceIcon";

export default function DrinkCard({ drink, link, style, activeBill }) {
  const [auth] = useAuth();
  const { showPrices } = useContext(OptionsContext);
  const canViewAmounts = Boolean(auth && Number(auth.perm) > 0);
  const [quantity, setQuantity] = useState("1");
  const [toastActive, setToastActive] = useState(false);
  const [tokenInactive, setTokenInactive] = useState(false);

  const handleAddToBill = async () => {
    try {
      const billsResponse = await axios.get("/bills.json");
      const currentActiveBill = objectToArrayWithId(
        billsResponse.data || {}
      ).find(
        (bill) =>
          String(bill.status) === "1" && bill.user_id === auth.userId
      );

      if (!currentActiveBill) {
        setToastActive({
          message: "Nie masz aktywnego rachunku.",
          tittle: "Błąd",
          closeButtonColor: "primary",
          closeButtonMessage: "Rozumiem",
          tittleColor: "danger",
        });
        return;
      }

      await axios.post(
        `/bills/${currentActiveBill.id}/items.json?auth=${auth.token}`,
        {
          name: drink.name,
          price: drink.price,
          quantity,
          status: "3",
          drinkId: drink.id,
          user: auth.userId,
        }
      );
      setToastActive({
        message: "Pomyślnie dodano drinka do rachunku!",
        tittle: "Gratulacje",
        closeButtonColor: "primary",
        closeButtonMessage: "Świetnie",
        tittleColor: "success",
      });
    } catch (error) {
      if (error.response && error.response.status === 401) {
        setTokenInactive(true);
      } else {
        setToastActive({
          message: error.message || "Nie udało się zamówić drinka.",
          tittle: "Błąd",
          closeButtonColor: "primary",
          closeButtonMessage: "Rozumiem",
          tittleColor: "danger",
        });
      }
    }
  };

  const renderIngredientGroup = (label, items, unit) => {
    const ingredients = (items || []).filter((item) => item && item.name);

    if (ingredients.length === 0) {
      return null;
    }

    return (
      <div className={styles.ingredientGroup}>
        <div className={styles.ingredientLabel}>{label}</div>
        <div className={styles.ingredientList}>
          {ingredients.map((item, index) => (
            <span
              className={styles.ingredientChip}
              key={`${item.name}-${index}`}
            >
              <span>{item.name}</span>
              {canViewAmounts && Number(item.ml) > 0 && (
                <span className={styles.ingredientAmount}>
                  {item.ml} {unit}
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className={`card d-flex flex-column h-100 ${styles.drinkCard} ${style || ""}`}>
        <figure className={styles.imageWrap}>
          <img
            src={getDrinkImageUrl(drink)}
            className={styles.drinkImage}
            alt={drink.name}
          />
          <div className={styles.imageShade} aria-hidden="true" />
          <figcaption className={styles.ratingBadge}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 18 18"
              aria-hidden="true"
            >
              <path
                d="M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.565.565 0 0 0-.163-.505L1.71 6.745l4.052-.576a.525.525 0 0 0 .393-.288L8 2.223l1.847 3.658a.525.525 0 0 0 .393.288l4.052.575-2.906 2.77a.565.565 0 0 0-.163.506l.694 3.957-3.686-1.894a.503.503 0 0 0-.461 0z"
                fill="currentColor"
              />
            </svg>
            <span><strong>{drink.rating ? drink.rating : "-"}</strong>/10</span>
          </figcaption>
          <figcaption
            className={styles.priceBadge}
            aria-label={
              showPrices ? `Cena: ${drink.price} zł` : "Cena ukryta"
            }
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 3.5h10.5a1 1 0 0 1 1 1v8M3.5 5.5h11a1 1 0 0 1 1 1v8" />
              <rect x="2.5" y="7.5" width="13.5" height="8.5" rx="1.3" />
              <path d="M5.2 9a1.2 1.2 0 0 1-1 1v3.5a1.2 1.2 0 0 1 1 1m8.1-5.5a1.2 1.2 0 0 0 1 1v3.5a1.2 1.2 0 0 0-1 1" />
              <circle cx="9.25" cy="11.75" r="1.6" />
            </svg>
            <span>
              {showPrices ? `${drink.price} zł` : <HiddenPriceIcon />}
            </span>
          </figcaption>
          <h3 className={styles.imageTitle}>{drink.name}</h3>
        </figure>

        <div className={`card-body flex-grow-1 ${styles.cardBody}`}>
          <div className={`${styles.detail} ${styles.typeRow}`}>
            <span className={styles.detailLabel}>Rodzaj</span>
            <span className={styles.typeBadge}>{drink.type}</span>
          </div>

          {renderIngredientGroup("Alkohole", drink.alcohols, "ml")}
          {renderIngredientGroup("Napoje", drink.fillers, "ml")}
          {renderIngredientGroup("Dodatki", drink.accessories, "szt.")}
        </div>

        <div className={`card-footer ${styles.cardFooter}`}>
          <Link className={`btn btn-sm btn-primary btn-block ${styles.actionButton}`} to={link}>
            <span>Szczegóły</span>
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              aria-hidden="true"
            >
              <path
                d="M3 8h9m-4-4 4 4-4 4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          {auth && activeBill && String(activeBill.status) === "1" && (
            <div className={styles.orderAction}>
              <ModalNotificationButton
                small
                width="100"
                buttonText={
                  <>
                    <span>Zamów</span>

                    <svg
                      viewBox="0 0 16 16"
                      width="14"
                      height="14"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 3v10M3 8h10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />
                    </svg>
                  </>
                }
                buttonColor="success"
                confirmation="Zamów"
                tittle="Zamawianie drinka"
                message={
                  <div>
                    Czy na pewno chcesz dodać "{drink.name}" do rachunku?
                    <div className="input-group pt-3 pb-2">
                      <div className="input-group-prepend">
                        <label
                          className="input-group-text"
                          htmlFor={`quantitySelect-${drink.id}`}
                        >
                          Ilość sztuk:
                        </label>
                      </div>
                      <select
                        value={quantity}
                        onChange={(event) => setQuantity(event.target.value)}
                        className="custom-select"
                        id={`quantitySelect-${drink.id}`}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((amount) => (
                          <option key={amount} value={amount}>
                            {amount}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                }
                onConfirm={handleAddToBill}
              />
            </div>
          )}
        </div>
      </div>
      <ModalNotification
        showNotification={toastActive}
        onClose={() => setToastActive(false)}
        message={toastActive.message}
        tittle={toastActive.tittle}
        closeButtonColor={toastActive.closeButtonColor}
        closeButtonMessage={toastActive.closeButtonMessage}
        tittleColor={toastActive.tittleColor}
      />
      <TokenNotification
        showNotification={tokenInactive}
        onClose={() => setTokenInactive(false)}
      />
    </>
  );
}
