import React, { useContext, useState, useEffect } from "react";
import axios from "../../../axios";
import {
  Link,
  useParams,
  useHistory,
} from "react-router-dom/cjs/react-router-dom.min";
import { objectToArrayWithId } from "../../../helpers/objects";
import LoadingIcon from "../../../UI/LoadingIcon/LoadingIcon";
import useAuth from "../../../hooks/useAuth";
import ModalNotification from "../../../components/ModalNotificationButton/ModalNotificationButton";
import ModalDialog from "../../../components/ModalNotification/ModalNotification";
import TokenNotification from "../../../components/TokenNotification/TokenNotification";
import { getDrinkImageUrl } from "../../../helpers/cloudinary";
import customDrinkImage from "../../../assets/images/custom2.jpg";
import OptionsContext from "../../../context/optionsContext";
import HiddenPriceIcon from "../../../components/HiddenPriceIcon/HiddenPriceIcon";
import styles from "./BillDetails.module.css";

const billStatuses = {
  0: { label: "Zamknięty", className: styles.billClosed },
  1: { label: "Otwarty", className: styles.billOpen },
  2: { label: "W akceptacji", className: styles.billWaiting },
  3: { label: "Zamykany", className: styles.billClosing },
};

const orderStatuses = {
  0: { label: "Akceptowany", className: styles.orderAccepted },
  1: { label: "Wydany", className: styles.orderDelivered },
  2: { label: "Anulowany", className: styles.orderCancelled },
  3: { label: "W akceptacji", className: styles.orderPending },
};

const formatPrice = (value) => (Number(value) || 0).toLocaleString("pl-PL");

const getOrderStatus = (status) =>
  orderStatuses[Number(status)] || {
    label: "Nieznany",
    className: styles.orderUnknown,
  };

function DrinkOrderImage({ product, cocktails }) {
  const [imageFailed, setImageFailed] = useState(false);
  const cocktail = cocktails[String(product.drinkId)];
  const image =
    product.drinkId === "custom"
      ? customDrinkImage
      : cocktail
        ? getDrinkImageUrl(cocktail)
        : "";

  if (!image || imageFailed) {
    return (
      <div
        className={styles.imageFallback}
        role="img"
        aria-label="Brak zdjęcia drinka"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 3h14l-5.5 8v7.5h-3V11L5 3Z" />
          <path d="M8 7h8M8.5 21h7" />
        </svg>
      </div>
    );
  }

  return (
    <img
      className={styles.orderPhoto}
      src={image}
      alt={product.name ? `Drink ${product.name}` : "Zdjęcie drinka"}
      loading="lazy"
      onError={() => setImageFailed(true)}
    />
  );
}

