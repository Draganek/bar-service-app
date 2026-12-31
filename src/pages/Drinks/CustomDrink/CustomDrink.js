import React from "react";
import { useContext, useEffect, useState } from "react";
import useAuth from "../../../hooks/useAuth";
import axios from "../../../axios";
import ModalNotificationButton from "../../../components/ModalNotificationButton/ModalNotificationButton";
import ModalNotification from "../../../components/ModalNotification/ModalNotification";
import LoadingIcon from "../../../UI/LoadingIcon/LoadingIcon";
import { objectToArrayWithId } from "../../../helpers/objects";
import TokenNotification from "../../../components/TokenNotification/TokenNotification";
import imageCustom from "../../../assets/images/custom2.jpg";
import useWebsiteTitle from "../../../hooks/useWebsiteTitle";
import styles from "./CustomDrink.module.css";
import OptionsContext from "../../../context/optionsContext";
import HiddenPriceIcon from "../../../components/HiddenPriceIcon/HiddenPriceIcon";

export default function CustomDrink(props) {
  const [auth] = useAuth();
  const { showPrices } = useContext(OptionsContext);
  const [drink, setDrink] = useState({
    type: "any",
    power: "any",
    description: "Chciałbym dobrego drina.",
    price: "5",
  });
  const [activeBill, setActiveBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [tokenInactive, setTokenInactive] = useState(false);
  const [toastActive, setToastActive] = useState(false);
  useWebsiteTitle("Własny drink");

  const fetchBill = async () => {
    try {
      const res = await axios.get(`/bills.json`);
      const bill = objectToArrayWithId(res.data).filter(
        (bill) => parseInt(bill.status) === 1 && bill.user_id === auth.userId
      );
      setActiveBill(bill[0]);
    } catch (ex) {}
    setLoading(false);
  };

  useEffect(() => {
    fetchBill();
  }, []);

  const isBillActive = async () => {
    try {
      const res = await axios.get(`/bills.json`);
      const bill = objectToArrayWithId(res.data).filter(
        (bill) => parseInt(bill.status) === 1 && bill.user_id === auth.userId
      );
      if (Number(bill.length) > 0) {
        return true;
      } else {
        return false;
      }
    } catch (ex) {}
    return false;
  };

  const handleAddToBill = async (props) => {
    if (await isBillActive()) {
      setLoading(true);
      const items = {
        name: "Custom",
        price: showPrices ? drink.price : "5",
        quantity: "1",
        status: "3",
        drinkId: "custom",
        type: drink.type,
        power: drink.power,
        description: drink.description,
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

  const handleInput = (value, field) => {
    if (field === "price") {
      if (value === "") {
        setDrink((prevState) => ({
          ...prevState,
          [field]: "",
        }));
      } else {
        const parsedPrice = parseInt(value, 10);
        if (Number.isNaN(parsedPrice)) {
          setDrink((prevState) => ({
            ...prevState,
            [field]: "",
          }));
        } else if (parsedPrice > 50) {
          setDrink((prevState) => ({
            ...prevState,
            [field]: "50",
          }));
        } else {
          setDrink((prevState) => ({
            ...prevState,
            [field]: parsedPrice.toString(),
          }));
        }
      }
    } else {
      setDrink((prevState) => ({ ...prevState, [field]: value }));
    }
  };

  return loading ? (
    <div className={styles.loading}>
      <LoadingIcon />
    </div>
  ) : (
    <main className={styles.page}>
      <header className={styles.intro}>
        <div>
          <p className={styles.eyebrow}>DRINK NA ZAMÓWIENIE</p>
          <h1>Zaprojektuj własny smak.</h1>
          <p className={styles.introText}>
            {showPrices
              ? "Podaj swoje preferencje, wybierz budżet i zostaw resztę barowi."
              : "Podaj swoje preferencje i zostaw resztę barowi."}
          </p>
        </div>
      </header>

      <div className={styles.builder}>
        <aside className={styles.preview}>
          <div className={styles.imageWrap}>
            <img src={imageCustom} alt="Własny drink" />
            <div className={styles.imageShade} aria-hidden="true" />
            <p className={styles.previewLabel}>TWÓJ PROJEKT</p>
            <h2>Custom Cocktail</h2>
          </div>

          <div className={styles.previewDetails}>
            <div>
              <span>Typ</span>
              <strong>
                {drink.type === "any"
                  ? "Dowolny"
                  : drink.type === "shot"
                  ? "Shot"
                  : drink.type === "short"
                  ? "Short"
                  : "Long"}
              </strong>
            </div>
            <div>
              <span>Stężenie</span>
              <strong>
                {drink.power === "any"
                  ? "Dowolne"
                  : drink.power === "high"
                  ? "Duże"
                  : drink.power === "midium"
                  ? "Średnie"
                  : "Małe"}
              </strong>
            </div>
            <div>
              <span>Budżet</span>
              <strong aria-label={showPrices ? undefined : "Budżet ukryty"}>
                {showPrices ? `${drink.price || "—"} zł` : <HiddenPriceIcon />}
              </strong>
            </div>
          </div>
        </aside>

        <section className={styles.formPanel}>
          <div className={styles.formHeader}>
            <div>
              <p className={styles.panelEyebrow}>USTAWIENIA</p>
              <h2>Co lubisz najbardziej?</h2>
            </div>
          </div>

          <div className={styles.form}>
            <div className="row">
              <div className="col-12 col-md-6">
                <label htmlFor="custom-drink-type" className={styles.fieldLabel}>
                  Typ drinka
                </label>
                <select
                  id="custom-drink-type"
                  className={`custom-select ${styles.field}`}
                  value={drink.type}
                  onChange={(e) => handleInput(e.target.value, "type")}
                >
                  <option value="any">Dowolny</option>
                  <option value="shot">Shot</option>
                  <option value="short">Short</option>
                  <option value="long">Long</option>
                </select>
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="custom-drink-power" className={styles.fieldLabel}>
                  Stężenie alkoholu
                </label>
                <select
                  id="custom-drink-power"
                  className={`custom-select ${styles.field}`}
                  value={drink.power}
                  onChange={(e) => handleInput(e.target.value, "power")}
                >
                  <option value="any">Dowolne</option>
                  <option value="high">Duże</option>
                  <option value="midium">Średnie</option>
                  <option value="low">Małe</option>
                </select>
              </div>
            </div>

            <div className={styles.descriptionField}>
              <div className={styles.fieldHeading}>
                <label htmlFor="custom-drink-description" className={styles.fieldLabel}>
                  Opis preferencji
                </label>
                <span>{drink.description.length} znaków</span>
              </div>
              <textarea
                id="custom-drink-description"
                className={`form-control ${styles.textarea}`}
                value={drink.description}
                placeholder="Np. chce coś świeżego, lekko słodkiego i bez zbyt mocnego alkoholu..."
                onChange={(e) => handleInput(e.target.value, "description")}
              />
            </div>

            {showPrices && (
              <>
                <div className={styles.budgetRow}>
                  <div>
                    <label htmlFor="custom-drink-price" className={styles.fieldLabel}>
                      Budżet
                    </label>
                    <div className={styles.priceInput}>
                      <input
                        id="custom-drink-price"
                        value={drink.price}
                        onChange={(e) => handleInput(e.target.value, "price")}
                        type="number"
                        min="5"
                        max="50"
                        className="form-control"
                      />
                      <span>zł</span>
                    </div>
                  </div>
                  <p>Zakres: 5–50 zł</p>
                </div>

                {(parseInt(drink.price) < 5 || drink.price === "NaN" || drink.price === "") && (
                  <p className={styles.priceError} role="alert">
                    Minimalna cena to 5 zł.
                  </p>
                )}
              </>
            )}

            <div className={styles.orderStatus}>
              {!error && message ? (
                <p className={styles.statusSuccess}>{message}</p>
              ) : auth ? (
                activeBill && activeBill.status === "1" ? (
                  <p className={styles.statusSuccess}>
                    Masz otwarty rachunek i możesz złożyć zamówienie.
                  </p>
                ) : (
                  <p className={styles.statusWarning}>
                    Nie masz otwartego rachunku. Otwórz go w profilu.
                  </p>
                )
              ) : (
                <p className={styles.statusDanger}>
                  Zaloguj się, aby zamówić własnego drinka.
                </p>
              )}
            </div>

            {auth && activeBill && activeBill.status === "1" && (
              <div className={styles.orderAction}>
                <ModalNotificationButton
                  disabled={showPrices && (parseInt(drink.price) < 5 || drink.price === "NaN" || drink.price === "")}
                  width="100"
                  buttonText="Zamów własnego drinka"
                  confirmation="Zamawiam"
                  message="Czy na pewno chcesz poprosić o przygotowanie tego drinka?"
                  buttonColor="primary"
                  onConfirm={handleAddToBill}
                />
              </div>
            )}
          </div>
        </section>
      </div>
      <ModalNotification
        showNotification={toastActive}
        onClose={(e) => setToastActive(false)}
        message={toastActive.message}
        tittle={toastActive.tittle}
        closeButtonColor={toastActive.closeButtonColor}
        closeButtonMessage={toastActive.closeButtonMessage}
        tittleColor={toastActive.tittleColor}
        confirmation={toastActive.confirmation}
      />
      <TokenNotification
        showNotification={tokenInactive}
        onClose={() => {
          setTokenInactive(false);
        }}
      />
    </main>
  );
}
