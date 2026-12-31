import React, { useEffect, useState } from "react";
import axios from "../../../../../axios";
import { Link, useParams } from "react-router-dom/cjs/react-router-dom.min";
import { objectToArrayWithId } from "../../../../../helpers/objects";
import LoadingIcon from "../../../../../UI/LoadingIcon/LoadingIcon";
import ModalNotificationButton from "../../../../../components/ModalNotificationButton/ModalNotificationButton";
import ModalNotification from "../../../../../components/ModalNotification/ModalNotification";
import useAuth from "../../../../../hooks/useAuth";
import ActualTime from "../../../../../components/ActualTime/ActualTime";
import ActualDate from "../../../../../components/ActualDate/ActualDate";
import TokenNotification from "../../../../../components/TokenNotification/TokenNotification";
import { getDrinkImageUrl } from "../../../../../helpers/cloudinary";
import customDrinkImage from "../../../../../assets/images/custom2.jpg";
import styles from "./BillService.module.css";

const billStatuses = {
  0: { label: "Zamknięty", className: styles.billClosed },
  1: { label: "Otwarty", className: styles.billOpen },
  2: { label: "W akceptacji", className: styles.billWaiting },
  3: { label: "Zamykany", className: styles.billClosing },
};

const orderStatuses = {
  0: { label: "Akceptowany", className: styles.accepted },
  1: { label: "Wydany", className: styles.delivered },
  2: { label: "Anulowany", className: styles.cancelled },
  3: { label: "W akceptacji", className: styles.pending },
};

const formatPrice = (value) => (Number(value) || 0).toLocaleString("pl-PL");

const getOrderStatus = (status) =>
  orderStatuses[Number(status)] || {
    label: "Nieznany status",
    className: styles.unknown,
  };

const getOrderCountLabel = (count) => {
  if (count === 1) {
    return "pozycja";
  }
  if (
    count % 10 >= 2 &&
    count % 10 <= 4 &&
    (count % 100 < 12 || count % 100 > 14)
  ) {
    return "pozycje";
  }
  return "pozycji";
};

function DrinkOrderImage({ order, cocktails }) {
  const [imageFailed, setImageFailed] = useState(false);
  const cocktail = cocktails[String(order.drinkId)];
  const image =
    order.drinkId === "custom"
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
      alt={order.name ? `Drink ${order.name}` : "Zdjęcie drinka"}
      loading="lazy"
      onError={() => setImageFailed(true)}
    />
  );
}

