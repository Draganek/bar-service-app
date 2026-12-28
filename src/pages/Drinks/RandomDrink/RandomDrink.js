import { useState, useEffect } from "react";
import axios from "../../../axios";
import { objectToArrayWithId } from "../../../helpers/objects";
import LoadingIcon from "../../../UI/LoadingIcon/LoadingIcon";
import randomDrinkImage from "../../../assets/images/random.jpg";
import DrinkCard from "../DrinkCard/DrinkCard";
import useAuth from "../../../hooks/useAuth";
import styles from "./RandomDrink.module.css";

export default function RandomDrink(props) {
  const [auth] = useAuth();
  const userId = auth ? auth.userId : null;
  const [loadingTime] = useState(2);
  const [loadingDrink, setLoadingDrink] = useState(false);
  const [text, setText] = useState("");
  const [allCocktails, setAllCoctails] = useState([]);
  const [cocktails, setCoctails] = useState([]);
  const [drawtedDrink, setDrawtedDrink] = useState();
  const [loading, setLoading] = useState(true);
  const [cocktailsType, setCoctailsType] = useState("0");
  const [activeBill, setActiveBill] = useState(null);
  const [billError, setBillError] = useState("");

  const fetchDrinks = async () => {
    try {
      const res = await axios.get("/cocktails.json");
      const newData = objectToArrayWithId(res.data).filter(
        (cocktail) => cocktail.status === "1");
      setAllCoctails(newData)
      setCoctails(newData);
      setLoading(false);
    } catch (ex) {
      alert(JSON.stringify(ex.response));
    }
  };

  const handleClick = () => {
    if (!cocktails.length) {
      return;
    }

    setLoadingDrink(true);
    setTimeout(() => {
      handleRandomDrink();
    }, loadingTime * 1000);
    IterateNames();
  };

  const IterateNames = (i = 0) => {
    setText(cocktails[Math.floor(Math.random() * cocktails.length)].name);
    if (i < loadingTime * 8 - 1) {
      setTimeout(function () {
        IterateNames(i + 1);
      }, 125);
    }
  };

  const handleRandomDrink = () => {
    const losowyIndex = Math.floor(Math.random() * cocktails.length);
    setDrawtedDrink(cocktails[losowyIndex]);
    setLoadingDrink(false);
  };

  useEffect(() => {
    fetchDrinks();
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (!userId) {
      setActiveBill(null);
      setBillError("");
      return () => {
        cancelled = true;
      };
    }

    const fetchActiveBill = async () => {
      try {
        const res = await axios.get("/bills.json");
        const bills = objectToArrayWithId(res.data || {});
        const bill = bills.find(
          (item) =>
            String(item.status) === "1" && item.user_id === userId
        );

        if (!cancelled) {
          setActiveBill(bill || null);
          setBillError("");
        }
      } catch (error) {
        if (!cancelled) {
          setActiveBill(null);
          setBillError(error.message || "Nie udało się sprawdzić rachunku.");
        }
      }
    };

    fetchActiveBill();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const specifyCoctails = () => {

    if (cocktailsType !== "0") {
      const newCocktails = allCocktails.filter((drink) =>
        drink.type.includes(cocktailsType)
      );
      setCoctails(newCocktails);
    } else {
      setCoctails(allCocktails)
    }
  };

  useEffect(() => {
    specifyCoctails();
  }, [cocktailsType]);


  return loading ? (
    <div className={`container ${styles.loading}`}>
      <LoadingIcon />
    </div>
  ) : (
    <div className={`container my-4 ${styles.page}`}>
      {billError && (
        <div className="alert alert-danger" role="alert">
          {billError}
        </div>
      )}

      <header className={styles.intro}>
        <div>
          <p className={styles.eyebrow}>LOSOWANIE DRINKÓW</p>
          <h1>Odkryj swój następny ulubiony smak.</h1>
          <p className={styles.introText}>
            Wybierz kategorię lub zostaw wszystkie możliwości otwarte i zdaj
            się na los.
          </p>
        </div>

      </header>

      <div className={`row ${styles.contentRow}`}>
        <div className={`col-12 col-lg-4 mb-3 ${styles.controlsColumn}`}>
          <section className={styles.controls}>
            <p className={styles.panelEyebrow}>USTAWIENIA</p>
            <h2>Na co masz ochotę?</h2>
            <p className={styles.panelText}>
              Ogranicz losowanie do wybranego typu albo sprawdź pełną kartę.
            </p>

            <label htmlFor="random-drink-type" className={styles.selectLabel}>
              Typ drinka
            </label>
            <select
              id="random-drink-type"
              disabled={loadingDrink}
              value={cocktailsType}
              onChange={(e) => setCoctailsType(e.target.value)}
              className={`custom-select ${styles.typeSelect}`}
            >
              <option value="0">Wszystkie typy</option>
              <option value="shot">Shot</option>
              <option value="short">Short</option>
              <option value="long">Long</option>
              <option value="premium">Premium</option>
            </select>

            {!cocktails.length && (
              <p className={styles.emptyFilter} role="status">
                Brak drinków w wybranej kategorii.
              </p>
            )}

            <button
              onClick={handleClick}
              className={`btn btn-primary btn-lg btn-block ${styles.drawButton}`}
              disabled={loadingDrink || !cocktails.length}
            >
              {loadingDrink ? "Losowanie w toku..." : "Losuj drinka"}
            </button>
            <p className={styles.helperText}>
              W każdej chwili możesz zmienić kategorię i spróbować ponownie.
            </p>
          </section>
        </div>

        <div className={`col-12 col-lg-8 mb-3 ${styles.resultColumn}`}>
          <section className={styles.result}>
            <div className={styles.resultHeader}>
              <div>
                <p className={styles.panelEyebrow}>TWOJA PROPOZYCJA</p>
                <h2>{loadingDrink ? "Szukamy czegoś dobrego" : "Wynik losowania"}</h2>
              </div>
              <span className={styles.resultStatus}>
                {loadingDrink ? "Losujemy" : drawtedDrink ? "Gotowe" : "Czekamy"}
              </span>
            </div>

            <div className={styles.resultBody}>
              {loadingDrink ? (
                <div className={styles.drawing} role="status" aria-live="polite">
                  <LoadingIcon color="danger" />
                  <p>Trwa losowanie...</p>
                  <span>{text}</span>
                </div>
              ) : drawtedDrink ? (
                <div className={styles.drinkResult}>
                  <DrinkCard
                    drink={drawtedDrink}
                    link={`/drinks/show/${drawtedDrink.id}`}
                    activeBill={activeBill}
                  />
                </div>
              ) : (
                <div className={styles.placeholder}>
                  <img src={randomDrinkImage} alt="" />
                  <h3>Gotowy na niespodziankę?</h3>
                  <p>Twoja propozycja pojawi się tutaj.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
