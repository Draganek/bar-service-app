import axios from "../../../../axios";
import { useEffect, useState } from "react";
import { Link, useRouteMatch } from "react-router-dom";
import { objectToArrayWithId } from "../../../../helpers/objects";
import useAuth from "../../../../hooks/useAuth";
import ModalNotification from "../../../../components/ModalNotificationButton/ModalNotificationButton";
import LoadingIcon from "../../../../UI/LoadingIcon/LoadingIcon";
import TokenNotification from "../../../../components/TokenNotification/TokenNotification";
import { getDrinkImageUrl } from "../../../../helpers/cloudinary";
import styles from "./DrinkDatabase.module.css";

function DrinkThumbnail({ drink }) {
  const [imageFailed, setImageFailed] = useState(false);
  const image = getDrinkImageUrl(drink);

  if (!image || imageFailed) {
    return (
      <span
        className={styles.thumbnailFallback}
        role="img"
        aria-label="Brak zdjęcia"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 3h14l-5.5 8v7.5h-3V11L5 3Z" />
          <path d="M8 7h8M8.5 21h7" />
        </svg>
      </span>
    );
  }

  return (
    <img
      className={styles.drinkThumbnail}
      src={image}
      alt=""
      loading="lazy"
      onError={() => setImageFailed(true)}
    />
  );
}

