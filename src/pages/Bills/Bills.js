import axios from "../../axios";
import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { objectToArrayWithId } from "../../helpers/objects";
import useAuth from "../../hooks/useAuth";
import ActualDate from "../../components/ActualDate/ActualDate";
import LoadingButton from "../../UI/LoadingButton/LoadingButton";
import LoadingIcon from "../../UI/LoadingIcon/LoadingIcon";
import TokenNotification from "../../components/TokenNotification/TokenNotification";
import OptionsContext from "../../context/optionsContext";
import HiddenPriceIcon from "../../components/HiddenPriceIcon/HiddenPriceIcon";
import styles from "./Bills.module.css";

const getBillStatus = (status) => {
  const statuses = {
    0: { label: "Zamknięty", className: styles.statusClosed },
    1: { label: "Otwarty", className: styles.statusOpen },
    2: { label: "W akceptacji", className: styles.statusWaiting },
    3: { label: "Zamykany", className: styles.statusClosing },
  };

  return statuses[Number(status)] || {
    label: "Nieznany status",
    className: styles.statusUnknown,
  };
};

const getBillItems = (bill) =>
  bill.items ? objectToArrayWithId(bill.items) : [];

const getBillQuantity = (bill) =>
  getBillItems(bill).reduce((total, item) => {
    if (Number(item.status) === 2) {
      return total;
    }

    return total + (item.quantity == null ? 1 : Number(item.quantity) || 0);
  }, 0);

const getBillTotal = (bill) => {
  const itemTotal = getBillItems(bill).reduce((total, item) => {
    if (Number(item.status) === 2) {
      return total;
    }

    const quantity = item.quantity == null ? 1 : Number(item.quantity) || 0;
    return total + (Number(item.price) || 0) * quantity;
  }, 0);

  return itemTotal + (Number(bill.tip) || 0);
};

export default function Bills() {
  const [loading, setLoading] = useState(true);
  const [auth] = useAuth();
  const { showPrices } = useContext(OptionsContext);
  const [bills, setBills] = useState([]);
  const [error, setError] = useState("");
  const [tokenInactive, setTokenInactive] = useState(false);

  const fetchBills = async () => {
    try {
      const res = await axios.get("/bills.json");
      const newData = objectToArrayWithId(res.data).filter((bill) => bill.user_id === auth.userId);
      newData.sort((a, b) => b.status - a.status);
      setBills(newData);
    } catch (ex) {
      alert(JSON.stringify(ex.response));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const addBillHandler = async () => {
    setLoading(true);
    try {
      await axios.post(`/bills.json?auth=${auth.token}`, {
        status: "2",
        name: auth.name,
        date: ActualDate(),
        price: 0,
        user_id: auth.userId,
      });
      fetchBills();
    } catch (ex) {
      if (ex.response.status === 401) {
        setTokenInactive(true)
      } else {
        setError(ex.message);
      }
      setLoading(false);
    }
  };

  const activeBills = bills.filter((bill) => Number(bill.status) > 0);
  const historyBills = bills.filter(
    (bill) => Number(bill.status) <= 0 || !Number.isFinite(Number(bill.status))
  );
  const hasActiveBill = activeBills.length > 0;

  const renderBillCard = (bill, isActive) => {
    const status = getBillStatus(bill.status);
    const total = getBillTotal(bill);
    const billStateClass =
      Number(bill.status) === 1
        ? styles.openBillCard
        : Number(bill.status) === 0
          ? styles.closedBillCard
          : "";

    return (
      <article
        className={`${styles.billCard} ${
          isActive ? styles.activeBillCard : styles.historyBillCard
        } ${billStateClass}`}
        key={bill.id}
      >
        <div className={styles.billCardHeader}>
          <div className={styles.billDate}>
            <span>{isActive ? "RACHUNEK W TRAKCIE" : "Rachunek z dnia"}</span>
            <h2>{bill.date || "Data nieznana"}</h2>
          </div>
          <span className={`${styles.statusBadge} ${status.className}`}>
            {status.label}
          </span>
        </div>

        <div className={styles.billSummary}>
          <div>
            <span>Zamówienia</span>
            <strong>
              {getBillQuantity(bill)}
              <small>szt.</small>
            </strong>
          </div>
          <div>
            <span>Kwota łączna</span>
            <strong aria-label={showPrices ? undefined : "Kwota ukryta"}>
              {showPrices ? (
                <>
                  {total.toLocaleString("pl-PL")}
                  <small>zł</small>
                </>
              ) : (
                <HiddenPriceIcon />
              )}
            </strong>
          </div>
        </div>

        <Link to={`/bills/${bill.id}`} className={styles.billLink}>
          {isActive ? "Przejdź do rachunku" : "Zobacz rachunek"}
          <span aria-hidden="true">→</span>
        </Link>
      </article>
    );
  };

  return loading ? (
    <LoadingIcon />
  ) : (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>STREFA KLIENTA</p>
          <h1>Moje rachunki</h1>
          <p className={styles.subtitle}>
            Sprawdź status i podsumowanie swoich rachunków.
          </p>
        </div>
        {hasActiveBill ? (
          <p className={styles.activeBillNotice} role="status">
            Możesz mieć tylko jeden otwarty rachunek.
          </p>
        ) : (
          <LoadingButton
            loading={loading}
            className={styles.newBillButton}
            onClick={addBillHandler}
          >
            Otwórz nowy rachunek
          </LoadingButton>
        )}
      </header>

      {activeBills.length > 0 && (
        <section
          className={`${styles.billGrid} ${styles.activeBillGrid}`}
          aria-label="Aktywny rachunek"
        >
          {activeBills.map((bill) => renderBillCard(bill, true))}
        </section>
      )}

      {historyBills.length > 0 && (
        <section className={styles.historySection}>
          <header className={styles.historyHeader}>
            <div>
              <p className={styles.eyebrow}>ARCHIWUM</p>
              <h2>Historia rachunków</h2>
            </div>
            <span className={styles.historyCount}>
              Pozycji: {historyBills.length}
            </span>
          </header>
          <div className={`${styles.billGrid} ${styles.historyGrid}`}>
            {historyBills.map((bill) => renderBillCard(bill, false))}
          </div>
        </section>
      )}

      {bills.length === 0 && (
        <section className={styles.emptyState}>
          <span className={styles.emptyIcon} aria-hidden="true">
            —
          </span>
          <h2>Nie masz jeszcze rachunków</h2>
          <p>Otwórz nowy rachunek, aby rozpocząć składanie zamówień.</p>
        </section>
      )}

      {error && (
        <div className={styles.errorMessage} role="alert">
          {error}
        </div>
      )}
      <TokenNotification
        showNotification={tokenInactive}
        onClose={() => {
          setTokenInactive(false);
        }}
      />
    </main>
  );
}
