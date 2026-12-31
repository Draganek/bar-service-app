import React, { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "../../../axios";
import useAuth from "../../../hooks/useAuth";
import ModalNotificationButton from "../../../components/ModalNotificationButton/ModalNotificationButton";
import ModalNotification from "../../../components/ModalNotification/ModalNotification";
import LoadingIcon from "../../../UI/LoadingIcon/LoadingIcon";
import { objectToArrayWithId } from "../../../helpers/objects";
import TokenNotification from "../../../components/TokenNotification/TokenNotification";
import { getDrinkImageUrl } from "../../../helpers/cloudinary";
import styles from "./DrinkInfo.module.css";
import OptionsContext from "../../../context/optionsContext";
import HiddenPriceIcon from "../../../components/HiddenPriceIcon/HiddenPriceIcon";

const methodLabels = {
  shake: "Shake",
  mix: "Mix",
};

const typeLabels = {
  shot: "Shot",
  short: "Short",
  long: "Long",
  premium: "Premium",
};

const glassLabels = {
  wine: "Wine glass",
  low: "Lowball",
  short: "Lowball",
  high: "Highball",
};

const typeDescriptions = {
  shot: "Mała porcja drinka, zwykle podawana w kieliszku i wypijana w kilku łykach.",
  short:
    "Drink o mniejszej objętości, często serwowany z lodem w niskiej szklance. Kategoria nie określa sama w sobie mocy.",
  long:
    "Większa porcja drinka, zwykle z lodem i dodatkiem napoju, podawana w wysokiej szklance.",
  premium:
    "Kategoria Premium w menu. Sama nazwa nie określa mocy ani metody przygotowania — szczegóły znajdziesz w opisie i składzie.",
};

const methodDescriptions = {
  shake:
    "Składniki wstrząsa się w shakerze, zwykle z lodem, aby je połączyć i schłodzić. Następnie drink przelewa się do szkła.",
  mix:
    "Składniki miesza się spokojnie, aby je połączyć i schłodzić bez intensywnego napowietrzania.",
};

const glassDescriptions = {
  wine:
    "Kieliszek przeznaczony do mniejszej porcji. Kształt szkła wpływa na sposób podania i odbiór aromatu.",
  low:
    "Niska, szeroka szklanka — często wybierana do krótszych drinków lub podania z lodem.",
  short:
    "Niska, szeroka szklanka — często wybierana do krótszych drinków lub podania z lodem.",
  high:
    "Wysoka szklanka na większą porcję, często z lodem i dodatkiem napoju.",
};

const formatPrice = (price) => (Number(price) || 0).toLocaleString("pl-PL");

function DrinkImage({ cocktail }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = getDrinkImageUrl(cocktail);

  if (!image || imageFailed) {
    return (
      <div className={styles.imageFallback} role="img" aria-label="Brak zdjęcia drinka">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 3h14l-5.5 8v7.5h-3V11L5 3Z" />
          <path d="M8 7h8M8.5 21h7" />
        </svg>
        <span>Zdjęcie niedostępne</span>
      </div>
    );
  }

  return (
    <img
      className={styles.productImage}
      src={image}
      alt={cocktail.name ? `Drink ${cocktail.name}` : "Zdjęcie drinka"}
      onError={() => setImageFailed(true)}
    />
  );
}

function IngredientGroup({ title, items, showAmount, accessory = false }) {
  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  return (
    <section className={styles.ingredientGroup}>
      <h3>{title}</h3>
      <ul className={styles.ingredientList}>
        {items.map((item, index) => (
          <li className={styles.ingredient} key={`${item.name}-${index}`}>
            <span className={styles.ingredientName}>{item.name}</span>
            {showAmount && (
              <span className={styles.ingredientAmount}>
                {accessory ? `×${item.ml}` : `${item.ml} ml`}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function DrinkInfo() {
  const { id } = useParams();
  const [auth] = useAuth();
  const { showPrices } = useContext(OptionsContext);
  const [activeBill, setActiveBill] = useState(null);
  const [cocktail, setCocktail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tokenInactive, setTokenInactive] = useState(false);
  const [toastActive, setToastActive] = useState(false);
  const [rating, setRating] = useState("10");
  const [quantity, setQuantity] = useState("1");

  const fetchDrink = async () => {
    try {
      const res = await axios.get(`/cocktails/${id}.json`);
      setCocktail(res.data);
      if (auth && res.data && res.data.users && res.data.users[auth.userId]) {
        setRating(res.data.users[auth.userId]);
      }
    } catch (ex) {
      alert(JSON.stringify(ex.response));
    }
    setLoading(false);
  };

  const fetchBill = async () => {
    try {
      const res = await axios.get("/bills.json");
      const bill = objectToArrayWithId(res.data).find(
        (item) =>
          Number(item.status) === 1 && auth && item.user_id === auth.userId
      );
      setActiveBill(bill || null);
    } catch (ex) {
      setActiveBill(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDrink();
    fetchBill();
  }, []);

  const isBillActive = async () => {
    try {
      const res = await axios.get("/bills.json");
      return objectToArrayWithId(res.data).some(
        (bill) =>
          Number(bill.status) === 1 && bill.user_id === auth.userId
      );
    } catch (ex) {
      return false;
    }
  };

  const handleAddToBill = async () => {
    if (await isBillActive()) {
      setLoading(true);
      const items = {
        name: cocktail.name,
        price: cocktail.price,
        quantity,
        status: "3",
        drinkId: id,
        user: auth.userId,
      };
      try {
        await axios.post(
          `/bills/${activeBill.id}/items.json?auth=${auth.token}`,
          items
        );
        setToastActive({
          message: "Pomyślnie dodano drinka do rachunku!",
          tittle: "Gratulacje",
          closeButtonColor: "primary",
          closeButtonMessage: "Świetnie",
          tittleColor: "success",
        });
      } catch (ex) {
        setTokenInactive(true);
      }
      fetchBill();
    } else {
      setToastActive({
        message: "Nie masz aktywnego rachunku",
        tittle: "Błąd",
        closeButtonColor: "primary",
        closeButtonMessage: "Rozumiem",
        tittleColor: "danger",
      });
      fetchBill();
    }
  };

  const rateDrink = async () => {
    setLoading(true);
    try {
      await axios.patch(`/cocktails/${id}/users.json?auth=${auth.token}`, {
        [auth.userId]: rating,
      });
      const res = await axios.get(`/cocktails/${id}.json`);
      const ratings = Object.values(res.data.users || {});
      const ratingsSum = ratings.reduce(
        (sum, score) => sum + parseInt(score, 10),
        0
      );
      const average = ratings.length ? ratingsSum / ratings.length : 0;
      await axios.patch(`/cocktails/${id}.json?auth=${auth.token}`, {
        rating: average % 1 === 0 ? average.toFixed(0) : average.toFixed(1),
      });
      setToastActive({
        message:
          Number(rating) >= 5
            ? "Dziękujemy za ocenę drinka. Twoja opinia została wzięta pod uwagę w ogólnej ocenie :D"
            : "Dziękujemy za ocenę drinka. Przykro nam że produkt ci nie odpowiada. Postaramy się poprawić :)",
        tittle: "Dziękujemy",
        closeButtonColor: "primary",
        closeButtonMessage: "Fajnie",
        tittleColor: "success",
      });
      fetchDrink();
    } catch (ex) {
      setTokenInactive(true);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <LoadingIcon />
      </div>
    );
  }

  if (!cocktail) {
    return (
      <main className={styles.page}>
        <Link to="/drinks" className={styles.backLink}>
          <span className={styles.backArrow} aria-hidden="true">←</span>
          <span className={styles.backLinkLabel}>Wróć do drinków</span>
        </Link>
        <div className={styles.notFound}>
          <h1>Nie znaleziono produktu</h1>
          <p>Ten drink jest niedostępny lub został usunięty.</p>
        </div>
      </main>
    );
  }

  const showIngredientAmounts = auth && Number(auth.perm) > 0;
  const hasIngredients = [
    cocktail.alcohols,
    cocktail.fillers,
    cocktail.accessories,
  ].some((items) => Array.isArray(items) && items.length > 0);

  return (
    <main className={styles.page}>
      <Link to="/drinks" className={styles.backLink}>
        <span className={styles.backArrow} aria-hidden="true">←</span>
        <span className={styles.backLinkLabel}>Wróć do drinków</span>
      </Link>

      <section className={styles.productHero}>
        <div className={styles.heroImage}>
          <DrinkImage cocktail={cocktail} />
          <span className={styles.imageLabel}>DRAGAN BAR · KARTA DRINKÓW</span>
        </div>

        <div className={styles.heroContent}>
          <div className={styles.productEyebrow}>
            <span>POZYCJA Z MENU</span>
            <span className={styles.ratingSummary}>
              <span aria-hidden="true">★</span>
              {cocktail.rating ? `${cocktail.rating}/10` : "Brak ocen"}
            </span>
          </div>
          <h1>{cocktail.name}</h1>
          <p className={styles.description}>
            {cocktail.description || "Brak opisu dla tego produktu."}
          </p>

          <div className={styles.priceBlock}>
            <span>Cena</span>
            <strong aria-label={showPrices ? undefined : "Cena ukryta"}>
              {showPrices
                ? `${formatPrice(cocktail.price)} zł`
                : <HiddenPriceIcon />}
            </strong>
          </div>

          <section className={styles.orderPanel}>
            {auth && activeBill ? (
              <>
                <div className={styles.orderMessage}>
                  <span className={styles.activeDot} />
                  <div>
                    <strong>Rachunek jest otwarty</strong>
                    <span>Możesz dodać ten produkt do zamówienia.</span>
                  </div>
                </div>
                <ModalNotificationButton
                  style={{ fontSize: "0.95rem" }}
                  width="100"
                  buttonText="Dodaj do rachunku"
                  confirmation="Dodaj"
                  message={
                    <div className={styles.quantityPrompt}>
                      <p>
                        Czy chcesz dodać <strong>{cocktail.name}</strong> do
                        rachunku?
                      </p>
                      <label htmlFor="drinkQuantity">Liczba sztuk</label>
                      <select
                        id="drinkQuantity"
                        value={quantity}
                        onChange={(event) => setQuantity(event.target.value)}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((amount) => (
                          <option key={amount} value={amount}>
                            {amount}
                          </option>
                        ))}
                      </select>
                    </div>
                  }
                  buttonColor="primary"
                  onConfirm={handleAddToBill}
                />
              </>
            ) : auth ? (
              <div className={`${styles.orderMessage} ${styles.orderWarning}`}>
                <span className={styles.warningMark}>!</span>
                <div>
                  <strong>Nie masz otwartego rachunku</strong>
                  <span>Otwórz rachunek w opcjach profilu, aby zamawiać.</span>
                </div>
              </div>
            ) : (
              <div className={`${styles.orderMessage} ${styles.orderWarning}`}>
                <span className={styles.warningMark}>!</span>
                <div>
                  <strong>Zaloguj się, aby zamówić</strong>
                  <span>Dodawanie produktów do rachunku wymaga logowania.</span>
                </div>
              </div>
            )}
          </section>
        </div>
      </section>

      <section className={styles.detailsSection}>
        <header className={styles.sectionHeading}>
          <span className={styles.sectionEyebrow}>POZNAJ DRINKA</span>
          <h2>Szczegóły produktu</h2>
        </header>
        <div className={styles.factsGrid}>
          <article className={styles.factCard}>
            <span className={styles.factLabel}>Typ drinka</span>
            <strong>{typeLabels[cocktail.type] || cocktail.type || "—"}</strong>
            <details className={styles.factHelp}>
              <summary>Co to znaczy?</summary>
              <p>
                {typeDescriptions[cocktail.type] ||
                  "Typ określa kategorię drinka w karcie."}
              </p>
            </details>
          </article>
          <article className={styles.factCard}>
            <span className={styles.factLabel}>Metoda przygotowania</span>
            <strong>{methodLabels[cocktail.method] || cocktail.method || "—"}</strong>
            <details className={styles.factHelp}>
              <summary>Co to znaczy?</summary>
              <p>
                {methodDescriptions[cocktail.method] ||
                  "Metoda opisuje sposób łączenia składników."}
              </p>
            </details>
          </article>
          <article className={styles.factCard}>
            <span className={styles.factLabel}>Podanie</span>
            <strong>{glassLabels[cocktail.glass] || cocktail.glass || "—"}</strong>
            <details className={styles.factHelp}>
              <summary>Co to znaczy?</summary>
              <p>
                {glassDescriptions[cocktail.glass] ||
                  "Informacja wskazuje rodzaj szkła używanego do podania drinka."}
              </p>
            </details>
          </article>
        </div>
      </section>

      {hasIngredients && (
        <section className={styles.ingredientsSection}>
          <header className={styles.sectionHeading}>
            <span className={styles.sectionEyebrow}>SKŁAD</span>
            <h2>Składniki</h2>
            {showIngredientAmounts && (
              <p>Ilości składników widoczne dla obsługi.</p>
            )}
          </header>
          <div className={styles.ingredientGroups}>
            <IngredientGroup
              title="Alkohole"
              items={cocktail.alcohols}
              showAmount={showIngredientAmounts}
            />
            <IngredientGroup
              title="Napoje"
              items={cocktail.fillers}
              showAmount={showIngredientAmounts}
            />
            <IngredientGroup
              title="Dodatki"
              items={cocktail.accessories}
              showAmount={showIngredientAmounts}
              accessory
            />
          </div>
        </section>
      )}

      <section className={styles.ratingSection}>
        <div>
          <span className={styles.sectionEyebrow}>TWOJA OPINIA</span>
          <h2>Oceń ten produkt</h2>
          <p>Twoja ocena pomaga innym wybrać drinka.</p>
        </div>
        {auth ? (
          <div className={styles.ratingForm}>
            <label htmlFor="drinkRating">Twoja ocena</label>
            <select
              id="drinkRating"
              value={rating}
              onChange={(event) => setRating(event.target.value)}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                <option key={score} value={score}>
                  {score} / 10
                </option>
              ))}
            </select>
            <button
              className="btn btn-success"
              type="button"
              onClick={rateDrink}
            >
              Zapisz ocenę
            </button>
          </div>
        ) : (
          <p className={styles.ratingLogin}>Zaloguj się, aby dodać ocenę.</p>
        )}
      </section>

      <ModalNotification
        showNotification={Boolean(toastActive)}
        onClose={() => setToastActive(false)}
        message={toastActive && toastActive.message}
        tittle={toastActive && toastActive.tittle}
        closeButtonColor={toastActive && toastActive.closeButtonColor}
        closeButtonMessage={toastActive && toastActive.closeButtonMessage}
        tittleColor={toastActive && toastActive.tittleColor}
        confirmation={toastActive && toastActive.confirmation}
      />
      <TokenNotification
        showNotification={tokenInactive}
        onClose={() => setTokenInactive(false)}
      />
    </main>
  );
}