const BillService = () => {
  const { id } = useParams();
  const [auth] = useAuth();
  const [bill, setBill] = useState({});
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState("");
  const [tokenInactive, setTokenInactive] = useState(false);
  const [customOrder, setCustomOrder] = useState(null);
  const [cocktails, setCocktails] = useState({});
  const [orderSearch, setOrderSearch] = useState("");

  const fetchBill = async () => {
    try {
      const res = await axios.get(`/bills/${id}.json`);
      const billData = res.data || {};
      setBill(billData);
      setOrders(
        billData.items ? objectToArrayWithId(billData.items) : []
      );
    } catch (e) {
      alert(e);
    }
    setLoading(false);
  };

  const fetchCocktails = async () => {
    try {
      const res = await axios.get("/cocktails.json");
      setCocktails(res.data || {});
    } catch (e) {
      setImageError("Nie udało się pobrać zdjęć drinków.");
    }
  };

  const handleDrinkStatus = async (drinkId, status) => {
    setLoading(true);
    try {
      await axios.patch(
        `/bills/${id}/items/${drinkId}.json?auth=${auth.token}`,
        { status }
      );
    } catch (ex) {
      if (ex.response && ex.response.status === 401) {
        setTokenInactive(true);
      } else {
        setError(ex.message || "Nie udało się zmienić statusu zamówienia.");
      }
    }
    fetchBill();
  };

  const closeBill = async () => {
    try {
      await axios.patch(`/bills/${id}.json?auth=${auth.token}`, {
        endTime: ActualTime(),
        status: "0",
      });
    } catch (ex) {
      if (ex.response && ex.response.status === 401) {
        setTokenInactive(true);
      } else {
        setError(ex.message || "Nie udało się zamknąć rachunku.");
      }
    }
    fetchBill();
  };

  const handleBill = async (status) => {
    try {
      await axios.patch(`/bills/${id}.json?auth=${auth.token}`, {
        status,
        date: ActualDate(),
        startTime: ActualTime(),
        endTime: null,
      });
    } catch (ex) {
      if (ex.response && ex.response.status === 401) {
        setTokenInactive(true);
      } else {
        setError(ex.message || "Nie udało się zaktualizować rachunku.");
      }
    }
    fetchBill();
  };

  useEffect(() => {
    fetchBill();
    fetchCocktails();
  }, []);

  const billStatus = billStatuses[Number(bill.status)] || {
    label: "Nieznany status",
    className: styles.unknown,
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
    .map((order, index) => ({ order, index }))
    .filter(({ order }) =>
      `${order.name || ""} ${getOrderStatus(order.status).label}`
        .toLocaleLowerCase("pl-PL")
        .includes(searchTerm)
    );

  const renderOrderActions = (order) => (
    <div className={styles.orderActions}>
      {Number(order.status) === 3 && (
        <ModalNotificationButton
          dialogClassName={styles.modalDialog}
          onConfirm={() => handleDrinkStatus(order.id, "0")}
          message={`Czy chcesz zaakceptować zamówienie ${order.name}?`}
          buttonText="Akceptuj"
          buttonColor="success"
          small
        />
      )}

      {Number(order.status) === 0 && (
        <>
          <ModalNotificationButton
            dialogClassName={styles.modalDialog}
            onConfirm={() => handleDrinkStatus(order.id, "1")}
            message="Czy chcesz potwierdzić wydanie drinka dla tego użytkownika?"
            buttonText="Wydaj"
            buttonColor="success"
            small
          />
          <ModalNotificationButton
            dialogClassName={styles.modalDialog}
            onConfirm={() => handleDrinkStatus(order.id, "2")}
            message="Czy na pewno chcesz anulować to zamówienie?"
            buttonText="Anuluj"
            buttonColor="danger"
            small
          />
        </>
      )}

      {order.drinkId === "custom" ? (
        <button
          type="button"
          className={`btn btn-sm btn-primary ${styles.infoButton}`}
          onClick={() => setCustomOrder(order)}
        >
          Info
        </button>
      ) : (
        <Link
          to={`/drinks/show/${order.drinkId}`}
          className={`btn btn-sm btn-primary ${styles.infoButton}`}
        >
          Info
        </Link>
      )}
    </div>
  );

  if (loading) {
    return (
      <main className={styles.page}>
        <Link to="/services" className={styles.backLink}>
          <span className={styles.backArrow} aria-hidden="true">←</span>
          <span className={styles.backLinkLabel}>Wszystkie rachunki</span>
        </Link>
        <div className={styles.loading}>
          <LoadingIcon />
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <Link to="/services" className={styles.backLink}>
        <span className={styles.backArrow} aria-hidden="true">←</span>
        <span className={styles.backLinkLabel}>Wszystkie rachunki</span>
      </Link>

      {error && (
        <div className={styles.errorMessage} role="alert">
          {error}
        </div>
      )}

      <section className={styles.billCard}>
        <header className={styles.billHeader}>
          <div>
            <p className={styles.eyebrow}>OBSŁUGA RACHUNKU</p>
            <h1>{bill.name || "Zamówienia klienta"}</h1>
            <p className={styles.billId}>Rachunek klienta · ID {bill.user_id}</p>
          </div>
          <div className={styles.headerActions}>
            <span className={`${styles.billStatus} ${billStatus.className}`}>
              {billStatus.label}
            </span>
            {(Number(bill.status) === 0 || Number(bill.status) === 1 ||
              Number(bill.status) === 2 || Number(bill.status) === 3) && (
              Number(bill.status) === 2 ? (
                <ModalNotificationButton
                  dialogClassName={styles.modalDialog}
                  onConfirm={() => handleBill("1")}
                  buttonColor="primary"
                  message={`Czy chcesz otworzyć rachunek użytkownika "${bill.name}"?`}
                  buttonText="Otwórz rachunek"
                />
              ) : Number(bill.status) === 0 ? (
                <ModalNotificationButton
                  dialogClassName={styles.modalDialog}
                  onConfirm={() => handleBill("1")}
                  buttonColor="success"
                  message={`Czy chcesz wznowić zamknięty rachunek użytkownika "${bill.name}"?`}
                  buttonText="Wznów rachunek"
                />
              ) : (
                <ModalNotificationButton
                  dialogClassName={styles.modalDialog}
                  onConfirm={closeBill}
                  buttonColor="warning"
                  message={`Czy chcesz zamknąć rachunek użytkownika "${bill.name}"?`}
                  buttonText="Zamknij rachunek"
                />
              )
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
              <p className={styles.eyebrow}>POZYCJE</p>
              <h2>Zamówienia</h2>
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
                  {visibleOrders.length} / {orders.length}{" "}
                  {getOrderCountLabel(orders.length)}
                </span>
              </div>
            )}
          </header>

          {orders.length > 0 ? (
            <>
              {imageError && (
                <p className={styles.imageLoadError} role="status">
                  {imageError}
                </p>
              )}
              <div className={styles.orderList}>
                {visibleOrders.length > 0 ? (
                  visibleOrders.map(({ order, index }) => {
                    const status = getOrderStatus(order.status);

                    return (
                      <article className={styles.orderRow} key={order.id}>
                        <div className={styles.orderImage}>
                          <DrinkOrderImage
                            order={order}
                            cocktails={cocktails}
                          />
                          <span className={styles.orderNumber}>
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <div className={styles.orderIdentity}>
                          <strong className={styles.productName}>
                            {order.name}
                          </strong>
                          {order.drinkId === "custom" && (
                            <span className={styles.customTag}>Własny</span>
                          )}
                          <span
                            className={`${styles.statusBadge} ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </div>
                        <div className={styles.orderMetrics}>
                          <div className={styles.orderQuantity}>
                            <span>Ilość</span>
                            <strong>{order.quantity ?? 1} szt.</strong>
                          </div>
                          <div className={styles.orderUnitPrice}>
                            <span>Cena / szt.</span>
                            <strong>{formatPrice(order.price)} zł</strong>
                          </div>
                        </div>
                        {renderOrderActions(order)}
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
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon} aria-hidden="true">
                —
              </span>
              <h3>Brak zamówień</h3>
              <p>Na tym rachunku nie ma jeszcze żadnych pozycji.</p>
            </div>
          )}
        </section>

        <footer className={styles.billTotal}>
          {Number(bill.tip) > 0 && (
            <div className={styles.tipLine}>
              <span>Napiwek</span>
              <strong>{formatPrice(bill.tip)} zł</strong>
            </div>
          )}
          <div className={styles.totalLine}>
            <span>Suma rachunku</span>
            <strong>{formatPrice(total)} zł</strong>
          </div>
        </footer>
      </section>

      <TokenNotification
        showNotification={tokenInactive}
        onClose={() => setTokenInactive(false)}
      />
      <ModalNotification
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
                <span>{customOrder.price} zł</span>
              </div>
              <div className={styles.customInfoRow}>
                <b>Ilość</b>
                <span>{customOrder.quantity || 1}</span>
              </div>
              <div className={styles.customInfoRow}>
                <b>Użytkownik</b>
                <span>{customOrder.user || "—"}</span>
              </div>
            </div>
          )
        }
      />
    </main>
  );
};

export default BillService;
