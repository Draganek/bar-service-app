import { useState, useEffect } from "react";
import axios from "../../../axios";
import { objectToArrayWithId } from "../../../helpers/objects";
import DrinkCard from "../DrinkCard/DrinkCard";
import LoadingIcon from "../../../UI/LoadingIcon/LoadingIcon";
import useAuth from "../../../hooks/useAuth";
import useWebsiteTitle from "../../../hooks/useWebsiteTitle";
import styles from "./AllDrinks.module.css";

const getCocktailCountLabel = (count) => {
  if (count === 1) {
    return "drink";
  }
  if (
    count % 10 >= 2 &&
    count % 10 <= 4 &&
    (count % 100 < 12 || count % 100 > 14)
  ) {
    return "drinki";
  }
  return "drinków";
};

export default function AllDrinks(props) {
  const [auth] = useAuth();
  const userId = auth ? auth.userId : null;
  const [search, setSearch] = useState("");
  const [allCocktails, setAllCoctails] = useState([]);
  const [cocktails, setCoctails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cocktailsType, setCoctailsType] = useState("0");
  const [sorting, setSorting] = useState('old');
  const [activeBill, setActiveBill] = useState(null);
  const [billError, setBillError] = useState("");

  useWebsiteTitle("Karta drinków");

  const fetchDrinks = async () => {
    try {
      const res = await axios.get("/cocktails.json");
      const newData = objectToArrayWithId(res.data).filter(
        (cocktail) => cocktail.status === "1"
      );
      setAllCoctails(newData);
      setCoctails(newData);
    } catch (ex) {
      alert(JSON.stringify(ex.response));
    }
    setLoading(false);
  };

  const sortCocktails = (cocktails) => {

    if (sorting === "new") {
      return cocktails.reverse();
    }
    if (sorting === "cheap") {
      return cocktails.sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sorting === "expensive") {
      return cocktails.sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (sorting === "rating") {
      return cocktails.sort((a, b) => {
        const ratingA = a.rating !== undefined ? Number(a.rating) : 0;
        const ratingB = b.rating !== undefined ? Number(b.rating) : 0;
        return ratingB - ratingA;
      });
    }
    else {
      return cocktails;
    }
  }

  const SearchCocktails = () => {
    let newCocktails = allCocktails.filter((drink) =>
      drink.name.toUpperCase().includes(search.toUpperCase())
    );
    if (cocktailsType !== "0") {
      newCocktails = newCocktails.filter((drink) =>
        drink.type.includes(cocktailsType)
      );
    }
    setCoctails(sortCocktails(newCocktails));
  };

  useEffect(SearchCocktails, [search, cocktailsType, sorting]);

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

  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <div>
          <p className={styles.eyebrow}>DRAGAN BAR / KARTA</p>
          <h1>Znajdź swój kolejny ulubiony drink.</h1>
          <p className={styles.introText}>
            Przeglądaj menu, wybierz kategorię i znajdź coś na swój nastrój.
          </p>
        </div>
      </header>

      {billError && (
        <div className="alert alert-danger" role="alert">
          {billError}
        </div>
      )}

      <section className={styles.filters} aria-label="Filtrowanie menu">
        <div className={styles.searchField}>
          <span className={styles.searchIcon} aria-hidden="true">
            <svg viewBox="0 0 20 20">
              <circle cx="8.5" cy="8.5" r="5.5" />
              <path d="m13 13 4 4" />
            </svg>
          </span>
          <input
            type="search"
            aria-label="Wyszukaj drinka"
            placeholder="Wyszukaj po nazwie..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              className={styles.clearSearch}
              aria-label="Wyczyść wyszukiwanie"
              onClick={() => setSearch("")}
            >
              ×
            </button>
          )}
        </div>

        <div className={styles.filterSelects}>
          <label className={styles.selectField}>
            <span>Typ drinka</span>
            <select
              value={cocktailsType}
              onChange={(e) => setCoctailsType(e.target.value)}
              className="custom-select"
            >
              <option value="0">Wszystkie typy</option>
              <option value="shot">Shot</option>
              <option value="short">Short</option>
              <option value="long">Long</option>
              <option value="premium">Premium</option>
            </select>
          </label>

          <label className={styles.selectField}>
            <span>Sortuj według</span>
            <select
              value={sorting}
              onChange={(e) => setSorting(e.target.value)}
              className="custom-select"
            >
              <option value="old">Najstarsze</option>
              <option value="new">Najnowsze</option>
              <option value="cheap">Najtańsze</option>
              <option value="expensive">Najdroższe</option>
              <option value="rating">Najwyżej oceniane</option>
            </select>
          </label>
        </div>
      </section>

      <div className={styles.resultsHeading}>
        <h2>Nasze menu</h2>
        {!loading && (
          <span>
            {cocktails.length} {getCocktailCountLabel(cocktails.length)}
          </span>
        )}
      </div>

      {loading ? (
        <div className={styles.loading}>
          <LoadingIcon />
        </div>
      ) : cocktails.length > 0 ? (
        <div className={styles.drinkGrid}>
          {cocktails.map((drink) => (
            <DrinkCard
              key={drink.id}
              drink={drink}
              link={`/drinks/show/${drink.id}`}
              activeBill={activeBill}
            />
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon} aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m15.5 15.5 5 5" />
            </svg>
          </span>
          <h3>Nie znaleziono drinków</h3>
          <p>Spróbuj zmienić wyszukiwaną frazę lub wybrać inną kategorię.</p>
          <button
            type="button"
            className={styles.resetButton}
            onClick={() => {
              setSearch("");
              setCoctailsType("0");
            }}
          >
            Wyczyść filtry
          </button>
        </div>
      )}
    </main>
  );
}
