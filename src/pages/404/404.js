
import React from "react";
import { Link } from "react-router-dom";
import useWebsiteTitle from "../../hooks/useWebsiteTitle";
import styles from "./404.module.css";

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2.5 8h10m-4-4 4 4-4 4" />
    </svg>
  );
}

export default function NotFound() {
  useWebsiteTitle("Strona nie znaleziona");

  return (
    <main className={styles.notFound}>
      <section className={`container ${styles.notFoundContent}`}>
        <div className={styles.panel}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>
              <span aria-hidden="true" />
              NIE TEN ADRES
            </p>
            <div className={styles.codeRow}>
              <span className={styles.code}>4</span>
              <div className={styles.glass} aria-hidden="true">
                <svg viewBox="0 0 72 72">
                  <path d="M15 17h42L39.5 40.5a5.2 5.2 0 0 1-7 0L15 17Z" />
                  <path d="M36 42v14m-13 0h26" />
                  <path className={styles.olive} d="M46 18c8 2 11 8 7 13" />
                  <circle className={styles.olive} cx="54" cy="31" r="3" />
                </svg>
              </div>
              <span className={styles.code}>4</span>
            </div>
            <h1>Ta kartka nie prowadzi do baru.</h1>
            <p className={styles.message}>
              Strona mogła zostać przeniesiona albo adres został wpisany
              niepoprawnie. Nic się nie stało - wróćmy do wybranych miejsc.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primaryButton} to="/">
                Wróć na stronę główną <ArrowIcon />
              </Link>
              <Link className={styles.secondaryButton} to="/drinks">
                Zobacz menu
              </Link>
            </div>
          </div>

          <div className={styles.details} aria-hidden="true">
            <span>DRAGAN BAR</span>
            <span>MENU / 404</span>
          </div>
        </div>
      </section>
    </main>
  );
}