const BillDetails = () => {
  const { id } = useParams();
  const [auth] = useAuth();
  const { showPrices } = useContext(OptionsContext);
  const [bill, setBill] = useState([]);
  const [loading, setLoading] = useState(true);
  const history = useHistory();
  const [tip, setTip] = useState(0);
  const [tokenInactive, setTokenInactive] = useState(false);
  const [orderSearch, setOrderSearch] = useState("");
  const [cocktails, setCocktails] = useState({});
  const [cocktailsError, setCocktailsError] = useState("");
  const [customOrder, setCustomOrder] = useState(null);

  const fetchBill = async () => {
    try {
      const res = await axios.get(`/bills/${id}.json`);
      setBill(res.data);
    } catch (e) {
      alert(e);
    }
    setLoading(false);
  };

  const fetchCocktails = async () => {
    try {
      const res = await axios.get("/cocktails.json");
      setCocktails(res.data || {});
    } catch (error) {
      setCocktailsError("Nie udało się pobrać zdjęć drinków.");
    }
  };

  const handleDeleteOrder = async (drinkId) => {
    setLoading(true);
    try {
      const res = await axios.get(`/bills/${id}.json`);
      const order = objectToArrayWithId(res.data.items).find(
        (drink) => drink.id === drinkId && Number(drink.status) === 3
      );

      if (order) {
        await axios.delete(
          `/bills/${id}/items/${drinkId}.json?auth=${auth.token}`
        );
      } else {
        alert("Zamówienie zostało już zaakceptowane");
      }
    } catch (ex) {
      setTokenInactive(true);
    }
    fetchBill();
  };

  const handleInputChange = (event) => {
    setTip(event.target.value);
  };

  const handleBill = async (status) => {
    const billChanges = { status };
    const tipAmount = parseInt(tip, 10);
    if (tipAmount > 0) {
      billChanges.tip = tipAmount;
    }
    try {
      await axios.patch(`/bills/${id}.json?auth=${auth.token}`, billChanges);
    } catch (ex) {
      setTokenInactive(true);
    }
    fetchBill();
  };

  useEffect(() => {
    fetchBill();
    fetchCocktails();
  }, []);

  if (loading) {
    return <LoadingIcon />;
  }

  const orders = bill.items ? objectToArrayWithId(bill.items) : [];
  const billStatus = billStatuses[Number(bill.status)] || {
    label: "Nieznany status",
    className: styles.billUnknown,
  };
  const total = orders.reduce((sum, item) => {
    if (Number(item.status) === 2) {
      return sum;
    }

    const quantity = item.quantity == null ? 1 : Number(item.quantity) || 0;
    return sum + (Number(item.price) || 0) * quantity;
  }, Number(bill.tip) || 0);
  const searchTerm = orderSearch.trim().toLocaleLowerCase("pl-PL");
  const visibleOrders = orders
    .map((product, index) => ({ product, index }))
    .filter(({ product }) =>
      `${product.name || ""} ${getOrderStatus(product.status).label}`
        .toLocaleLowerCase("pl-PL")
        .includes(searchTerm)
    );

  const renderOrderActions = (product) => (
    <div className={styles.orderActions}>
      <button
        type="button"
        onClick={() =>
          product.drinkId === "custom"
            ? setCustomOrder(product)
            : history.push(`/drinks/show/${product.drinkId}`)
        }
        className={`btn btn-sm btn-primary ${styles.infoButton}`}
      >
        Info
      </button>
      {Number(product.status) === 3 && (
        <ModalNotification
          dialogClassName={styles.modalDialog}
          small
          buttonText="Usuń"
          message={`Czy na pewno chcesz anulować zamówienie ${product.name}?`}
          onConfirm={() => handleDeleteOrder(product.id)}
        />
      )}
    </div>
  );

  return (
    <main className={styles.page}>
      <Link to="/bills" className={styles.backLink}>
        <span className={styles.backArrow} aria-hidden="true">←</span>
        <span className={styles.backLinkLabel}>Moje rachunki</span>
      </Link>

      <section className={styles.billCard}>
        <header className={styles.billHeader}>
          <div>
            <p className={styles.eyebrow}>PODGLĄD RACHUNKU</p>
            <h1>Rachunek za zamówienia</h1>
          </div>
          <div className={styles.headerActions}>
            <span className={`${styles.billStatus} ${billStatus.className}`}>
              {billStatus.label}
            </span>
            {Number(bill.status) === 1 && bill.items && (
              <ModalNotification
                dialogClassName={styles.modalDialog}
                onConfirm={() => handleBill("3")}
                buttonColor="warning"
                message={
                  <div className={styles.closePrompt}>
                    <p>
                      Czy chcesz poprosić o zamknięcie rachunku? Nie będziesz
                      mógł dalej zamawiać.
                    </p>
                    <label htmlFor="bill-tip">Napiwek (opcjonalnie)</label>
                    <div className={styles.tipInput}>
                      <input
                        id="bill-tip"
                        value={tip}
                        onChange={handleInputChange}
                        type="number"
                        min={0}
                        max={100}
                        step={1}
                      />
                      <span>zł</span>
                    </div>
                  </div>
                }
                small
                buttonText="Poproś o zamknięcie"
              />
            )}
          </div>
        </header>

        <dl className={styles.billMeta}>
          <div>
            <dt>Data</dt>
            <dd>{bill.date || "—"}</dd>
          </div>
          <div>
            <dt>Rozpoczęcie</dt>
            <dd>{bill.startTime || "—"}</dd>
          </div>
          <div>
            <dt>Zakończenie</dt>
            <dd>{bill.endTime || "—"}</dd>
          </div>
        </dl>

        <section className={styles.ordersSection}>
          <header className={styles.sectionHeader}>
            <div>
              <p className={styles.eyebrow}>ZAMÓWIENIA</p>
              <h2>Pozycje rachunku</h2>
            </div>
            {orders.length > 0 && (
              <div className={styles.orderTools}>
                <label className={styles.searchBox}>
                  <span className={styles.visuallyHidden}>
                    Szukaj zamówienia
                  </span>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="8.5" cy="8.5" r="5.5" />
                    <path d="m12.5 12.5 4 4" />
                  </svg>
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(event) => setOrderSearch(event.target.value)}
                    placeholder="Szukaj pozycji"
                  />
                </label>
                <span className={styles.orderCount}>
                  {visibleOrders.length} / {orders.length}
                </span>
              </div>
            )}
          </header>

          {orders.length > 0 ? (
            <>
              {cocktailsError && (
                <p className={styles.imageLoadError} role="status">
                  {cocktailsError}
                </p>
              )}
              <div className={styles.orderList}>
                {visibleOrders.length > 0 ? (
                  visibleOrders.map(({ product, index }) => {
                    const status = getOrderStatus(product.status);

                    return (
                      <article className={styles.orderRow} key={product.id}>
                        <div className={styles.orderImage}>
                          <DrinkOrderImage
                            product={product}
                            cocktails={cocktails}
                          />
                          <span className={styles.orderNumber}>
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <div className={styles.orderIdentity}>
                          <strong className={styles.productName}>
                            {product.name}
                          </strong>
                          <span
                            className={`${styles.orderStatus} ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </div>
                        <div className={styles.orderQuantity}>
                          <span>Ilość</span>
                          <strong>{product.quantity ?? 1} szt.</strong>
                        </div>
                        <div className={styles.orderUnitPrice}>
                          <span>Cena / szt.</span>
                          <strong aria-label={showPrices ? undefined : "Cena ukryta"}>
                            {showPrices
                              ? `${formatPrice(product.price)} zł`
                              : <HiddenPriceIcon />}
                          </strong>
                        </div>
                        {renderOrderActions(product)}
                      </article>
                    );
                  })
                ) : (
                  <p className={styles.noSearchResults}>
                    Brak pozycji pasujących do wyszukiwania.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className={styles.emptyOrders}>
              <h3>Brak zamówień</h3>
              <p>Dodane pozycje pojawią się tutaj.</p>
            </div>
          )}
        </section>

        <footer className={styles.billSummary}>
          {Number(bill.tip) > 0 && (
            <div className={styles.tipRow}>
              <span>Napiwek</span>
              <strong aria-label={showPrices ? undefined : "Napiwek ukryty"}>
                {showPrices
                  ? `${formatPrice(bill.tip)} zł`
                  : <HiddenPriceIcon />}
              </strong>
            </div>
          )}
          <div className={styles.totalRow}>
            <span>Suma rachunku</span>
            <strong aria-label={showPrices ? undefined : "Suma rachunku ukryta"}>
              {showPrices ? `${formatPrice(total)} zł` : <HiddenPriceIcon />}
            </strong>
          </div>
        </footer>
      </section>

      <TokenNotification
        showNotification={tokenInactive}
        onClose={() => {
          setTokenInactive(false);
        }}
      />
      <ModalDialog
        dialogClassName={styles.modalDialog}
        showNotification={Boolean(customOrder)}
        onClose={() => setCustomOrder(null)}
        tittle="Szczegóły własnego drinka"
        tittleColor="primary"
        closeButtonMessage="Zamknij"
        message={
          customOrder && (
            <div className={styles.customInfo}>
              <div className={styles.customInfoRow}>
                <b>Typ drinka</b>
                <span>
                  {{
                    any: "Dowolny",
                    shot: "Shot",
                    short: "Short",
                    long: "Long",
                  }[customOrder.type] ||
                    customOrder.type ||
                    "—"}
                </span>
              </div>
              <div className={styles.customInfoRow}>
                <b>Stężenie alkoholu</b>
                <span>
                  {{
                    any: "Dowolne",
                    high: "Duże",
                    midium: "Średnie",
                    low: "Małe",
                  }[customOrder.power] ||
                    customOrder.power ||
                    "—"}
                </span>
              </div>
              <div className={styles.descriptionBlock}>
                <b>Opis preferencji</b>
                <p>{customOrder.description || "Brak opisu."}</p>
              </div>
              <div className={styles.customInfoRow}>
                <b>Cena</b>
                <span>
                  {showPrices
                    ? `${customOrder.price} zł`
                    : (
                      <span role="img" aria-label="Cena ukryta">
                        <HiddenPriceIcon />
                      </span>
                    )}
                </span>
              </div>
              <div className={styles.customInfoRow}>
                <b>Ilość</b>
                <span>{customOrder.quantity || 1}</span>
              </div>
            </div>
          )
        }
      />
    </main>
  );
};

export default BillDetails;
