import React from "react";
import { Link } from "react-router-dom";
import useWebsiteTitle from "../../hooks/useWebsiteTitle";
import useAuth from "../../hooks/useAuth";
import barLogo from "../../assets/images/logo2.png";
import styles from "./Home.module.css";

const features = [
  {
    number: "01",
    title: "Poznaj kartę",
    description:
      "Przejrzyj drinki, sprawdź składniki i znajdź kompozycję dla siebie.",
    action: "Przeglądaj menu",
    to: "/drinks",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 3h10l-1 7a4 4 0 0 1-8 0L7 3Zm5 11v6m-4 1h8M9 6h6" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Odkryj coś nowego",
    description:
      "Pozwól losowi wybrać za Ciebie i daj się zaskoczyć nowym smakiem.",
    action: "Wylosuj drinka",
    to: "/drinks/random",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 5h16v14H4zM8 9h.01M16 9h.01M12 12h.01M8 15h.01M16 15h.01" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Zamów przy stoliku",
    description:
      "Zaloguj się, otwórz rachunek i dodaj wybrane pozycje do zamówienia.",
    action: "Sprawdź rachunki",
    to: "/bills",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 4h14v16l-3-2-4 2-4-2-3 2V4Zm4 5h6m-6 4h6" />
      </svg>
    ),
  },
];

const steps = [
  {
    number: "01",
    title: "Wybierz drinka",
    description: "Znajdź go w menu lub skorzystaj z losowania.",
  },
  {
    number: "02",
    title: "Otwórz rachunek",
    description: "Zaloguj się i przygotuj aktywny rachunek.",
  },
  {
    number: "03",
    title: "Dodaj do zamówienia",
    description: "Wybierz ilość i gotowe, resztą zajmiemy się my.",
  },
];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2.5 8h10m-4-4 4 4-4 4" />
    </svg>
  );
}

export default function Home() {
  const [auth] = useAuth();
  useWebsiteTitle("Strona główna");

  const billLink = auth ? "/bills" : "/zaloguj";

  return (
    <main className={styles.home}>
      <section className={`container ${styles.heroSection}`}>
        <div className={styles.hero}>
          <div className="row align-items-center">
            <div className={`col-12 col-lg-6 ${styles.heroContent}`}>
              <p className={styles.heroEyebrow}>
                <span aria-hidden="true" />
                DRAGAN BAR <b>/</b> MENU ONLINE
              </p>
              <h1 className={styles.heroTitle}>
                {auth && auth.name ? (
                  <>
                    Cześć, <span>{auth.name}.</span>
                  </>
                ) : (
                  <>
                    Smak, który <span>zostaje na dłużej.</span>
                  </>
                )}
              </h1>
              <p className={styles.heroText}>
                Klasyczne połączenia i nowe inspiracje czekają na Ciebie.
                Wybierz coś z karty albo zdaj się na los.
              </p>
              <div className={styles.heroActions}>
                <Link className={styles.primaryButton} to="/drinks">
                  Odkryj menu <ArrowIcon />
                </Link>
                <Link className={styles.secondaryButton} to="/drinks/random">
                  Zaskocz mnie
                </Link>
              </div>
              <p className={styles.heroFootnote}>
                Dobre spotkania zaczynają się od dobrego wyboru.
              </p>
            </div>

            <div className={`col-12 col-lg-6 ${styles.heroArtworkColumn}`}>
              <div className={styles.heroArtwork}>
                <img
                  src={barLogo}
                  alt="Logo Dragan Bar z butelką, kieliszkiem i hasłem We pour, you pay"
                  className={styles.logoImage}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={`container ${styles.exploreSection}`}>
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.sectionEyebrow}>W DOBRYM KIERUNKU</p>
            <h2>Wybierz swoją drogę.</h2>
          </div>
          <p>
            Niezależnie od nastroju, pomożemy Ci znaleźć coś, na co masz ochotę.
          </p>
        </div>

        <div className="row">
          {features.map((feature) => {
            const destination =
              feature.to === "/bills" ? billLink : feature.to;

            return (
              <div className="col-12 col-md-4 mb-3" key={feature.number}>
                <Link
                  className={styles.featureCard}
                  to={destination}
                >
                  <div className={styles.featureTop}>
                    <span className={styles.featureIcon}>{feature.icon}</span>
                    <span className={styles.featureNumber}>{feature.number}</span>
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <span className={styles.featureAction}>
                    {feature.action} <ArrowIcon />
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <section className={styles.orderSection}>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-12 col-lg-4 mb-4 mb-lg-0">
              <p className={styles.sectionEyebrow}>BEZ POŚPIECHU, BEZ KOMPLIKACJI</p>
              <h2 className={styles.orderTitle}>Od wyboru do pierwszego łyku.</h2>
              <p className={styles.orderIntro}>
                Zamawianie jest proste. Wybierz pozycję, a my zajmiemy się
                resztą.
              </p>
            </div>
            <div className="col-12 col-lg-8">
              <div className="row">
                {steps.map((step) => (
                  <div className="col-12 col-md-4 mb-3 mb-md-0" key={step.number}>
                    <article className={styles.stepCard}>
                      <span className={styles.stepNumber}>{step.number}</span>
                      <h3>{step.title}</h3>
                      <p>{step.description}</p>
                    </article>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={`container ${styles.closingSection}`}>
        <div className={styles.closingCard}>
          <div>
            <p className={styles.sectionEyebrow}>TWÓJ WIECZÓR, TWÓJ WYBÓR</p>
            <h2>Co dziś podać?</h2>
            <p>Otwórz menu i znajdź coś dla siebie.</p>
          </div>
          <Link className={styles.closingButton} to="/drinks">
            Przejdź do menu <ArrowIcon />
          </Link>
        </div>
      </section>
    </main>
  );
}