export default function DrinkDatabase() {
  const [auth] = useAuth();
  const { url } = useRouteMatch();
  const [cocktails, setCoctails] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("");
  const [tokenInactive, setTokenInactive] = useState(false);
  const [updatingStatuses, setUpdatingStatuses] = useState(false);

  const fetchDrinks = async () => {
    try {
      const res = await axios.get("/cocktails.json");
      const newData = objectToArrayWithId(res.data)
      setCoctails(newData);
    } catch (ex) {
      setError(ex.message);
    }
    setLoading(false)
  };

  const deleteHandler = async (id) => {
    try {
      await axios.delete(`/cocktails/${id}.json?auth=${auth.token}`);
      setCoctails(cocktails.filter((x) => x.id !== id));
    } catch (ex) {
      if (ex.response?.status === 401) {
        setTokenInactive(true)
      } else {
        setError(ex.response?.data?.error || ex.message);
      }
    }
  };

  const setAllDrinkStatuses = async (status) => {
    const drinksToUpdate = cocktails.filter(
      (cocktail) => String(cocktail.status) !== status
    );
    if (!drinksToUpdate.length) {
      return;
    }

    setUpdatingStatuses(true);
    setError("");

    const results = await Promise.all(
      drinksToUpdate.map(async (cocktail) => {
        try {
          await axios.patch(
            `/cocktails/${cocktail.id}.json`,
            { status },
            { params: { auth: auth.token } }
          );
          return { id: cocktail.id, error: null };
        } catch (requestError) {
          return { id: cocktail.id, error: requestError };
        }
      })
    );

    const successfulIds = new Set(
      results.filter((result) => !result.error).map((result) => result.id)
    );
    const failures = results.filter((result) => result.error);

    if (successfulIds.size) {
      setCoctails((currentCocktails) =>
        currentCocktails.map((cocktail) =>
          successfulIds.has(cocktail.id) ? { ...cocktail, status } : cocktail
        )
      );
    }

    if (failures.some((result) => result.error.response?.status === 401)) {
      setTokenInactive(true);
    }
    if (failures.length) {
      const firstError = failures[0].error;
      const detail = firstError.response?.data?.error || firstError.message;
      setError(
        `Nie udało się zmienić statusu ${failures.length} z ${drinksToUpdate.length} drinków. ${detail}`
      );
    }

    setUpdatingStatuses(false);
  };

  const normalizedSearch = search.trim().toLocaleLowerCase("pl-PL");
  const filteredCocktails = cocktails
    .filter((cocktail) =>
      (cocktail.name || "").toLocaleLowerCase("pl-PL").includes(normalizedSearch)
    )
    .filter((cocktail) => typeFilter === "all" || cocktail.type === typeFilter)
    .sort((a, b) => {
      if (sortBy === "name-asc") {
        return (a.name || "").localeCompare(b.name || "", "pl-PL");
      }
      if (sortBy === "name-desc") {
        return (b.name || "").localeCompare(a.name || "", "pl-PL");
      }
      if (sortBy === "price-asc") {
        return (Number(a.price) || 0) - (Number(b.price) || 0);
      }
      if (sortBy === "price-desc") {
        return (Number(b.price) || 0) - (Number(a.price) || 0);
      }
      if (sortBy === "rating-desc") {
        return (Number(b.rating) || 0) - (Number(a.rating) || 0);
      }
      if (sortBy === "active-first") {
        return Number(b.status) - Number(a.status);
      }
      return 0;
    });

  useEffect(() => {
    setLoading(true)
    fetchDrinks();
  }, []);

  return (loading ? <LoadingIcon /> : (
    <section className={styles.database}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>KATALOG / ZARZĄDZANIE</p>
          <h2>Baza drinków</h2>
          <p className={styles.description}>
            {cocktails.length} pozycji w bazie
          </p>
        </div>
        <Link to={`${url}/dodaj`} className={`btn btn-primary ${styles.addButton}`}>
          + Dodaj drink
        </Link>
      </header>

      {error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}

      <div className={styles.toolbar}>
        <label className={styles.searchField}>
          <span className={styles.searchIcon} aria-hidden="true">
            <svg viewBox="0 0 20 20">
              <circle cx="8.5" cy="8.5" r="5.5" />
              <path d="m13 13 4 4" />
            </svg>
          </span>
          <span className={styles.visuallyHidden}>Wyszukaj drinka</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Szukaj po nazwie drinka..."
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
        </label>

        <span className={styles.resultCount}>
          {filteredCocktails.length} / {cocktails.length} wyświetlono
        </span>
      </div>

      <div className={styles.filterControls}>
        <label className={styles.filterField}>
          <span>Rodzaj drinka</span>
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
          >
            <option value="all">Wszystkie rodzaje</option>
            <option value="shot">Shot</option>
            <option value="short">Short</option>
            <option value="long">Long</option>
            <option value="premium">Premium</option>
          </select>
        </label>
        <label className={styles.filterField}>
          <span>Sortowanie</span>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="default">Kolejność z bazy</option>
            <option value="name-asc">Nazwa: A–Z</option>
            <option value="name-desc">Nazwa: Z–A</option>
            <option value="price-asc">Cena: rosnąco</option>
            <option value="price-desc">Cena: malejąco</option>
            <option value="rating-desc">Ocena: najwyższa</option>
            <option value="active-first">Aktywne najpierw</option>
          </select>
        </label>
      </div>

      <div className={styles.bulkControls}>
        <div>
          <strong>Widoczność menu</strong>
          <span>Akcje zbiorcze dotyczą całej bazy, niezależnie od wyszukiwania.</span>
        </div>
        <div className={styles.bulkActions}>
          <ModalNotification
            small
            disabled={updatingStatuses || cocktails.length === 0}
            onConfirm={() => setAllDrinkStatuses("1")}
            message={`Czy na pewno chcesz pokazać wszystkie drinki? Status ${cocktails.length} pozycji zostanie ustawiony jako aktywny.`}
            tittle="Pokaż wszystkie drinki"
            buttonText={updatingStatuses ? "Aktualizuję..." : "Pokaż wszystkie"}
            buttonColor="success"
          />
          <ModalNotification
            small
            disabled={updatingStatuses || cocktails.length === 0}
            onConfirm={() => setAllDrinkStatuses("0")}
            message={`Czy na pewno chcesz ukryć wszystkie drinki? Status ${cocktails.length} pozycji zostanie ustawiony jako ukryty.`}
            tittle="Ukryj wszystkie drinki"
            buttonText={updatingStatuses ? "Aktualizuję..." : "Ukryj wszystkie"}
            buttonColor="danger"
          />
        </div>
      </div>

      {filteredCocktails.length > 0 ? (
        <div className={styles.tableWrap}>
          <table className={`table ${styles.drinkTable}`} aria-label="Baza drinków">
            <thead>
              <tr>
                <th>Nazwa</th>
                <th>Status</th>
                <th>Cena</th>
                <th>Opcje</th>
              </tr>
            </thead>
            <tbody>
              {filteredCocktails.map((cocktail) => (
                <tr key={cocktail.id}>
                  <td className={styles.drinkName}>
                    <DrinkThumbnail drink={cocktail} />
                    <span>{cocktail.name}</span>
                  </td>
                  <td className={styles.statusCell}>
                    <span className={styles.mobileLabel}>Status</span>
                    {parseInt(cocktail.status, 10) === 1 ? (
                      <span className={`${styles.statusBadge} ${styles.active}`}>
                        Aktywny
                      </span>
                    ) : (
                      <span className={`${styles.statusBadge} ${styles.hidden}`}>
                        Ukryty
                      </span>
                    )}
                  </td>
                  <td className={styles.priceCell}>
                    <span className={styles.mobileLabel}>Cena</span>
                    <span>{cocktail.price} zł</span>
                  </td>
                  <td className={styles.actionsCell}>
                    <span className={styles.mobileLabel}>Opcje</span>
                    <div className={styles.rowActions}>
                      <Link
                        to={`/services/drinks_database/edytuj/${cocktail.id}`}
                        className={`btn btn-sm btn-warning ${styles.editButton}`}
                      >
                        Edytuj
                      </Link>
                      <ModalNotification
                        small
                        onConfirm={() => deleteHandler(cocktail.id)}
                        message={`Czy na pewno chcesz usunąć drink ${cocktail.name} z bazy danych?`}
                        tittle="Usuń drink"
                        buttonText="Usuń"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.emptyState}>
          <h3>{cocktails.length ? "Brak wyników wyszukiwania" : "Baza jest pusta"}</h3>
          <p>
            {cocktails.length
              ? "Nie znaleziono drinka o podanej nazwie. Spróbuj innego hasła."
              : "Dodaj pierwszy drink, aby pojawił się w bazie."}
          </p>
          {search && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setSearch("")}
            >
              Wyczyść wyszukiwanie
            </button>
          )}
        </div>
      )}

      <TokenNotification
        showNotification={tokenInactive}
        onClose={() => setTokenInactive(false)}
      />
    </section>)
  );
}
